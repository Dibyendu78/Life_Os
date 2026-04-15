import React, { useState } from 'react';
import { MdFlight, MdHotel, MdMap, MdCalendarToday, MdAdd, MdNotifications, MdPlace } from 'react-icons/md';

const trips = [
  {
    id: 1,
    destination: 'Tokyo, Japan',
    dates: 'May 1 – May 8, 2026',
    days: 8,
    status: 'upcoming',
    image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80',
    itinerary: [
      { day: 'Day 1', place: 'Arrive in Tokyo — Shinjuku Check-in', icon: <MdFlight /> },
      { day: 'Day 2', place: 'Senso-ji Temple & Asakusa District', icon: <MdMap /> },
      { day: 'Day 3', place: 'Mount Fuji Day Trip', icon: <MdPlace /> },
      { day: 'Day 4', place: 'Shibuya Crossing & Harajuku', icon: <MdMap /> },
      { day: 'Day 5', place: 'Tokyo Disneyland', icon: <MdMap /> },
      { day: 'Day 6', place: 'TeamLab & Odaiba Waterfront', icon: <MdMap /> },
      { day: 'Day 7', place: 'Shopping — Akihabara & Ginza', icon: <MdMap /> },
      { day: 'Day 8', place: 'Departure', icon: <MdFlight /> },
    ],
    alerts: ['Check visa requirements', 'Japan Rail Pass needed'],
  },
  {
    id: 2,
    destination: 'Rome, Italy',
    dates: 'May 12 – May 18, 2026',
    days: 7,
    status: 'upcoming',
    image: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=600&q=80',
    itinerary: [
      { day: 'Day 1', place: 'Arrive in Rome — Colosseo Hotel', icon: <MdFlight /> },
      { day: 'Day 2', place: 'Colosseum & Roman Forum', icon: <MdMap /> },
      { day: 'Day 3', place: 'Vatican City & Sistine Chapel', icon: <MdMap /> },
      { day: 'Day 4', place: 'Trevi Fountain & Spanish Steps', icon: <MdMap /> },
    ],
    alerts: ['1 New Alert: Flight delay possible'],
  },
];

const budgetItems = [
  { label: 'Flights',        amount: '₹45,000', pct: 40 },
  { label: 'Accommodation', amount: '₹28,000', pct: 25 },
  { label: 'Food',          amount: '₹15,000', pct: 13 },
  { label: 'Activities',    amount: '₹12,000', pct: 11 },
  { label: 'Shopping',      amount: '₹12,600', pct: 11 },
];

export default function Travel() {
  const [selectedTrip, setSelectedTrip] = useState(trips[0]);
  const [showAddTrip, setShowAddTrip] = useState(false);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>✈️ Travel Planner</h1>
          <p>Plan, track, and manage all your trips in one place</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowAddTrip(true)}>
            <MdAdd /> New Trip
          </button>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Trip Selector */}
        <div className="col-4">
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-header">
              <div className="card-title">My Trips</div>
              <span className="badge badge-blue">{trips.length}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {trips.map(trip => (
                <div
                  key={trip.id}
                  onClick={() => setSelectedTrip(trip)}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 10,
                    border: `1px solid ${selectedTrip.id === trip.id ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                    background: selectedTrip.id === trip.id ? 'rgba(79,158,248,0.08)' : 'var(--bg-primary)',
                    cursor: 'pointer',
                    transition: 'var(--transition)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                      {trip.destination}
                    </span>
                    <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{trip.days}d</span>
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    <MdCalendarToday style={{ fontSize: '0.7rem', marginRight: 4 }} />
                    {trip.dates}
                  </div>
                  {trip.alerts?.length > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 6, fontSize: '0.7rem', color: 'var(--accent-orange)' }}>
                      <MdNotifications style={{ fontSize: '0.8rem' }} />
                      {trip.alerts.length} alert{trip.alerts.length > 1 ? 's' : ''}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Budget */}
          <div className="card">
            <div className="card-header">
              <div className="card-title">Trip Budget</div>
              <span className="badge badge-green">₹1,12,600</span>
            </div>
            {budgetItems.map(b => (
              <div key={b.label} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>{b.label}</span>
                  <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-primary)' }}>{b.amount}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${b.pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trip Detail */}
        <div className="col-8">
          {/* Hero Image */}
          <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: 20 }}>
            <div style={{ position: 'relative', height: 200 }}>
              <img
                src={selectedTrip.image}
                alt={selectedTrip.destination}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(13,17,23,0.85) 0%, transparent 60%)',
              }} />
              <div style={{ position: 'absolute', bottom: 20, left: 24 }}>
                <h2 style={{ fontSize: '1.4rem', marginBottom: 4 }}>{selectedTrip.destination}</h2>
                <div style={{ display: 'flex', gap: 12, fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)' }}>
                  <span><MdCalendarToday style={{ verticalAlign: 'middle', marginRight: 4 }} />{selectedTrip.dates}</span>
                  <span><MdFlight style={{ verticalAlign: 'middle', marginRight: 4 }} />{selectedTrip.days} Days</span>
                </div>
              </div>
              <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 8 }}>
                <span className="badge badge-blue" style={{ background: 'rgba(79,158,248,0.85)', backdropFilter: 'blur(6px)' }}>
                  Upcoming
                </span>
              </div>
            </div>
          </div>

          {/* Alerts */}
          {selectedTrip.alerts?.map((alert, i) => (
            <div key={i} className="alert-box warning" style={{ marginBottom: 12 }}>
              <span className="alert-icon warning"><MdNotifications /></span>
              <div>
                <div className="alert-title">Travel Alert</div>
                <div className="alert-desc">{alert}</div>
              </div>
            </div>
          ))}

          {/* Itinerary */}
          <div className="card">
            <div className="card-header">
              <div className="card-title"><MdMap style={{ color: 'var(--accent-blue)' }} /> Itinerary</div>
              <button className="btn btn-ghost btn-sm"><MdAdd /> Add</button>
            </div>
            <div style={{ position: 'relative', paddingLeft: 24 }}>
              {/* Timeline line */}
              <div style={{
                position: 'absolute', left: 6, top: 8, bottom: 8,
                width: 2, background: 'rgba(79,158,248,0.25)', borderRadius: 2
              }} />
              {selectedTrip.itinerary.map((item, i) => (
                <div key={i} style={{ position: 'relative', marginBottom: 18, paddingLeft: 16 }}>
                  {/* Dot */}
                  <div style={{
                    position: 'absolute', left: -19, top: 4,
                    width: 10, height: 10, borderRadius: '50%',
                    background: i === 0 ? 'var(--accent-blue)' : 'rgba(79,158,248,0.4)',
                    border: '2px solid var(--bg-card)',
                  }} />
                  <div style={{ fontSize: '0.7rem', color: 'var(--accent-blue)', fontWeight: 700, marginBottom: 2 }}>{item.day}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <MdPlace style={{ color: 'var(--text-muted)', fontSize: '0.9rem', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>{item.place}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Trip Modal */}
      {showAddTrip && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
        }}>
          <div className="card fade-in" style={{ width: 440, padding: 28 }}>
            <div className="card-header" style={{ marginBottom: 20 }}>
              <h3>Plan New Trip</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddTrip(false)}>✕</button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label className="input-label">Destination</label>
                <input className="input-field" placeholder="e.g. Paris, France" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div className="input-group">
                  <label className="input-label">Departure Date</label>
                  <input className="input-field" type="date" />
                </div>
                <div className="input-group">
                  <label className="input-label">Return Date</label>
                  <input className="input-field" type="date" />
                </div>
              </div>
              <div className="input-group">
                <label className="input-label">Budget (₹)</label>
                <input className="input-field" type="number" placeholder="0" />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Create Trip</button>
                <button className="btn btn-ghost" onClick={() => setShowAddTrip(false)}>Cancel</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
