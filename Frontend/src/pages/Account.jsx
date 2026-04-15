import React, { useState } from 'react';
import { MdEdit, MdSave, MdLock, MdNotifications, MdPalette, MdSecurity, MdLogout, MdCamera } from 'react-icons/md';

const tabs = [
  { id: 'profile',   label: '👤 Profile' },
  { id: 'security',  label: '🔒 Security' },
  { id: 'notifs',    label: '🔔 Notifications' },
  { id: 'appearance', label: '🎨 Appearance' },
];

const activityLog = [
  { action: 'Logged in from Chrome — Kolkata, India', time: 'Mar 28, 09:27 AM' },
  { action: 'Password changed successfully',          time: 'Mar 22, 02:15 PM' },
  { action: 'Added new transaction: Salary',          time: 'Mar 25, 12:00 PM' },
  { action: 'Tokyo trip itinerary updated',           time: 'Mar 20, 06:45 PM' },
];

export default function Account() {
  const [activeTab, setActiveTab] = useState('profile');
  const [editMode, setEditMode] = useState(false);
  const [profile, setProfile] = useState({
    name: 'Dibyendu',
    email: 'dibyendu78@gmail.com',
    phone: '+91 98765 43210',
    location: 'Kolkata, India',
    bio: 'Full-stack developer and AI enthusiast exploring life with technology.',
  });
  const [draft, setDraft] = useState({ ...profile });
  const [notifs, setNotifs] = useState({ email: true, scam: true, finance: true, travel: false });
  const [twoFA, setTwoFA] = useState(false);

  const handleSave = () => { setProfile(draft); setEditMode(false); };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>👤 Account Settings</h1>
          <p>Manage your profile, security, and preferences</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 28, background: 'var(--bg-card)', padding: 4, borderRadius: 10, width: 'fit-content', border: '1px solid var(--border-color)' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="btn"
            style={{
              padding: '7px 18px',
              borderRadius: 8,
              background: activeTab === tab.id ? 'var(--gradient-blue)' : 'transparent',
              color: activeTab === tab.id ? '#fff' : 'var(--text-muted)',
              fontWeight: activeTab === tab.id ? 600 : 400,
              fontSize: '0.8rem',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <div className="dashboard-grid">
          <div className="col-4">
            {/* Avatar Card */}
            <div className="card" style={{ textAlign: 'center', padding: 32 }}>
              <div style={{ position: 'relative', width: 96, height: 96, margin: '0 auto 16px' }}>
                <div style={{
                  width: 96, height: 96, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #4f9ef8, #9b72f5)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '2.2rem', fontWeight: 800, color: '#fff',
                  border: '3px solid var(--accent-blue)', boxShadow: 'var(--shadow-glow-blue)',
                }}>
                  D
                </div>
                <button style={{
                  position: 'absolute', bottom: 0, right: 0,
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'var(--gradient-blue)', border: 'none',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', color: '#fff', fontSize: '0.8rem',
                }}>
                  <MdCamera />
                </button>
              </div>
              <h2 style={{ marginBottom: 4 }}>{profile.name}</h2>
              <p style={{ fontSize: '0.8rem', marginBottom: 8 }}>{profile.email}</p>
              <span className="badge badge-blue">Pro Member</span>
              <div className="divider" />
              <div style={{ display: 'flex', justifyContent: 'space-around', fontSize: '0.75rem' }}>
                {[['Trips', '3'], ['Articles', '24'], ['Scans', '47']].map(([l, v]) => (
                  <div key={l} style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>{v}</div>
                    <div style={{ color: 'var(--text-muted)' }}>{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Activity Log */}
            <div className="card" style={{ marginTop: 20 }}>
              <div className="card-header"><div className="card-title">Recent Activity</div></div>
              {activityLog.map((a, i) => (
                <div className="list-item" key={i}>
                  <div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-primary)' }}>{a.action}</div>
                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2 }}>{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-8">
            <div className="card">
              <div className="card-header">
                <div className="card-title"><MdEdit style={{ color: 'var(--accent-blue)' }} /> Profile Information</div>
                {!editMode ? (
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditMode(true)}>
                    <MdEdit /> Edit
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn btn-primary btn-sm" onClick={handleSave}><MdSave /> Save</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setDraft({ ...profile }); setEditMode(false); }}>Cancel</button>
                  </div>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  { key: 'name',     label: 'Full Name',      placeholder: 'Your name' },
                  { key: 'email',    label: 'Email Address',  placeholder: 'your@email.com' },
                  { key: 'phone',    label: 'Phone',          placeholder: '+91 XXXXX XXXXX' },
                  { key: 'location', label: 'Location',       placeholder: 'City, Country' },
                ].map(field => (
                  <div className="input-group" key={field.key}>
                    <label className="input-label">{field.label}</label>
                    {editMode ? (
                      <input
                        className="input-field"
                        value={draft[field.key]}
                        placeholder={field.placeholder}
                        onChange={e => setDraft(d => ({ ...d, [field.key]: e.target.value }))}
                      />
                    ) : (
                      <div style={{
                        padding: '10px 14px', background: 'var(--bg-primary)', borderRadius: 8,
                        border: '1px solid var(--border-color)', fontSize: '0.875rem', color: 'var(--text-primary)'
                      }}>
                        {profile[field.key]}
                      </div>
                    )}
                  </div>
                ))}

                <div className="input-group" style={{ gridColumn: 'span 2' }}>
                  <label className="input-label">Bio</label>
                  {editMode ? (
                    <textarea
                      className="input-field"
                      value={draft.bio}
                      onChange={e => setDraft(d => ({ ...d, bio: e.target.value }))}
                      style={{ minHeight: 80, resize: 'vertical' }}
                    />
                  ) : (
                    <div style={{
                      padding: '10px 14px', background: 'var(--bg-primary)', borderRadius: 8,
                      border: '1px solid var(--border-color)', fontSize: '0.875rem', color: 'var(--text-primary)',
                      lineHeight: 1.6
                    }}>
                      {profile.bio}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <div className="dashboard-grid">
          <div className="col-6">
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header">
                <div className="card-title"><MdLock style={{ color: 'var(--accent-orange)' }} /> Change Password</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {['Current Password', 'New Password', 'Confirm New Password'].map(label => (
                  <div className="input-group" key={label}>
                    <label className="input-label">{label}</label>
                    <input className="input-field" type="password" placeholder="••••••••" />
                  </div>
                ))}
                <button className="btn btn-primary" style={{ marginTop: 4 }}>Update Password</button>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title"><MdSecurity style={{ color: 'var(--accent-blue)' }} /> Two-Factor Authentication</div>
                <button
                  className={`btn btn-sm ${twoFA ? 'btn-danger' : 'btn-primary'}`}
                  onClick={() => setTwoFA(t => !t)}
                >
                  {twoFA ? 'Disable' : 'Enable'}
                </button>
              </div>
              <p style={{ fontSize: '0.8rem' }}>
                {twoFA
                  ? '✅ 2FA is enabled. Your account has an extra layer of protection.'
                  : 'Add an extra layer of security by enabling two-factor authentication.'}
              </p>
            </div>
          </div>
          <div className="col-6">
            <div className="card">
              <div className="card-header">
                <div className="card-title">Danger Zone</div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="alert-box warning">
                  <span className="alert-icon warning"><MdLogout /></span>
                  <div>
                    <div className="alert-title">Sign Out All Devices</div>
                    <div className="alert-desc">This will log you out from all active sessions.</div>
                    <button className="btn btn-ghost btn-sm" style={{ marginTop: 8 }}>Sign Out All</button>
                  </div>
                </div>
                <div className="alert-box danger">
                  <span className="alert-icon danger"><MdSecurity /></span>
                  <div>
                    <div className="alert-title">Delete Account</div>
                    <div className="alert-desc">This action is permanent and cannot be undone.</div>
                    <button className="btn btn-danger btn-sm" style={{ marginTop: 8 }}>Delete Account</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifs' && (
        <div className="col-6" style={{ maxWidth: 560 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title"><MdNotifications style={{ color: 'var(--accent-blue)' }} /> Notification Preferences</div>
            </div>
            {[
              { key: 'email',   label: 'Email Notifications',  desc: 'Receive updates via email' },
              { key: 'scam',    label: 'Scam Alerts',          desc: 'Instant alerts for detected threats' },
              { key: 'finance', label: 'Finance Summaries',    desc: 'Weekly spending & balance reports' },
              { key: 'travel',  label: 'Travel Reminders',     desc: 'Upcoming trip alerts & tips' },
            ].map(n => (
              <div className="list-item" key={n.key} style={{ alignItems: 'flex-start', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{n.label}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 2 }}>{n.desc}</div>
                </div>
                <div
                  onClick={() => setNotifs(s => ({ ...s, [n.key]: !s[n.key] }))}
                  style={{
                    width: 44, height: 24, borderRadius: 12,
                    background: notifs[n.key] ? 'var(--accent-blue)' : 'rgba(255,255,255,0.1)',
                    position: 'relative', cursor: 'pointer', transition: 'var(--transition)', flexShrink: 0,
                  }}
                >
                  <div style={{
                    position: 'absolute', top: 3,
                    left: notifs[n.key] ? 22 : 3,
                    width: 18, height: 18, borderRadius: '50%',
                    background: '#fff', transition: 'var(--transition)',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Appearance Tab */}
      {activeTab === 'appearance' && (
        <div className="col-6" style={{ maxWidth: 560 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title"><MdPalette style={{ color: 'var(--accent-purple)' }} /> Appearance</div>
            </div>
            <p style={{ fontSize: '0.8rem', marginBottom: 16 }}>Choose your preferred accent color and theme.</p>
            <div className="input-group" style={{ marginBottom: 20 }}>
              <label className="input-label">Accent Color</label>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 6 }}>
                {['#4f9ef8', '#9b72f5', '#48bb78', '#fc5c65', '#f6ad55', '#38bdf8'].map(color => (
                  <div
                    key={color}
                    style={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: color, cursor: 'pointer',
                      border: color === '#4f9ef8' ? '3px solid #fff' : '3px solid transparent',
                      transition: 'var(--transition)',
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="input-group">
              <label className="input-label">Language</label>
              <select className="input-field" style={{ cursor: 'pointer' }}>
                <option>English (US)</option>
                <option>Hindi</option>
                <option>Bengali</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
