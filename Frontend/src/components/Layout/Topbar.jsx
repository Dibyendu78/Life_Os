import React from 'react';
import { useLocation } from 'react-router-dom';
import { MdSearch, MdNotifications, MdRefresh, MdAdd } from 'react-icons/md';

const pageMeta = {
  '/':        { title: 'Dashboard',         subtitle: 'Welcome back, Dibyendu!' },
  '/finance': { title: 'Finance',           subtitle: 'Manage your money & spending' },
  '/news':    { title: 'Knowledge & News',  subtitle: 'Stay informed & organized' },
  '/safety':  { title: 'Safety Hub',        subtitle: 'Scam detection & security alerts' },
  '/travel':  { title: 'Travel Planner',    subtitle: 'Plan & track your trips' },
  '/account': { title: 'Account Settings',  subtitle: 'Manage your profile & preferences' },
};

export default function Topbar() {
  const location = useLocation();
  const meta = pageMeta[location.pathname] || pageMeta['/'];

  return (
    <header className="topbar">
      <div className="topbar-title">
        {meta.title}
        <div className="topbar-subtitle">{meta.subtitle}</div>
      </div>

      {/* Search */}
      <div className="topbar-search">
        <MdSearch className="topbar-search-icon" />
        <input type="text" placeholder="Search anything…" />
      </div>

      {/* Actions */}
      <div className="topbar-actions">
        <button className="topbar-btn" title="Refresh">
          <MdRefresh />
        </button>
        <button className="topbar-btn" title="Notifications">
          <MdNotifications />
          <span className="topbar-notif-dot" />
        </button>
        <button className="topbar-btn btn-primary" style={{ width: 'auto', padding: '0 12px', gap: '6px' }}>
          <MdAdd /> New
        </button>
        <div className="topbar-avatar">D</div>
      </div>
    </header>
  );
}
