import React, { useState } from 'react';
import { MdWarning, MdShield, MdSecurity, MdLink, MdSearch, MdCheckCircle, MdErrorOutline } from 'react-icons/md';

const recentAlerts = [
  {
    id: 1,
    type: 'danger',
    title: 'Suspicious Link Detected',
    url: 'http://fake-bank-login.xyz/auth',
    detail: 'This URL is flagged as a phishing site targeting bank customers.',
    time: '15m ago',
  },
  {
    id: 2,
    type: 'warning',
    title: 'Potential Risk Found',
    url: 'http://unsecured-payment.net',
    detail: 'This site uses HTTP instead of HTTPS — your data is not encrypted.',
    time: '2h ago',
  },
  {
    id: 3,
    type: 'danger',
    title: 'Known Scam Domain',
    url: 'http://prize-winner-claim.com',
    detail: 'This domain is associated with lottery and prize scam operations.',
    time: '1d ago',
  },
];

const safetyTips = [
  'Never click links from unknown senders.',
  'Always verify HTTPS before entering sensitive info.',
  'Enable two-factor authentication on all accounts.',
  'Use unique passwords for each service.',
  'Check bank statements regularly for unauthorized charges.',
];

export default function Safety() {
  const [scanInput, setScanInput] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [dismissed, setDismissed] = useState(new Set());

  const handleScan = () => {
    if (!scanInput.trim()) return;
    setScanning(true);
    setScanResult(null);
    setTimeout(() => {
      const isSafe = Math.random() > 0.45;
      setScanResult({
        safe: isSafe,
        url: scanInput,
        message: isSafe
          ? 'No threats detected. This URL appears safe to visit.'
          : 'Potential phishing attempt detected! Do not visit this URL.',
      });
      setScanning(false);
    }, 1800);
  };

  const visible = recentAlerts.filter(a => !dismissed.has(a.id));

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>🔒 Safety Hub</h1>
          <p>Scam detection, link scanning, and security alerts</p>
        </div>
        <div className="page-header-actions">
          <span className="badge badge-red" style={{ padding: '8px 14px', fontSize: '0.8rem' }}>
            {visible.length} Active Alert{visible.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Scanner */}
        <div className="col-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-title-icon" style={{ background: 'rgba(79,158,248,0.15)', color: 'var(--accent-blue)' }}>
                  <MdSearch />
                </div>
                URL / Link Scanner
              </div>
            </div>
            <p style={{ fontSize: '0.8rem', marginBottom: 16 }}>
              Paste any suspicious link or URL below to scan it for threats.
            </p>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
              <div className="input-wrapper" style={{ flex: 1 }}>
                <MdLink className="input-icon" />
                <input
                  className="input-field"
                  placeholder="https://example.com/suspicious-link"
                  value={scanInput}
                  onChange={e => setScanInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleScan()}
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={handleScan}
                disabled={scanning}
                style={{ flex: '0 0 auto' }}
              >
                {scanning ? 'Scanning…' : 'Scan'}
              </button>
            </div>

            {scanning && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', color: 'var(--accent-blue)', fontSize: '0.8rem' }}>
                <div style={{ width: 16, height: 16, border: '2px solid var(--accent-blue)', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Scanning URL for threats…
              </div>
            )}

            {scanResult && (
              <div className={`alert-box ${scanResult.safe ? 'success' : 'danger'}`} style={{ marginTop: 4 }}>
                <span className={`alert-icon ${scanResult.safe ? 'success' : 'danger'}`}>
                  {scanResult.safe ? <MdCheckCircle /> : <MdWarning />}
                </span>
                <div>
                  <div className="alert-title">{scanResult.safe ? '✅ URL is Safe' : '⚠️ Threat Detected'}</div>
                  <div className="alert-desc" style={{ wordBreak: 'break-all', marginBottom: 4 }}>{scanResult.url}</div>
                  <div className="alert-desc">{scanResult.message}</div>
                </div>
              </div>
            )}
          </div>

          {/* Safety Tips */}
          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <div className="card-title">
                <div className="card-title-icon" style={{ background: 'rgba(72,187,120,0.15)', color: 'var(--accent-green)' }}>
                  <MdShield />
                </div>
                Safety Tips
              </div>
            </div>
            {safetyTips.map((tip, i) => (
              <div className="list-item" key={i}>
                <MdCheckCircle style={{ color: 'var(--accent-green)', fontSize: '1rem', flexShrink: 0 }} />
                <span className="list-item-label" style={{ color: 'var(--text-primary)' }}>{tip}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Alerts */}
        <div className="col-6">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-title-icon" style={{ background: 'rgba(252,92,101,0.15)', color: 'var(--accent-red)', animation: visible.length > 0 ? 'pulse-ring 2s infinite' : 'none' }}>
                  <MdWarning />
                </div>
                Scam Alerts
              </div>
              <span className="badge badge-red">{visible.length} Active</span>
            </div>

            {visible.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 16px' }}>
                <MdSecurity style={{ fontSize: '2.5rem', color: 'var(--accent-green)', marginBottom: 10 }} />
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>All Clear!</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 4 }}>No active scam alerts at this time.</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {visible.map(alert => (
                  <div key={alert.id} className={`alert-box ${alert.type}`}>
                    <span className={`alert-icon ${alert.type}`}>
                      {alert.type === 'danger' ? <MdErrorOutline /> : <MdWarning />}
                    </span>
                    <div style={{ flex: 1 }}>
                      <div className="alert-title">{alert.title}</div>
                      <div className="alert-desc" style={{ wordBreak: 'break-all', marginBottom: 4 }}>{alert.url}</div>
                      <div className="alert-desc">{alert.detail}</div>
                      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setDismissed(d => new Set([...d, alert.id]))}>
                          Dismiss
                        </button>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: 'center' }}>{alert.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="card" style={{ marginTop: 20 }}>
            <div className="card-header">
              <div className="card-title">Protection Stats</div>
              <span className="badge badge-green">This Month</span>
            </div>
            {[
              { label: 'URLs Scanned',      value: '47',  color: 'var(--accent-blue)' },
              { label: 'Threats Blocked',   value: '12',  color: 'var(--accent-red)' },
              { label: 'Safe URLs Found',   value: '35',  color: 'var(--accent-green)' },
              { label: 'Scam Alerts Sent',  value: '3',   color: 'var(--accent-orange)' },
            ].map(s => (
              <div className="list-item" key={s.label}>
                <span className="list-item-label">{s.label}</span>
                <span style={{ fontWeight: 700, color: s.color, fontSize: '0.9rem' }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
