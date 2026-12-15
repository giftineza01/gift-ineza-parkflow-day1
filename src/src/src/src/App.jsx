import { useState } from 'react';
import { INITIAL_SLOTS, INITIAL_SESSIONS, ROLES, ROLE_TABS } from './initialData';

export default function App() {
  const [user, setUser] = useState(null);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginRole, setLoginRole] = useState('Attendant');
  const [loginErrors, setLoginErrors] = useState({});

  const [slots, setSlots] = useState(INITIAL_SLOTS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [slotFilter, setSlotFilter] = useState('ALL');

  // Vehicle Entry states
  const [plate, setPlate] = useState('');
  const [vType, setVType] = useState('Sedan');
  const [phone, setPhone] = useState('');
  const [slotId, setSlotId] = useState('');
  const [photo, setPhoto] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const [lastTicket, setLastTicket] = useState(null);

  // Search & Report states
  const [sessionSearch, setSessionSearch] = useState('');
  const [reportLot, setReportLot] = useState('ALL');
  const [reportSearch, setReportSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    const errs = {};
    if (!identifier.trim()) errs.identifier = 'Email or phone number is required.';
    if (password.length < 4) errs.password = 'Password must be at least 4 characters.';
    setLoginErrors(errs);
    if (Object.keys(errs).length) return;

    setUser({
      name: loginRole === 'Attendant' ? 'Samuel Mensah' : `${loginRole} User`,
      role: loginRole
    });
    setActiveTab((ROLE_TABS[loginRole] || ['dashboard'])[0]);
  };

  const handleRegister = (e) => {
    e.preventDefault();
    const errs = {};
    const cleanPlate = plate.trim().toUpperCase();
    if (!cleanPlate) errs.plate = 'Vehicle registration number required.';
    else if (sessions.some((s) => s.status === 'ACTIVE' && s.plate === cleanPlate))
      errs.plate = 'Duplicate vehicle already active!';
    if (!slotId) errs.slotId = 'Select an available slot.';
    if (!photo) errs.photo = 'Vehicle photo capture/selection required.';
    setFormErrors(errs);
    if (Object.keys(errs).length) return;

    const newSession = {
      ticketId: `TKT-2026-00${sessions.length + 1}`,
      plate: cleanPlate,
      vehicleType: vType,
      phone: phone.trim() || 'N/A',
      slotId,
      lot: 'Central CBD - Lot A',
      entryTime: new Date().toISOString(),
      status: 'ACTIVE',
      photo
    };

    setSessions((prev) => [newSession, ...prev]);
    setSlots((prev) =>
      prev.map((s) => (s.id === slotId ? { ...s, status: 'OCCUPIED', plate: cleanPlate } : s))
    );
    setLastTicket(newSession);
    setPlate(''); setPhone(''); setSlotId(''); setPhoto(null);
  };

  const handleExit = (ticketId) => {
    const target = sessions.find((s) => s.ticketId === ticketId);
    if (!target) return;
    setSessions((prev) =>
      prev.map((s) => (s.ticketId === ticketId ? { ...s, status: 'EXITED' } : s))
    );
    setSlots((prev) =>
      prev.map((s) => (s.id === target.slotId ? { ...s, status: 'AVAILABLE', plate: null } : s))
    );
  };

  const handleCSV = () => {
    const headers = ['Ticket', 'Plate', 'Type', 'Slot', 'Lot', 'Status'];
    const rows = filteredSessions.map((s) => [s.ticketId, s.plate, s.vehicleType, s.slotId, s.lot, s.status]);
    const csv = [headers, ...rows].map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'parkflow-report.csv';
    a.click();
  };

  if (!user) {
    return (
      <div className="login-page">
        <div className="login-card">
          <h1 style={{ fontSize: 22, marginBottom: 14 }}>ParkFlow</h1>
          <form onSubmit={handleLogin} noValidate>
            <div className="form-group">
              <label htmlFor="idField">Email or Phone Number</label>
              <input id="idField" className={`input ${loginErrors.identifier ? 'error' : ''}`}
                value={identifier} onChange={(e) => setIdentifier(e.target.value)}
                placeholder="attendant@parkflow.com" />
              {loginErrors.identifier && <p className="error-text">{loginErrors.identifier}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="pwField">Password</label>
              <input id="pwField" type={showPassword ? 'text' : 'password'}
                className={`input ${loginErrors.password ? 'error' : ''}`}
                value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                style={{ marginTop: 4, background: 'none', border: 'none', color: '#2563EB', cursor: 'pointer' }}>
                {showPassword ? 'Hide' : 'Show'} password
              </button>
              {loginErrors.password && <p className="error-text">{loginErrors.password}</p>}
            </div>
            <div className="form-group">
              <label htmlFor="roleField">Role</label>
              <select id="roleField" className="input" value={loginRole}
                onChange={(e) => setLoginRole(e.target.value)}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
              Login to Dashboard
            </button>
          </form>
        </div>
      </div>
    );
  }

  const allowedTabs = ROLE_TABS[user.role] || ['dashboard'];
  const availableCount = slots.filter((s) => s.status === 'AVAILABLE').length;
  const occupiedCount = slots.filter((s) => s.status === 'OCCUPIED').length;

  const activeSessions = sessions.filter(
    (s) =>
      s.status === 'ACTIVE' &&
      (s.plate.toLowerCase().includes(sessionSearch.toLowerCase()) ||
        s.ticketId.toLowerCase().includes(sessionSearch.toLowerCase()))
  );

  const filteredSessions = sessions.filter((s) => {
    const matchLot = reportLot === 'ALL' || s.lot === reportLot;
    const matchSearch =
      s.plate.toLowerCase().includes(reportSearch.toLowerCase()) ||
      s.ticketId.toLowerCase().includes(reportSearch.toLowerCase());
    const d = s.entryTime.slice(0, 10);
    const matchFrom = !dateFrom || d >= dateFrom;
    const matchTo = !dateTo || d <= dateTo;
    return matchLot && matchSearch && matchFrom && matchTo;
  });

  return (
    <div>
      <header className="topbar">
        <strong>ParkFlow</strong>
        <nav className="nav-tabs">
          {allowedTabs.map((tab) => (
            <button key={tab} className={`nav-btn ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}>
              {tab === 'dashboard' ? 'Dashboard & Slots'
                : tab === 'entry' ? 'Vehicle Entry'
                : tab === 'sessions' ? 'Active Sessions'
                : 'Reports'}
            </button>
          ))}
        </nav>
        <div>
          {user.name} ({user.role}){' '}
          <button className="btn btn-secondary btn-sm" onClick={() => setUser(null)}>Logout</button>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'dashboard' && (
          <div>
            <div className="page-header">
              <h1>Attendant Dashboard</h1>
              {allowedTabs.includes('entry') && (
                <button className="btn btn-primary" onClick={() => setActiveTab('entry')}>
                  + Vehicle Entry
                </button>
              )}
            </div>
            <div className="stats-grid">
              <div className="card"><div className="stat-label">Total Slots</div><div className="stat-value">{slots.length}</div></div>
              <div className="card"><div className="stat-label">Available Slots</div><div className="stat-value" style={{ color: '#10B981' }}>{availableCount}</div></div>
              <div className="card"><div className="stat-label">Occupied Slots</div><div className="stat-value" style={{ color: '#EF4444' }}>{occupiedCount}</div></div>
              <div className="card"><div className="stat-label">Active Sessions</div><div className="stat-value" style={{ color: '#2563EB' }}>{activeSessions.length}</div></div>
            </div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                <h2>Parking Slot Grid</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  {['ALL', 'AVAILABLE', 'OCCUPIED'].map((f) => (
                    <button key={f} className={`chip ${slotFilter === f ? 'active' : ''}`}
                      onClick={() => setSlotFilter(f)}>{f}</button>
                  ))}
                </div>
              </div>
              <div className="slots-grid">
                {slots.filter((s) => slotFilter === 'ALL' || s.status === slotFilter).map((slot) => {
                  const isOcc = slot.status === 'OCCUPIED';
                  return (
                    <button key={slot.id} disabled={isOcc} aria-label={`Slot ${slot.id} ${slot.status}`}
                      className={`slot-tile ${isOcc ? 'occupied' : 'available'}`}
                      onClick={() => { if (!isOcc && allowedTabs.includes('entry')) { setSlotId(slot.id); setActiveTab('entry'); } }}>
                      <strong>Slot {slot.id}</strong>
                      <div>{slot.type}</div>
                      <div style={{ fontSize: 11, fontWeight: 700 }}>{slot.status}</div>
                      {isOcc && <div style={{ fontSize: 12 }}>{slot.plate}</div>}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'entry' && (
          <div className="card" style={{ maxWidth: 600, margin: '0 auto' }}>
            <div className="page-header">
              <h1>Vehicle Entry Registration</h1>
              <button className="btn btn-secondary" onClick={() => setActiveTab('dashboard')}>Back</button>
            </div>
            {lastTicket && (
              <div className="ticket-box">
                <strong>Vehicle Registered! Ticket: {lastTicket.ticketId} | Plate: {lastTicket.plate} | Slot: {lastTicket.slotId}</strong>
              </div>
            )}
            <form onSubmit={handleRegister} noValidate>
              <div className="form-group">
                <label htmlFor="plateInput">Vehicle Registration Number *</label>
                <input id="plateInput" className={`input ${formErrors.plate ? 'error' : ''}`}
                  value={plate} onChange={(e) => setPlate(e.target.value)} placeholder="GT-1234-24" />
                {formErrors.plate && <p className="error-text">{formErrors.plate}</p>}
              </div>
              <div className="form-group">
                <label htmlFor="vTypeInput">Vehicle Type *</label>
                <select id="vTypeInput" className="input" value={vType} onChange={(e) => setVType(e.target.value)}>
                  <option>Sedan</option><option>SUV</option><option>Truck</option><option>Motorcycle</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="phoneInput">Customer Phone (Optional)</label>
                <input id="phoneInput" className="input" value={phone}
                  onChange={(e) => setPhone(e.target.value)} placeholder="+233..." />
              </div>
              <div className="form-group">
                <label htmlFor="slotInput">Available Parking Slot *</label>
                <select id="slotInput" className={`input ${formErrors.slotId ? 'error' : ''}`}
                  value={slotId} onChange={(e) => setSlotId(e.target.value)}>
                  <option value="">-- Select Available Slot --</option>
                  {slots.filter((s) => s.status === 'AVAILABLE').map((s) => (
                    <option key={s.id} value={s.id}>Slot {s.id} ({s.type})</option>
                  ))}
                </select>
                {formErrors.slotId && <p className="error-text">{formErrors.slotId}</p>}
              </div>
              <div className="form-group">
                <label htmlFor="photoInput">Vehicle Photo Capture / Selection *</label>
                <input id="photoInput" type="file" accept="image/*"
                  onChange={(e) => e.target.files[0] && setPhoto(URL.createObjectURL(e.target.files[0]))} />
                {formErrors.photo && <p className="error-text">{formErrors.photo}</p>}
                {photo && (
                  <div>
                    <img src={photo} alt="Vehicle preview" className="photo-preview" />
                    <div>
                      <button type="button" className="btn btn-danger btn-sm" onClick={() => setPhoto(null)}>
                        Remove Photo
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <button type="submit" className="btn btn-primary">Register Vehicle</button>
            </form>
          </div>
        )}

        {activeTab === 'sessions' && (
          <div className="card">
            <h1>Active Parking Sessions</h1>
            <input type="search" className="input" style={{ margin: '12px 0' }}
              placeholder="Search by vehicle number or ticket..."
              value={sessionSearch} onChange={(e) => setSessionSearch(e.target.value)} />
            {activeSessions.length === 0 ? (
              <div className="empty-state">No active parking sessions match your search.</div>
            ) : (
              <table>
                <thead>
                  <tr><th>Ticket</th><th>Plate</th><th>Type</th><th>Slot</th><th>Entry Time</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  {activeSessions.map((s) => (
                    <tr key={s.ticketId}>
                      <td>{s.ticketId}</td><td><strong>{s.plate}</strong></td><td>{s.vehicleType}</td>
                      <td>{s.slotId}</td><td>{new Date(s.entryTime).toLocaleString()}</td>
                      <td><span className="badge badge-success">{s.status}</span></td>
                      <td><button className="btn btn-danger btn-sm" onClick={() => handleExit(s.ticketId)}>Exit</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}

        {activeTab === 'reports' && (
          <div>
            <div className="page-header">
              <h1>Parking Reports</h1>
              <button className="btn btn-primary" disabled={!filteredSessions.length} onClick={handleCSV}>
                Export CSV
              </button>
            </div>
            <div className="stats-grid">
              <div className="card"><div className="stat-label">Total Sessions</div><div className="stat-value">{filteredSessions.length}</div></div>
              <div className="card"><div className="stat-label">Active Sessions</div><div className="stat-value">{sessions.filter((s) => s.status === 'ACTIVE').length}</div></div>
              <div className="card"><div className="stat-label">Available Spaces</div><div className="stat-value">{availableCount}</div></div>
              <div className="card"><div className="stat-label">Occupied Spaces</div><div className="stat-value">{occupiedCount}</div></div>
              <div className="card"><div className="stat-label">Occupancy %</div><div className="stat-value">{Math.round((occupiedCount / slots.length) * 100)}%</div></div>
            </div>
            <div className="card">
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
                <input type="date" className="input" style={{ maxWidth: 160 }} value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                <input type="date" className="input" style={{ maxWidth: 160 }} value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                <select className="input" style={{ maxWidth: 200 }} value={reportLot} onChange={(e) => setReportLot(e.target.value)}>
                  <option value="ALL">All Lots</option>
                  <option value="Central CBD - Lot A">Central CBD - Lot A</option>
                  <option value="Mall Annex - Lot B">Mall Annex - Lot B</option>
                </select>
                <input type="search" className="input" style={{ maxWidth: 220 }} placeholder="Search plate or ticket..."
                  value={reportSearch} onChange={(e) => setReportSearch(e.target.value)} />
              </div>
              {filteredSessions.length === 0 ? (
                <div className="empty-state">No report records match filters.</div>
              ) : (
                <table>
                  <thead><tr><th>Ticket</th><th>Plate</th><th>Slot</th><th>Lot</th><th>Status</th></tr></thead>
                  <tbody>
                    {filteredSessions.map((s) => (
                      <tr key={s.ticketId}>
                        <td>{s.ticketId}</td><td>{s.plate}</td><td>{s.slotId}</td><td>{s.lot}</td><td>{s.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
