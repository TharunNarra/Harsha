var room_id;
var getUserMedia =
  navigator.mediaDevices?.getUserMedia ||
  navigator.getUserMedia ||
  navigator.webkitGetUserMedia ||
  navigator.mozGetUserMedia;

// Modernize getUserMedia calls
function getMedia(constraints, success, error) {
  if (navigator.mediaDevices?.getUserMedia) {
    navigator.mediaDevices.getUserMedia(constraints)
      .then(success)
      .catch(error);
  } else if (getUserMedia) {
    getUserMedia.call(navigator, constraints, success, error);
  } else {
    error(new Error('getUserMedia not supported'));
  }
}
var local_stream;
var screenStream;
var peer = null;
var currentPeer = null;
var create_button = null;
var join_button = null;
var room_input_el = null;

document.addEventListener('DOMContentLoaded', () => {
  create_button = document.getElementById("create-button");
  join_button = document.getElementById("join-button");
  room_input_el = document.getElementById("room-input");
  setJoinButtonState('join');
});

function setJoinButtonState(state) {
  join_button = join_button || document.getElementById("join-button");
  if (!join_button) return;
  join_button.dataset.state = state;
  const label = join_button.querySelector('[data-i18n]');
  if (label) {
    label.setAttribute('data-i18n', state === 'leave' ? 'leaveRoom' : 'joinRoom');
    label.textContent = state === 'leave' ? 'Leave Room' : 'Join Room';
  } else {
    join_button.textContent = state === 'leave' ? 'Leave Room' : 'Join Room';
  }
  join_button.onclick = state === 'leave' ? leaveRoom : joinRoom;
}

function setRoomControlState(inRoom) {
  create_button = create_button || document.getElementById("create-button");
  join_button = join_button || document.getElementById("join-button");
  if (!create_button || !join_button) return;
  create_button.disabled = inRoom;
  join_button.disabled = false;
  setJoinButtonState(inRoom ? 'leave' : 'join');
}

async function createRoom() {
  room_id = uuidv4();
  room_input_el = document.getElementById("room-input");
  if (room_input_el) {
    room_input_el.value = room_id;
  }
  join_button = document.getElementById("join-button");
  create_button = document.getElementById("create-button");
  
  // Try backend first, fallback to local
  if (window.apiClient) {
    try {
      const result = await window.apiClient.createRoom(
        localStorage.getItem('user_id') || 'user_' + Date.now(),
        localStorage.getItem('user_name') || 'User'
      );
      if (result.roomId) {
        room_id = result.roomId;
        if (room_input_el) {
          room_input_el.value = room_id;
        }
        if (window.roomManager) {
          window.roomManager.showRoomInfo(room_id, 'Connected');
        }
      }
    } catch (e) {
      console.log('Backend unavailable, using local mode');
    }
  }
  
  peer = new Peer(room_id);
  peer.on("error", (err) => {
    console.error("Peer error:", err);
    overlay(`Error: ${err.message || "Connection failed"}`);
    if (window.roomManager) {
      window.roomManager.showRoomInfo(room_id, 'Connection Failed');
    }
    setRoomControlState(false);
  });
  peer.on("open", (id) => {
    overlay(`Room Created! ID: ${id}`);
    console.log("Peer ID:", id);
    
    if (window.apiClient && window.apiClient.socket) {
      window.apiClient.joinRoomSocket(room_id);
    }
    
    if (window.roomManager) {
      window.roomManager.showRoomInfo(room_id, 'Connected - Waiting for participants');
    }
    
    getMedia(
      { video: { width: 1280, height: 720 }, audio: true },
      (stream) => {
        local_stream = stream;
        setLocalStream(local_stream);
        setRoomControlState(true);
      },
      (err) => {
        console.error("Error accessing media:", err);
        overlay("Error: Could not access camera/microphone");
        setRoomControlState(false);
      }
    );
    overlay("Waiting for your friend to join!");
  });

  peer.on("call", (call) => {
    call.answer(local_stream);
    call.on("stream", (stream) => {
      setRemoteStream(stream);
      if (window.roomManager) {
        window.roomManager.showRoomInfo(room_id, 'Connected - Active');
      }
      overlay("Friend joined! Connection established.");
    });
    call.on("error", (err) => {
      console.error("Call error:", err);
      overlay("Error: Call failed");
    });
    call.on("close", () => {
      overlay("Call ended");
      setRoomControlState(false);
    });
    currentPeer = call;
  });
}

function overlay(msg) {
  overlay_el = document.getElementById("overlay");
  overlay_text = document.getElementById("overlay-text");
  overlay_text.textContent = msg;
  overlay_el.hidden = false;
  setTimeout(() => {
    overlay_el.hidden = true;
  }, 3000);
}

function setLocalStream(stream) {
  let video = document.getElementById("local-video");
  if (!video) return;
  if (stream) {
    video.srcObject = stream;
    video.muted = true;
    video.play();
  } else {
    video.pause();
    video.srcObject = null;
  }
}

function setRemoteStream(stream) {
  let video = document.getElementById("remote-video");
  if (!video) return;
  if (stream) {
    video.srcObject = stream;
  } else {
    video.srcObject = null;
  }
}

async function joinRoom() {
  join_button = document.getElementById("join-button");
  create_button = document.getElementById("create-button");
  overlay("Joining Room");
  let room = document.getElementById("room-input").value.trim();
  
  if (!room || room === "") {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification("Please enter room ID", 'warning');
    } else {
      alert("Please enter room number");
    }
    document.getElementById("room-input").focus();
    return;
  }
  
  room_id = room;
  
  // Try backend first
  if (window.apiClient) {
    try {
      const result = await window.apiClient.joinRoom(
        room_id,
        localStorage.getItem('user_id') || 'user_' + Date.now(),
        localStorage.getItem('user_name') || 'User'
      );
      if (result.error) {
        if (window.advancedFeatures) {
          window.advancedFeatures.showNotification(result.error, 'error');
        }
      } else if (result.success) {
        if (window.roomManager) {
          window.roomManager.showRoomInfo(room_id, 'Joining...');
        }
      }
    } catch (e) {
      console.log('Backend unavailable, using local mode');
    }
  }
  
  peer = new Peer();
  peer.on("error", (err) => {
    console.error("Peer error:", err);
    overlay(`Error: ${err.message || "Connection failed"}`);
    if (window.roomManager) {
      window.roomManager.showRoomInfo(room_id, 'Connection Failed');
    }
  });
  peer.on("open", async (id) => {
    console.log("Connected with Id: " + id);
    overlay("Connected! Joining room...");
    
    if (window.apiClient && window.apiClient.socket) {
      window.apiClient.joinRoomSocket(room_id);
    }
    
    getMedia(
      { video: { width: 1280, height: 720 }, audio: true },
      (stream) => {
        local_stream = stream;
        setLocalStream(local_stream);
        overlay("Connecting to peer...");
        setRoomControlState(true);
        let call = peer.call(room_id, stream);
        call.on("stream", (stream) => {
          setRemoteStream(stream);
          if (window.roomManager) {
            window.roomManager.showRoomInfo(room_id, 'Connected - Active');
          }
          overlay("Connected! You can now communicate.");
        });
        call.on("error", (err) => {
          console.error("Call error:", err);
          overlay("Error: Connection failed. Make sure the room exists.");
          if (window.roomManager) {
            window.roomManager.showRoomInfo(room_id, 'Connection Failed');
          }
        });
        currentPeer = call;
      },
      (err) => {
        console.error("Error accessing media:", err);
        overlay("Error: Could not access camera/microphone");
        if (window.advancedFeatures) {
          window.advancedFeatures.showNotification("Camera/microphone access denied", 'error');
        }
        setRoomControlState(false);
      }
    );
  });
}

function leaveRoom() {
  overlay("Leaving room...");
  if (currentPeer) {
    try { currentPeer.close(); } catch (e) {}
    currentPeer = null;
  }
  if (peer) {
    try { peer.destroy(); } catch (e) {}
    peer = null;
  }
  if (local_stream) {
    local_stream.getTracks().forEach(track => track.stop());
    local_stream = null;
  }
  const localVideo = document.getElementById("local-video");
  const remoteVideo = document.getElementById("remote-video");
  if (localVideo) {
    localVideo.pause();
    localVideo.srcObject = null;
  }
  if (remoteVideo) {
    remoteVideo.pause?.();
    remoteVideo.srcObject = null;
  }
  if (window.apiClient && window.apiClient.socket && room_id) {
    window.apiClient.leaveRoomSocket(room_id);
  }
  if (window.roomManager) {
    window.roomManager.showRoomInfo(room_id || '—', 'Disconnected');
  }
  room_id = null;
  setRoomControlState(false);
}

window.leaveRoom = leaveRoom;

function uuidv4() {
  return ([1e7] + -1e3 + -4e3 + -8e3 + -1e11).replace(/[018]/g, (c) =>
    (
      c ^
      (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))
    ).toString(16)
  );
}
