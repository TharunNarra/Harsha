// Flight Booking System
class FlightBooking {
  constructor() {
    this.bookings = this.loadBookings();
    this.flights = this.generateMockFlights();
    this.init();
  }

  init() {
    this.createUI();
  }

  generateMockFlights() {
    const cities = ['New York', 'London', 'Paris', 'Tokyo', 'Dubai', 'Singapore', 'Sydney', 'Mumbai'];
    const flights = [];
    
    for (let i = 0; i < 20; i++) {
      const from = cities[Math.floor(Math.random() * cities.length)];
      let to = cities[Math.floor(Math.random() * cities.length)];
      while (to === from) {
        to = cities[Math.floor(Math.random() * cities.length)];
      }
      
      const date = new Date();
      date.setDate(date.getDate() + Math.floor(Math.random() * 30) + 1);
      
      flights.push({
        id: `FL${1000 + i}`,
        from,
        to,
        date: date.toISOString().split('T')[0],
        time: `${String(Math.floor(Math.random() * 24)).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
        duration: `${Math.floor(Math.random() * 8) + 2}h ${Math.floor(Math.random() * 60)}m`,
        price: Math.floor(Math.random() * 800) + 200,
        airline: ['Airline A', 'Airline B', 'Airline C', 'Airline D'][Math.floor(Math.random() * 4)],
        stops: Math.random() > 0.7 ? Math.floor(Math.random() * 2) : 0,
        available: Math.floor(Math.random() * 50) + 10
      });
    }
    
    return flights.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  createUI() {
    const panel = document.createElement('div');
    panel.id = 'flight-booking-panel';
    panel.className = 'feature-panel';
    panel.innerHTML = `
      <div class="panel-header">
        <h2>✈️ Flight Booking</h2>
        <button class="close-panel" onclick="window.flightBooking.toggle()">×</button>
      </div>
      <div class="panel-content">
        <div class="booking-tabs">
          <button class="tab-btn active" data-tab="search" onclick="window.flightBooking.switchTab('search')">
            Search Flights
          </button>
          <button class="tab-btn" data-tab="bookings" onclick="window.flightBooking.switchTab('bookings')">
            My Bookings
          </button>
        </div>
        
        <div class="tab-content active" id="tab-search">
          <div class="search-form">
            <div class="form-row">
              <div class="form-group">
                <label>From:</label>
                <input type="text" id="flight-from" class="text-input" placeholder="City or Airport" 
                       list="cities-list" required />
              </div>
              <button class="swap-btn" onclick="window.flightBooking.swapCities()" title="Swap">⇄</button>
              <div class="form-group">
                <label>To:</label>
                <input type="text" id="flight-to" class="text-input" placeholder="City or Airport" 
                       list="cities-list" required />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Departure Date:</label>
                <input type="date" id="flight-date" class="date-input" required />
              </div>
              <div class="form-group">
                <label>Passengers:</label>
                <select id="flight-passengers" class="select-input">
                  <option value="1">1 Passenger</option>
                  <option value="2" selected>2 Passengers</option>
                  <option value="3">3 Passengers</option>
                  <option value="4">4 Passengers</option>
                </select>
              </div>
              <div class="form-group">
                <label>Class:</label>
                <select id="flight-class" class="select-input">
                  <option value="economy" selected>Economy</option>
                  <option value="business">Business</option>
                  <option value="first">First Class</option>
                </select>
              </div>
            </div>
            <button class="button-32 large" onclick="window.flightBooking.searchFlights()">
              Search Flights
            </button>
            <datalist id="cities-list">
              <option value="New York">New York (NYC)</option>
              <option value="London">London (LHR)</option>
              <option value="Paris">Paris (CDG)</option>
              <option value="Tokyo">Tokyo (NRT)</option>
              <option value="Dubai">Dubai (DXB)</option>
              <option value="Singapore">Singapore (SIN)</option>
              <option value="Sydney">Sydney (SYD)</option>
              <option value="Mumbai">Mumbai (BOM)</option>
            </datalist>
          </div>
          
          <div id="flights-results" class="flights-results"></div>
        </div>
        
        <div class="tab-content" id="tab-bookings">
          <div id="bookings-list" class="bookings-list"></div>
        </div>
        
        <div id="booking-modal" class="modal-overlay" style="display: none;">
          <div class="modal-content large">
            <div class="modal-header">
              <h3>Complete Booking</h3>
              <button onclick="window.flightBooking.closeBookingModal()">×</button>
            </div>
            <div class="modal-body">
              <div id="booking-details"></div>
              <form id="passenger-form" class="passenger-form">
                <h4>Passenger Information</h4>
                <div id="passenger-fields"></div>
                <div class="form-group">
                  <label>Payment Method:</label>
                  <select id="payment-method" class="select-input" required>
                    <option value="card">Credit/Debit Card</option>
                    <option value="paypal">PayPal</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>
                <button type="submit" class="button-32 large">Confirm Booking</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(panel);
    
    // Set minimum date to today
    const dateInput = document.getElementById('flight-date');
    dateInput.min = new Date().toISOString().split('T')[0];
    dateInput.value = dateInput.min;
    
    document.getElementById('passenger-form').addEventListener('submit', (e) => {
      e.preventDefault();
      this.confirmBooking();
    });
    
    this.loadBookingsList();
  }

  matchCity(city, query) {
    if (!query) return true;
    const normalized = city.toLowerCase();
    const q = query.toLowerCase();
    return normalized.includes(q);
  }

  searchFlights() {
    const from = document.getElementById('flight-from').value.trim();
    const to = document.getElementById('flight-to').value.trim();
    const date = document.getElementById('flight-date').value;
    const passengers = parseInt(document.getElementById('flight-passengers').value);
    const flightClass = document.getElementById('flight-class').value;
    
    if (!from || !to) {
      this.showNotification('Please enter origin and destination', 'warning');
      return;
    }
    
    if (from === to) {
      this.showNotification('Origin and destination must be different', 'warning');
      return;
    }
    
    let results = this.flights.filter(f => 
      this.matchCity(f.from, from) &&
      this.matchCity(f.to, to) &&
      (!date || f.date === date)
    );
    
    if (results.length === 0) {
      results = this.flights.filter(f =>
        this.matchCity(f.from, from) &&
        this.matchCity(f.to, to)
      );
      if (results.length > 0) {
        this.showNotification('No flights on that date. Showing closest matches.', 'info');
      }
    }
    
    if (results.length === 0) {
      results = this.flights.slice(0, 5);
      this.showNotification('Showing upcoming featured flights instead.', 'info');
    }
    
    this.displayFlights(results, passengers, flightClass);
  }

  displayFlights(flights, passengers, flightClass) {
    const results = document.getElementById('flights-results');
    
    if (flights.length === 0) {
      results.innerHTML = '<div class="empty-state">No flights found. Try different dates or cities.</div>';
      return;
    }
    
    results.innerHTML = flights.map(flight => {
      const totalPrice = flight.price * passengers;
      const classMultiplier = flightClass === 'business' ? 2 : flightClass === 'first' ? 4 : 1;
      const finalPrice = totalPrice * classMultiplier;
      
      return `
        <div class="flight-card">
          <div class="flight-header">
            <div class="flight-route">
              <div class="route-city">${flight.from}</div>
              <div class="route-arrow">→</div>
              <div class="route-city">${flight.to}</div>
            </div>
            <div class="flight-price">$${finalPrice}</div>
          </div>
          <div class="flight-details">
            <div class="detail-item">
              <span class="detail-label">Airline:</span>
              <span>${flight.airline}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Departure:</span>
              <span>${flight.time}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Duration:</span>
              <span>${flight.duration}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Stops:</span>
              <span>${flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop(s)`}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">Available:</span>
              <span>${flight.available} seats</span>
            </div>
          </div>
          <button class="button-32" onclick="window.flightBooking.bookFlight('${flight.id}', ${passengers}, '${flightClass}')">
            Book Now
          </button>
        </div>
      `;
    }).join('');
  }

  bookFlight(flightId, passengers, flightClass) {
    const flight = this.flights.find(f => f.id === flightId);
    if (!flight) return;
    
    this.currentBooking = { flight, passengers, flightClass };
    
    const modal = document.getElementById('booking-modal');
    const details = document.getElementById('booking-details');
    const classMultiplier = flightClass === 'business' ? 2 : flightClass === 'first' ? 4 : 1;
    const totalPrice = flight.price * passengers * classMultiplier;
    
    details.innerHTML = `
      <div class="booking-summary">
        <h4>Flight Summary</h4>
        <div class="summary-item">
          <span>Route:</span>
          <span>${flight.from} → ${flight.to}</span>
        </div>
        <div class="summary-item">
          <span>Date:</span>
          <span>${new Date(flight.date).toLocaleDateString()}</span>
        </div>
        <div class="summary-item">
          <span>Time:</span>
          <span>${flight.time}</span>
        </div>
        <div class="summary-item">
          <span>Passengers:</span>
          <span>${passengers}</span>
        </div>
        <div class="summary-item">
          <span>Class:</span>
          <span>${flightClass}</span>
        </div>
        <div class="summary-item total">
          <span>Total Price:</span>
          <span>$${totalPrice}</span>
        </div>
      </div>
    `;
    
    const passengerFields = document.getElementById('passenger-fields');
    passengerFields.innerHTML = Array.from({ length: passengers }, (_, i) => `
      <div class="passenger-group">
        <h5>Passenger ${i + 1}</h5>
        <div class="form-row">
          <div class="form-group">
            <label>First Name:</label>
            <input type="text" class="text-input" name="firstName${i}" required />
          </div>
          <div class="form-group">
            <label>Last Name:</label>
            <input type="text" class="text-input" name="lastName${i}" required />
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label>Email:</label>
            <input type="email" class="text-input" name="email${i}" required />
          </div>
          <div class="form-group">
            <label>Phone:</label>
            <input type="tel" class="text-input" name="phone${i}" required />
          </div>
        </div>
      </div>
    `).join('');
    
    modal.style.display = 'flex';
  }

  confirmBooking() {
    const form = document.getElementById('passenger-form');
    const formData = new FormData(form);
    const passengers = [];
    
    for (let i = 0; i < this.currentBooking.passengers; i++) {
      passengers.push({
        firstName: formData.get(`firstName${i}`),
        lastName: formData.get(`lastName${i}`),
        email: formData.get(`email${i}`),
        phone: formData.get(`phone${i}`)
      });
    }
    
    const booking = {
      id: `BK${Date.now()}`,
      flight: this.currentBooking.flight,
      passengers,
      class: this.currentBooking.flightClass,
      paymentMethod: document.getElementById('payment-method').value,
      bookingDate: new Date().toISOString(),
      status: 'Confirmed',
      totalPrice: this.currentBooking.flight.price * this.currentBooking.passengers * 
                  (this.currentBooking.flightClass === 'business' ? 2 : 
                   this.currentBooking.flightClass === 'first' ? 4 : 1)
    };
    
    this.bookings.push(booking);
    localStorage.setItem('wise_flight_bookings', JSON.stringify(this.bookings));
    
    this.showNotification('Flight booked successfully!', 'success');
    this.closeBookingModal();
    this.switchTab('bookings');
    this.loadBookingsList();
  }

  closeBookingModal() {
    document.getElementById('booking-modal').style.display = 'none';
  }

  swapCities() {
    const from = document.getElementById('flight-from').value;
    const to = document.getElementById('flight-to').value;
    document.getElementById('flight-from').value = to;
    document.getElementById('flight-to').value = from;
  }

  loadBookingsList() {
    const list = document.getElementById('bookings-list');
    
    if (this.bookings.length === 0) {
      list.innerHTML = '<div class="empty-state">No bookings yet</div>';
      return;
    }
    
    list.innerHTML = this.bookings.map(booking => `
      <div class="booking-card">
        <div class="booking-header">
          <div class="booking-id">Booking #${booking.id.slice(-6)}</div>
          <div class="booking-status status-${booking.status.toLowerCase()}">${booking.status}</div>
        </div>
        <div class="booking-route">
          ${booking.flight.from} → ${booking.flight.to}
        </div>
        <div class="booking-details">
          <div class="detail-item">
            <span>Date:</span>
            <span>${new Date(booking.flight.date).toLocaleDateString()}</span>
          </div>
          <div class="detail-item">
            <span>Time:</span>
            <span>${booking.flight.time}</span>
          </div>
          <div class="detail-item">
            <span>Passengers:</span>
            <span>${booking.passengers.length}</span>
          </div>
          <div class="detail-item">
            <span>Class:</span>
            <span>${booking.class}</span>
          </div>
          <div class="detail-item total">
            <span>Total:</span>
            <span>$${booking.totalPrice}</span>
          </div>
        </div>
        <div class="booking-actions">
          <button class="button-32 small" onclick="window.flightBooking.viewBooking('${booking.id}')">
            View Details
          </button>
          <button class="button-32 small secondary" onclick="window.flightBooking.downloadTicket('${booking.id}')">
            Download Ticket
          </button>
        </div>
      </div>
    `).join('');
  }

  viewBooking(id) {
    const booking = this.bookings.find(b => b.id === id);
    if (!booking) return;
    
    // Similar to complaint view modal
    this.showNotification('Booking details', 'info');
  }

  downloadTicket(id) {
    const booking = this.bookings.find(b => b.id === id);
    if (!booking) return;
    
    const ticket = `
FLIGHT TICKET
=============
Booking ID: ${booking.id}
Status: ${booking.status}

FLIGHT INFORMATION
------------------
Route: ${booking.flight.from} → ${booking.flight.to}
Date: ${new Date(booking.flight.date).toLocaleDateString()}
Time: ${booking.flight.time}
Duration: ${booking.flight.duration}
Airline: ${booking.flight.airline}
Class: ${booking.class}

PASSENGERS
----------
${booking.passengers.map((p, i) => `
${i + 1}. ${p.firstName} ${p.lastName}
   Email: ${p.email}
   Phone: ${p.phone}
`).join('')}

TOTAL AMOUNT: $${booking.totalPrice}
Payment Method: ${booking.paymentMethod}

Booking Date: ${new Date(booking.bookingDate).toLocaleString()}
    `;
    
    const blob = new Blob([ticket], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ticket-${booking.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    
    this.showNotification('Ticket downloaded!', 'success');
  }

  switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
    
    if (tab === 'bookings') {
      this.loadBookingsList();
    }
  }

  loadBookings() {
    try {
      return JSON.parse(localStorage.getItem('wise_flight_bookings')) || [];
    } catch {
      return [];
    }
  }

  toggle() {
    const panel = document.getElementById('flight-booking-panel');
    panel.classList.toggle('show');
  }

  showNotification(message, type) {
    if (window.advancedFeatures) {
      window.advancedFeatures.showNotification(message, type);
    }
  }
}

window.flightBooking = new FlightBooking();

