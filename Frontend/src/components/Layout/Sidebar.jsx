import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  MdDashboard, MdAccountBalanceWallet, MdArticle,
  MdShield, MdFlight, MdManageAccounts, MdCloud,
  MdLogout, MdSettings
} from 'react-icons/md';

const navItems = [
  { to: '/',        icon: <MdDashboard />,           label: 'Dashboard' },
  { to: '/finance', icon: <MdAccountBalanceWallet />, label: 'Finance' },
  { to: '/news',    icon: <MdArticle />,              label: 'Knowledge & News' },
  { to: '/safety',  icon: <MdShield />,               label: 'Safety', badge: 2 },
  { to: '/travel',  icon: <MdFlight />,               label: 'Travel Planner' },
  { to: '/account', icon: <MdManageAccounts />,       label: 'Account' },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <NavLink to="/" className="sidebar-logo">
        <div className="sidebar-logo-icon"><MdCloud /></div>
        <div className="sidebar-logo-text">AI <span>LifeOS</span></div>
      </NavLink>

      {/* Navigation */}
      <div style={{ padding: '12px 0 0' }}>
        <span className="sidebar-section-label">Main Menu</span>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            >
              <span className="nav-link-icon">{item.icon}</span>
              {item.label}
              {item.badge && <span className="nav-badge">{item.badge}</span>}
            </NavLink>
          ))}
        </nav>
      </div>

      <div style={{ flex: 1 }} />

      {/* Footer Settings */}
      <div>
        <span className="sidebar-section-label">Preferences</span>
        <nav className="sidebar-nav">
          <NavLink to="/account" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <span className="nav-link-icon"><MdSettings /></span>
            Settings
          </NavLink>
        </nav>
      </div>

      {/* User */}
      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-user-avatar">D</div>
          <div className="sidebar-user-info">
            <div className="sidebar-user-name">Dibyendu</div>
            <div className="sidebar-user-role">Pro Member</div>
          </div>
          <MdLogout style={{ color: 'var(--text-muted)', fontSize: '1rem', cursor: 'pointer' }} />
        </div>
      </div>
    </aside>
  );
}
