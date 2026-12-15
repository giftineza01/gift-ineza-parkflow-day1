export const INITIAL_SLOTS = [
  { id: 'A01', type: 'Sedan', status: 'AVAILABLE', plate: null },
  { id: 'A02', type: 'SUV', status: 'OCCUPIED', plate: 'GT-4821-24' },
  { id: 'A03', type: 'Sedan', status: 'AVAILABLE', plate: null },
  { id: 'A04', type: 'Truck', status: 'OCCUPIED', plate: 'AS-9021-24' },
  { id: 'A05', type: 'Sedan', status: 'AVAILABLE', plate: null },
  { id: 'A06', type: 'SUV', status: 'AVAILABLE', plate: null },
  { id: 'B01', type: 'Motorcycle', status: 'AVAILABLE', plate: null },
  { id: 'B02', type: 'Sedan', status: 'OCCUPIED', plate: 'GR-1102-23' },
  { id: 'B03', type: 'SUV', status: 'AVAILABLE', plate: null },
  { id: 'B04', type: 'Sedan', status: 'AVAILABLE', plate: null },
  { id: 'B05', type: 'Truck', status: 'AVAILABLE', plate: null },
  { id: 'B06', type: 'SUV', status: 'AVAILABLE', plate: null }
];

export const INITIAL_SESSIONS = [
  { ticketId: 'TKT-2026-001', plate: 'GT-4821-24', vehicleType: 'SUV', phone: '+233241112233', slotId: 'A02', lot: 'Central CBD - Lot A', entryTime: '2026-12-15T08:15:00', status: 'ACTIVE' },
  { ticketId: 'TKT-2026-002', plate: 'AS-9021-24', vehicleType: 'Truck', phone: '+233205557788', slotId: 'A04', lot: 'Central CBD - Lot A', entryTime: '2026-12-15T09:00:00', status: 'ACTIVE' },
  { ticketId: 'TKT-2026-003', plate: 'GR-1102-23', vehicleType: 'Sedan', phone: '+233550001122', slotId: 'B02', lot: 'Mall Annex - Lot B', entryTime: '2026-12-15T09:30:00', status: 'ACTIVE' }
];

export const ROLES = ['Owner', 'Manager', 'Attendant', 'Cashier'];

export const ROLE_TABS = {
  Owner: ['dashboard', 'sessions', 'reports'],
  Manager: ['dashboard', 'sessions', 'reports'],
  Attendant: ['dashboard', 'entry', 'sessions'],
  Cashier: ['dashboard', 'sessions', 'reports']
};
