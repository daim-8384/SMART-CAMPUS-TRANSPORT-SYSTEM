
// ============================================================
// DATA STORE (mirrors C++ loadSampleData)
// ============================================================
const state = {
  buses: [
    { id:1, number:'KHI-001', total:30, free:30, location:'Depot', active:true },
    { id:2, number:'KHI-002', total:25, free:25, location:'Depot', active:true },
    { id:3, number:'KHI-003', total:20, free:20, location:'Depot', active:true },
  ],
  routes: [
    { id:1, name:'Main Gate – Hostel Block A', price:50, busID:1, stops:['Main Gate','Library','Engineering Block','Hostel Block A'] },
    { id:2, name:'Main Gate – Sports Complex',  price:40, busID:2, stops:['Main Gate','Cafeteria','Admin Block','Sports Complex'] },
    { id:3, name:'Parking – Main Academic Block',price:30, busID:3, stops:['Parking Area','Gate 2','CS Department','Main Academic Block'] },
  ],
  students: [
    { id:101, name:'Abdul Rahman Aamer', email:'aamer@campus.edu', pass:'pass123', reg:'B25F1370AI124', wallet:500, bookings:[] },
    { id:102, name:'Daim Ali Abbasi',    email:'daim@campus.edu',  pass:'pass456', reg:'B25F0571AI113', wallet:300, bookings:[] },
    { id:103, name:'Zohaib Gul',         email:'zohaib@campus.edu',pass:'pass789', reg:'B25F1608AI148', wallet:400, bookings:[] },
  ],
  drivers: [
    { id:201, name:'Muhammad Asif', email:'asif@campus.edu',  pass:'drv111', license:'LIC-2023-001', busID:1, routeID:1 },
    { id:202, name:'Tariq Hussain', email:'tariq@campus.edu', pass:'drv222', license:'LIC-2023-002', busID:2, routeID:2 },
  ],
  admins: [
    { id:301, name:'Admin User', email:'admin@campus.edu', pass:'admin123' },
  ],
  nextBookingID: 1001,
  currentUser: null,
  currentRole: null,
  selectedRole: 'student',
};

// ============================================================
// HELPERS
// ============================================================
function findBus(id){ return state.buses.find(b=>b.id===id); }
function findRoute(id){ return state.routes.find(r=>r.id===id); }

function toast(msg, type='info'){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast toast-${type} show`;
  setTimeout(()=> t.classList.remove('show'), 3000);
}

function initials(name){ return name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(); }

function fmtRs(n){ return 'Rs. ' + Math.round(n).toLocaleString(); }

// ============================================================
// LOGIN
// ============================================================
function selectRole(role){
  state.selectedRole = role;
  ['student','driver','admin'].forEach(r=>{
    const t = document.getElementById('tab-'+r);
    t.className = 'role-tab';
    if(r===role) t.className = 'role-tab active-'+r;
  });
}

function doLogin(){
  const email = document.getElementById('login-email').value.trim();
  const pass  = document.getElementById('login-password').value;
  const err   = document.getElementById('login-error');
  err.classList.add('hidden');
  const role  = state.selectedRole;

  let found = null;
  if(role==='student') found = state.students.find(s=>s.email===email && s.pass===pass);
  if(role==='driver')  found = state.drivers.find(d=>d.email===email && d.pass===pass);
  if(role==='admin')   found = state.admins.find(a=>a.email===email && a.pass===pass);

  if(!found){
    err.textContent = 'Invalid email or password. Please try again.';
    err.classList.remove('hidden');
    return;
  }

  state.currentUser = found;
  state.currentRole = role;
  launchPortal();
}

function logout(){
  state.currentUser = null; state.currentRole = null;
  document.getElementById('login-screen').classList.remove('hidden');
  document.getElementById('portal-screen').classList.add('hidden');
  document.getElementById('topbar-user').style.display='none';
  document.getElementById('login-email').value='';
  document.getElementById('login-password').value='';
  document.getElementById('login-error').classList.add('hidden');
}

// ============================================================
// PORTAL LAUNCH
// ============================================================
function launchPortal(){
  document.getElementById('login-screen').classList.add('hidden');
  document.getElementById('portal-screen').classList.remove('hidden');

  const u = state.currentUser;
  const r = state.currentRole;

  // topbar
  const tbu = document.getElementById('topbar-user');
  tbu.style.display='flex';
  document.getElementById('topbar-name').textContent = u.name;
  const badge = document.getElementById('topbar-badge');
  badge.textContent = r.charAt(0).toUpperCase()+r.slice(1);
  badge.className = 'role-badge role-'+r;

  // sidebar
  const av = document.getElementById('sb-avatar');
  av.textContent = initials(u.name);
  av.className = 'avatar avatar-'+r;
  document.getElementById('sb-name').textContent = u.name;
  document.getElementById('sb-email').textContent = u.email;

  const wallet = document.getElementById('sb-wallet');
  if(r==='student'){
    wallet.classList.remove('hidden');
    updateWalletDisplay();
  } else {
    wallet.classList.add('hidden');
  }

  if(r==='student') buildStudentNav();
  if(r==='driver')  buildDriverNav();
  if(r==='admin')   buildAdminNav();
}

// ============================================================
// NAV BUILDERS
// ============================================================
function buildStudentNav(){
  const items = [
    {id:'routes',  icon:'🗺️', label:'View Routes'},
    {id:'book',    icon:'🎫', label:'Book a Seat'},
    {id:'bookings',icon:'📋', label:'My Bookings'},
    {id:'wallet',  icon:'💰', label:'Wallet'},
    {id:'profile', icon:'👤', label:'My Profile'},
  ];
  renderNav(items, 'active', showStudentSection);
  showStudentSection('routes');
}
function buildDriverNav(){
  const items = [
    {id:'myroute',   icon:'🗺️', label:'My Route'},
    {id:'location',  icon:'📍', label:'Update Location'},
    {id:'businfo',   icon:'🚌', label:'Bus Info'},
    {id:'profile',   icon:'👤', label:'My Profile'},
  ];
  renderNav(items, 'active-teal', showDriverSection);
  showDriverSection('myroute');
}
function buildAdminNav(){
  const items = [
    {id:'buses',     icon:'🚌', label:'All Buses'},
    {id:'addbus',    icon:'➕', label:'Add Bus'},
    {id:'routes',    icon:'🗺️', label:'All Routes'},
    {id:'students',  icon:'🎓', label:'Students'},
    {id:'drivers',   icon:'🚗', label:'Drivers'},
    {id:'assign',    icon:'🔗', label:'Assign Driver'},
  ];
  renderNav(items, 'active-amber', showAdminSection);
  showAdminSection('buses');
}

function renderNav(items, activeClass, handler){
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = items.map(it=>`
    <div class="nav-item" id="nav-${it.id}" onclick="navClick('${it.id}', '${activeClass}', this)">
      <span class="nav-icon">${it.icon}</span> ${it.label}
    </div>
  `).join('');
  window.__navHandler = handler;
  window.__navActiveClass = activeClass;
}
function navClick(id, activeClass, el){
  document.querySelectorAll('.nav-item').forEach(n=>n.className='nav-item');
  el.classList.add(activeClass);
  window.__navHandler(id);
}
function setActiveNav(id){
  document.querySelectorAll('.nav-item').forEach(n=>n.className='nav-item');
  const el = document.getElementById('nav-'+id);
  if(el) el.classList.add(window.__navActiveClass||'active');
}

// ============================================================
// STUDENT SECTIONS
// ============================================================
function updateWalletDisplay(){
  const u = state.currentUser;
  document.getElementById('sb-wallet').textContent = fmtRs(u.wallet);
}

function showStudentSection(id){
  setActiveNav(id);
  const c = document.getElementById('content-area');
  if(id==='routes')   c.innerHTML = renderRoutes(true);
  if(id==='book')     c.innerHTML = renderBook();
  if(id==='bookings') c.innerHTML = renderMyBookings();
  if(id==='wallet')   c.innerHTML = renderWallet();
  if(id==='profile')  c.innerHTML = renderStudentProfile();
}

function renderRoutes(forStudent=false){
  const rows = state.routes.map(r=>{
    const bus = findBus(r.busID);
    const freeSeats = bus ? bus.free : 0;
    const pct = bus ? Math.round((bus.total - freeSeats)/bus.total*100) : 100;
    return `
    <div class="route-card">
      <div class="route-header">
        <div>
          <div class="route-name">Route ${r.id}: ${r.name}</div>
          <div style="font-size:11px;color:var(--text3);margin-top:3px;">Bus ${bus?bus.number:'N/A'}</div>
        </div>
        <div class="route-price">${fmtRs(r.price)}</div>
      </div>
      <div class="seat-bar"><div class="seat-fill" style="width:${pct}%"></div></div>
      <div style="font-size:11px;color:var(--text2);margin-bottom:8px;">${freeSeats} of ${bus?bus.total:0} seats free</div>
      <div class="route-stops">${r.stops.map(s=>`<span class="stop-pill">${s}</span>`).join('')}</div>
      ${forStudent ? `<div style="margin-top:12px;"><button class="btn-book" ${freeSeats===0?'disabled':''} onclick="quickBook(${r.id})">
        ${freeSeats>0?'Book Seat →':'Full'}
      </button></div>` : ''}
    </div>`;
  }).join('');
  return `<div class="section-header"><h2>Available Routes</h2><p>All campus transport routes and seat availability</p></div>${rows}`;
}

function quickBook(routeID){
  bookSeat(routeID);
}

function renderBook(){
  const opts = state.routes.map(r=>`<option value="${r.id}">Route ${r.id}: ${r.name} — ${fmtRs(r.price)}</option>`).join('');
  return `
  <div class="section-header"><h2>Book a Seat</h2><p>Select a route and confirm your booking</p></div>
  <div class="card">
    <div class="card-title">🎫 New Booking</div>
    <div class="form-group">
      <label>Select Route</label>
      <select class="select-input" id="book-route">${opts}</select>
    </div>
    <div id="book-preview" style="margin:12px 0"></div>
    <button class="btn-action btn-blue" onclick="doBook()">Confirm Booking →</button>
  </div>`;
}

document.addEventListener('change', function(e){
  if(e.target.id==='book-route') updateBookPreview();
});

function updateBookPreview(){
  const sel = document.getElementById('book-route');
  if(!sel) return;
  const r = findRoute(parseInt(sel.value));
  const bus = r ? findBus(r.busID) : null;
  const prev = document.getElementById('book-preview');
  if(!prev) return;
  if(!r||!bus){ prev.innerHTML=''; return; }
  prev.innerHTML = `
    <div style="background:var(--surface2);border:1px solid var(--border);border-radius:10px;padding:12px;font-size:13px;">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
        <span style="color:var(--text2)">Fare</span><strong>${fmtRs(r.price)}</strong>
      </div>
      <div style="display:flex;justify-content:space-between;margin-bottom:6px;">
        <span style="color:var(--text2)">Available Seats</span><strong style="color:${bus.free>0?'var(--green-light)':'#f87171'}">${bus.free}</strong>
      </div>
      <div style="display:flex;justify-content:space-between;">
        <span style="color:var(--text2)">Your Wallet</span><strong style="color:var(--green-light)">${fmtRs(state.currentUser.wallet)}</strong>
      </div>
    </div>`;
}

function doBook(){
  const sel = document.getElementById('book-route');
  if(!sel) return;
  bookSeat(parseInt(sel.value));
}

function bookSeat(routeID){
  const u = state.currentUser;
  const r = findRoute(routeID);
  if(!r){ toast('Route not found','error'); return; }
  const bus = findBus(r.busID);
  if(!bus||!bus.active){ toast('No bus available on this route','error'); return; }
  if(bus.free===0){ toast('No seats available!','error'); return; }
  if(u.wallet < r.price){ toast(`Insufficient balance. Need ${fmtRs(r.price)}, have ${fmtRs(u.wallet)}`,'error'); return; }

  u.wallet -= r.price;
  bus.free--;
  const seat = bus.total - bus.free;
  const booking = {
    id: state.nextBookingID++,
    studentID: u.id,
    routeID: routeID,
    seat: seat,
    fare: r.price,
    confirmed: true,
    cancelled: false,
    routeName: r.name,
  };
  u.bookings.push(booking);
  updateWalletDisplay();
  toast(`Seat ${seat} booked on ${r.name}! ${fmtRs(r.price)} deducted.`, 'success');
  showStudentSection('bookings');
}

function renderMyBookings(){
  const u = state.currentUser;
  if(u.bookings.length===0){
    return `<div class="section-header"><h2>My Bookings</h2></div>
    <div class="card"><div class="empty-state"><div class="empty-icon">🎫</div><p>No bookings yet. Book a route to get started!</p></div></div>`;
  }
  const rows = u.bookings.map(b=>`
    <div class="booking-card">
      <div class="booking-info">
        <h4>Booking #${b.id} — ${b.routeName}</h4>
        <p>Seat ${b.seat} · Fare: ${fmtRs(b.fare)}</p>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="booking-badge ${b.cancelled?'badge-cancelled':'badge-confirmed'}">${b.cancelled?'Cancelled':'Confirmed'}</span>
        ${!b.cancelled ? `<button class="btn-cancel" onclick="cancelBooking(${b.id})">Cancel</button>` : ''}
      </div>
    </div>`).join('');
  return `<div class="section-header"><h2>My Bookings</h2><p>${u.bookings.length} booking(s) found</p></div>${rows}`;
}

function cancelBooking(bookingID){
  const u = state.currentUser;
  const b = u.bookings.find(x=>x.id===bookingID && !x.cancelled);
  if(!b){ toast('Booking not found or already cancelled','error'); return; }
  const r = findRoute(b.routeID);
  const bus = r ? findBus(r.busID) : null;
  b.cancelled = true; b.confirmed = false;
  u.wallet += b.fare;
  if(bus) bus.free = Math.min(bus.free+1, bus.total);
  updateWalletDisplay();
  toast(`Booking #${bookingID} cancelled. ${fmtRs(b.fare)} refunded.`, 'success');
  showStudentSection('bookings');
}

function renderWallet(){
  const u = state.currentUser;
  return `
  <div class="section-header"><h2>Wallet</h2><p>Manage your campus transport balance</p></div>
  <div class="wallet-box">
    <div class="wallet-label">Current Balance</div>
    <div class="wallet-amount">${fmtRs(u.wallet)}</div>
  </div>
  <div class="card">
    <div class="card-title">💳 Add Funds</div>
    <div class="form-row">
      <div class="form-group">
        <label>Amount (Rs.)</label>
        <input type="number" id="wallet-amount" class="form-group input" placeholder="e.g. 200" min="1" style="width:100%;padding:10px 14px;border-radius:10px;background:var(--surface2);border:1px solid var(--border);color:var(--text);font-size:14px;font-family:Sora,sans-serif;"/>
      </div>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
      <button class="btn-action btn-green" onclick="doAddWallet()">Add Funds →</button>
      <button class="btn-action btn-blue" onclick="document.getElementById('wallet-amount').value=100">+Rs.100</button>
      <button class="btn-action btn-blue" onclick="document.getElementById('wallet-amount').value=200">+Rs.200</button>
      <button class="btn-action btn-blue" onclick="document.getElementById('wallet-amount').value=500">+Rs.500</button>
    </div>
  </div>`;
}

function doAddWallet(){
  const el = document.getElementById('wallet-amount');
  const amt = parseFloat(el.value);
  if(!amt||amt<=0){ toast('Enter a valid amount','error'); return; }
  state.currentUser.wallet += amt;
  updateWalletDisplay();
  toast(`${fmtRs(amt)} added to wallet!`, 'success');
  showStudentSection('wallet');
}

function renderStudentProfile(){
  const u = state.currentUser;
  return `
  <div class="section-header"><h2>My Profile</h2></div>
  <div class="card">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:1.5rem;">
      <div class="avatar avatar-student" style="width:60px;height:60px;font-size:22px;">${initials(u.name)}</div>
      <div>
        <div style="font-size:18px;font-weight:700;">${u.name}</div>
        <div style="font-size:13px;color:var(--text2);margin-top:3px;">${u.email}</div>
      </div>
    </div>
    <div class="info-grid">
      <div class="info-item"><div class="label">Student ID</div><div class="value">#${u.id}</div></div>
      <div class="info-item"><div class="label">Reg No</div><div class="value" style="font-size:12px">${u.reg}</div></div>
      <div class="info-item"><div class="label">Wallet</div><div class="value" style="color:var(--green-light)">${fmtRs(u.wallet)}</div></div>
      <div class="info-item"><div class="label">Bookings</div><div class="value">${u.bookings.length}</div></div>
      <div class="info-item"><div class="label">Role</div><div class="value">Student</div></div>
      <div class="info-item"><div class="label">Active Bookings</div><div class="value" style="color:var(--blue-glow)">${u.bookings.filter(b=>!b.cancelled).length}</div></div>
    </div>
  </div>`;
}

// ============================================================
// DRIVER SECTIONS
// ============================================================
function showDriverSection(id){
  setActiveNav(id);
  const c = document.getElementById('content-area');
  if(id==='myroute')  c.innerHTML = renderDriverRoute();
  if(id==='location') c.innerHTML = renderUpdateLocation();
  if(id==='businfo')  c.innerHTML = renderDriverBusInfo();
  if(id==='profile')  c.innerHTML = renderDriverProfile();
}

function renderDriverRoute(){
  const d = state.currentUser;
  const r = findRoute(d.routeID);
  if(!r) return `<div class="section-header"><h2>My Route</h2></div><div class="card"><p style="color:var(--text2)">No route assigned.</p></div>`;
  const bus = findBus(r.busID);
  return `
  <div class="section-header"><h2>My Route</h2><p>Your currently assigned campus route</p></div>
  <div class="card">
    <div class="card-title">🗺️ Route ${r.id}</div>
    <div style="font-size:18px;font-weight:700;margin-bottom:8px;">${r.name}</div>
    <div style="font-size:14px;color:var(--green-light);font-weight:600;margin-bottom:16px;">Fare: ${fmtRs(r.price)}</div>
    <div style="margin-bottom:16px;">
      <div style="font-size:12px;color:var(--text3);margin-bottom:8px;text-transform:uppercase;letter-spacing:.05em">Stops</div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${r.stops.map((s,i)=>`
        <div style="display:flex;align-items:center;gap:10px;">
          <div style="width:24px;height:24px;border-radius:50%;background:rgba(26,86,219,0.2);color:var(--blue-glow);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex-shrink:0">${i+1}</div>
          <div style="font-size:13px;">${s}</div>
          ${i<r.stops.length-1?'<div style="color:var(--text3);font-size:12px">→</div>':''}
        </div>`).join('')}
      </div>
    </div>
    <div class="info-grid">
      <div class="info-item"><div class="label">Bus</div><div class="value">${bus?bus.number:'N/A'}</div></div>
      <div class="info-item"><div class="label">Free Seats</div><div class="value" style="color:var(--green-light)">${bus?bus.free:'-'}</div></div>
    </div>
  </div>`;
}

function renderUpdateLocation(){
  const d = state.currentUser;
  const bus = findBus(d.busID);
  return `
  <div class="section-header"><h2>Update Location</h2><p>Set the current bus location for passengers</p></div>
  <div class="card">
    ${bus ? `<div class="location-display"><div class="loc-dot"></div><span><strong>${bus.number}</strong> is currently at: <strong style="color:var(--teal-light)">${bus.location}</strong></span></div>` : ''}
    <div class="form-group" style="margin-top:12px;">
      <label>New Location</label>
      <input type="text" id="loc-input" placeholder="e.g. Engineering Block" style="width:100%;padding:10px 14px;border-radius:10px;background:var(--surface2);border:1px solid var(--border);color:var(--text);font-size:14px;font-family:Sora,sans-serif;"/>
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px;">
      <button class="btn-action btn-teal" onclick="doUpdateLocation()">Update Location →</button>
    </div>
    <div style="margin-top:1rem;display:flex;flex-wrap:wrap;gap:6px;">
      ${(findRoute(d.routeID)||{stops:[]}).stops.map(s=>`<button class="btn-action btn-blue" style="font-size:11px;padding:6px 12px;" onclick="document.getElementById('loc-input').value='${s}'">${s}</button>`).join('')}
    </div>
  </div>`;
}

function doUpdateLocation(){
  const el = document.getElementById('loc-input');
  const loc = el.value.trim();
  if(!loc){ toast('Enter a location','error'); return; }
  const d = state.currentUser;
  const bus = findBus(d.busID);
  if(!bus){ toast('No bus assigned','error'); return; }
  bus.location = loc;
  toast(`Bus ${bus.number} location updated to "${loc}"`, 'success');
  showDriverSection('location');
}

function renderDriverBusInfo(){
  const d = state.currentUser;
  const bus = findBus(d.busID);
  if(!bus) return `<div class="section-header"><h2>Bus Info</h2></div><div class="card"><p style="color:var(--text2)">No bus assigned.</p></div>`;
  const pct = Math.round((bus.total-bus.free)/bus.total*100);
  return `
  <div class="section-header"><h2>My Bus</h2><p>Details of your assigned bus</p></div>
  <div class="card">
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-label">Bus No.</div><div class="stat-value stat-teal" style="font-size:20px">${bus.number}</div></div>
      <div class="stat-card"><div class="stat-label">Free Seats</div><div class="stat-value stat-green">${bus.free}</div></div>
      <div class="stat-card"><div class="stat-label">Total Seats</div><div class="stat-value stat-blue">${bus.total}</div></div>
      <div class="stat-card"><div class="stat-label">Status</div><div class="stat-value" style="font-size:14px;margin-top:8px;color:${bus.active?'var(--green-light)':'#f87171'}">${bus.active?'Active':'Inactive'}</div></div>
    </div>
    <div class="location-display"><div class="loc-dot"></div><span>Currently at: <strong style="color:var(--teal-light)">${bus.location}</strong></span></div>
    <div style="margin-top:12px;">
      <div style="font-size:12px;color:var(--text2);margin-bottom:6px;">Seat Occupancy</div>
      <div class="seat-bar" style="height:8px"><div class="seat-fill" style="width:${pct}%"></div></div>
      <div style="font-size:12px;color:var(--text2);margin-top:4px">${bus.total-bus.free} of ${bus.total} seats occupied (${pct}%)</div>
    </div>
  </div>`;
}

function renderDriverProfile(){
  const d = state.currentUser;
  const bus = findBus(d.busID);
  const r = findRoute(d.routeID);
  return `
  <div class="section-header"><h2>My Profile</h2></div>
  <div class="card">
    <div style="display:flex;align-items:center;gap:16px;margin-bottom:1.5rem;">
      <div class="avatar avatar-driver" style="width:60px;height:60px;font-size:22px;">${initials(d.name)}</div>
      <div><div style="font-size:18px;font-weight:700;">${d.name}</div><div style="font-size:13px;color:var(--text2);margin-top:3px;">${d.email}</div></div>
    </div>
    <div class="info-grid">
      <div class="info-item"><div class="label">Driver ID</div><div class="value">#${d.id}</div></div>
      <div class="info-item"><div class="label">License</div><div class="value" style="font-size:12px">${d.license}</div></div>
      <div class="info-item"><div class="label">Bus Assigned</div><div class="value">${bus?bus.number:'None'}</div></div>
      <div class="info-item"><div class="label">Route</div><div class="value" style="font-size:12px">${r?r.name:'None'}</div></div>
      <div class="info-item"><div class="label">Role</div><div class="value">Driver</div></div>
    </div>
  </div>`;
}

// ============================================================
// ADMIN SECTIONS
// ============================================================
function showAdminSection(id){
  setActiveNav(id);
  const c = document.getElementById('content-area');
  if(id==='buses')    c.innerHTML = renderAdminBuses();
  if(id==='addbus')   c.innerHTML = renderAddBus();
  if(id==='routes')   c.innerHTML = renderRoutes(false);
  if(id==='students') c.innerHTML = renderAdminStudents();
  if(id==='drivers')  c.innerHTML = renderAdminDrivers();
  if(id==='assign')   c.innerHTML = renderAssignDriver();
}

function renderAdminBuses(){
  const rows = state.buses.map(b=>`
    <tr>
      <td><strong>${b.number}</strong></td>
      <td>#${b.id}</td>
      <td>${b.free} / ${b.total}</td>
      <td>${b.location}</td>
      <td><span class="${b.active?'status-active':'status-inactive'}">● ${b.active?'Active':'Inactive'}</span></td>
      <td>${b.active?`<button class="btn-action btn-red" style="padding:5px 12px;font-size:11px" onclick="deactivateBus(${b.id})">Deactivate</button>`:'—'}</td>
    </tr>`).join('');
  return `
  <div class="section-header"><h2>All Buses</h2><p>${state.buses.length} buses registered</p></div>
  <div class="stats-grid" style="margin-bottom:1.5rem;">
    <div class="stat-card"><div class="stat-label">Total Buses</div><div class="stat-value stat-blue">${state.buses.length}</div></div>
    <div class="stat-card"><div class="stat-label">Active</div><div class="stat-value stat-green">${state.buses.filter(b=>b.active).length}</div></div>
    <div class="stat-card"><div class="stat-label">Total Seats</div><div class="stat-value stat-teal">${state.buses.reduce((a,b)=>a+b.total,0)}</div></div>
    <div class="stat-card"><div class="stat-label">Seats Free</div><div class="stat-value stat-amber">${state.buses.reduce((a,b)=>a+b.free,0)}</div></div>
  </div>
  <div class="card" style="padding:0;overflow:hidden">
    <table class="data-table">
      <thead><tr><th>Bus No.</th><th>ID</th><th>Seats (Free/Total)</th><th>Location</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function deactivateBus(id){
  const bus = findBus(id);
  if(!bus) return;
  bus.active = false;
  toast(`Bus ${bus.number} deactivated`, 'info');
  showAdminSection('buses');
}

function renderAddBus(){
  return `
  <div class="section-header"><h2>Add New Bus</h2><p>Register a new bus to the fleet</p></div>
  <div class="card">
    <div class="card-title">🚌 Bus Details</div>
    <div class="form-row">
      <div class="form-group">
        <label>Bus ID</label>
        <input type="number" id="new-bus-id" placeholder="e.g. 4" style="width:100%;padding:10px 14px;border-radius:10px;background:var(--surface2);border:1px solid var(--border);color:var(--text);font-size:14px;font-family:Sora,sans-serif;"/>
      </div>
      <div class="form-group">
        <label>Bus Number</label>
        <input type="text" id="new-bus-num" placeholder="e.g. KHI-004" style="width:100%;padding:10px 14px;border-radius:10px;background:var(--surface2);border:1px solid var(--border);color:var(--text);font-size:14px;font-family:Sora,sans-serif;"/>
      </div>
      <div class="form-group">
        <label>Total Seats</label>
        <input type="number" id="new-bus-seats" placeholder="e.g. 30" style="width:100%;padding:10px 14px;border-radius:10px;background:var(--surface2);border:1px solid var(--border);color:var(--text);font-size:14px;font-family:Sora,sans-serif;"/>
      </div>
    </div>
    <button class="btn-action btn-amber" onclick="doAddBus()" style="margin-top:8px;">Add Bus →</button>
  </div>`;
}

function doAddBus(){
  const id    = parseInt(document.getElementById('new-bus-id').value);
  const num   = document.getElementById('new-bus-num').value.trim();
  const seats = parseInt(document.getElementById('new-bus-seats').value);
  if(!id||!num||!seats||seats<1){ toast('Fill all fields correctly','error'); return; }
  if(state.buses.find(b=>b.id===id)){ toast('Bus ID already exists','error'); return; }
  state.buses.push({ id, number:num, total:seats, free:seats, location:'Depot', active:true });
  toast(`Bus ${num} added successfully!`, 'success');
  showAdminSection('buses');
}

function renderAdminStudents(){
  const rows = state.students.map(s=>`
    <tr>
      <td><strong>${s.name}</strong></td>
      <td style="font-size:11px">${s.reg}</td>
      <td>${s.email}</td>
      <td style="color:var(--green-light);font-weight:600">${fmtRs(s.wallet)}</td>
      <td>${s.bookings.length}</td>
      <td>${s.bookings.filter(b=>!b.cancelled).length}</td>
    </tr>`).join('');
  return `
  <div class="section-header"><h2>All Students</h2><p>${state.students.length} registered students</p></div>
  <div class="card" style="padding:0;overflow:hidden;overflow-x:auto;">
    <table class="data-table">
      <thead><tr><th>Name</th><th>Reg No.</th><th>Email</th><th>Wallet</th><th>Total Bookings</th><th>Active</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function renderAdminDrivers(){
  const rows = state.drivers.map(d=>{
    const bus = findBus(d.busID);
    const r   = findRoute(d.routeID);
    return `<tr>
      <td><strong>${d.name}</strong></td>
      <td style="font-size:12px">${d.license}</td>
      <td>${bus?bus.number:'—'}</td>
      <td style="font-size:12px">${r?r.name:'—'}</td>
    </tr>`;
  }).join('');
  return `
  <div class="section-header"><h2>All Drivers</h2><p>${state.drivers.length} drivers registered</p></div>
  <div class="card" style="padding:0;overflow:hidden;">
    <table class="data-table">
      <thead><tr><th>Name</th><th>License</th><th>Bus</th><th>Route</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </div>`;
}

function renderAssignDriver(){
  const driverOpts = state.drivers.map(d=>`<option value="${d.id}">${d.name} (#${d.id})</option>`).join('');
  const busOpts    = state.buses.map(b=>`<option value="${b.id}">${b.number} (ID:${b.id})</option>`).join('');
  const routeOpts  = state.routes.map(r=>`<option value="${r.id}">Route ${r.id}: ${r.name}</option>`).join('');
  return `
  <div class="section-header"><h2>Assign Driver</h2><p>Assign a driver to a bus and route</p></div>
  <div class="card">
    <div class="card-title">🔗 Assignment</div>
    <div class="form-group">
      <label>Select Driver</label>
      <select class="select-input" id="asgn-driver">${driverOpts}</select>
    </div>
    <div class="form-group">
      <label>Assign to Bus</label>
      <select class="select-input" id="asgn-bus">${busOpts}</select>
    </div>
    <div class="form-group">
      <label>Assign to Route</label>
      <select class="select-input" id="asgn-route">${routeOpts}</select>
    </div>
    <button class="btn-action btn-amber" onclick="doAssignDriver()">Assign Driver →</button>
  </div>`;
}

function doAssignDriver(){
  const dID = parseInt(document.getElementById('asgn-driver').value);
  const bID = parseInt(document.getElementById('asgn-bus').value);
  const rID = parseInt(document.getElementById('asgn-route').value);
  const d = state.drivers.find(x=>x.id===dID);
  if(!d){ toast('Driver not found','error'); return; }
  d.busID = bID; d.routeID = rID;
  const bus = findBus(bID);
  const r   = findRoute(rID);
  if(r) r.busID = bID;
  toast(`${d.name} assigned to bus ${bus?bus.number:bID} on route ${r?r.name:rID}`, 'success');
  showAdminSection('drivers');
}

// ============================================================
// BOOT
// ============================================================
selectRole('student');