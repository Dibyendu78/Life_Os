import React from 'react';
import { Link } from 'react-router-dom';
import {
  MdAccountBalanceWallet, MdArticle, MdShield,
  MdFlight, MdManageAccounts, MdTrendingUp,
  MdWarning, MdFlightTakeoff, MdSecurity
} from 'react-icons/md';
import {
  AreaChart, Area, ResponsiveContainer, Tooltip
} from 'recharts';

const sparkData = [
  { v: 30 }, { v: 45 }, { v: 38 }, { v: 55 }, { v: 48 },
  { v: 62 }, { v: 58 }, { v: 70 }, { v: 65 }, { v: 80 },
];

const modules = [
  {
    to: '/finance',
    icon: <MdAccountBalanceWallet />,
    label: 'Finance',
    value: '$3,450',
    desc: 'Total Balance',
    color: 'var(--accent-blue)',
    gradient: 'var(--gradient-blue)',
    change: '+$156 this month',
    changeType: 'up',
  },
  {
    to: '/news',
    icon: <MdArticle />,
    label: 'Knowledge Hub',
    value: '24',
    desc: 'Saved Articles',
    color: 'var(--accent-purple)',
    gradient: 'var(--gradient-purple)',
    change: '5 new today',
    changeType: 'up',
  },
  {
    to: '/safety',
    icon: <MdShield />,
    label: 'Safety',
    value: '2',
    desc: 'Active Alerts',
    color: 'var(--accent-red)',
    gradient: 'var(--gradient-red)',
    change: 'Potential risk found',
    changeType: 'down',
  },
  {
    to: '/travel',
    icon: <MdFlight />,
    label: 'Travel Planner',
    value: 'Tokyo',
    desc: 'Upcoming Trip',
    color: 'var(--accent-green)',
    gradient: 'var(--gradient-green)',
    change: 'May 1 — 8 Days',
    changeType: 'up',
  },
];

const recentActivity = [
  { icon: <MdTrendingUp />, text: 'Monthly budget updated', time: '2m ago', color: 'var(--accent-blue)' },
  { icon: <MdWarning />,     text: 'Suspicious link detected', time: '15m ago', color: 'var(--accent-red)' },
  { icon: <MdFlightTakeoff />, text: 'Tokyo itinerary saved', time: '1h ago', color: 'var(--accent-green)' },
  { icon: <MdSecurity />,    text: 'Scam scan completed', time: '3h ago', color: 'var(--accent-orange)' },
];

export default function Dashboard() {
  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>👋 Good Morning, Dibyendu!</h1>
          <p>Here's what's happening across your life modules today.</p>
        </div>
        <div className="page-header-actions">
          <Link to="/finance" className="btn btn-primary">
            <MdAccountBalanceWallet /> Quick Add
          </Link>
        </div>
      </div>

      {/* Module Cards Grid */}
      <div className="dashboard-grid" style={{ marginBottom: 24 }}>
        {modules.map((mod) => (
          <div className="col-3" key={mod.to}>
            <Link to={mod.to} style={{ textDecoration: 'none', display: 'block' }}>
              <div className="card" style={{ cursor: 'pointer', overflow: 'hidden' }}>
                <div
                  className="glow-orb"
                  style={{ width: 120, height: 120, background: mod.color, top: -30, right: -30, opacity: 0.15 }}
                />
                <div className="card-header">
                  <div
                    className="card-title-icon"
                    style={{ background: `${mod.color}22`, color: mod.color, width: 36, height: 36, borderRadius: 10 }}
                  >
                    {mod.icon}
                  </div>
                  <span className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{mod.label}</span>
                </div>
                <div className="stat-value" style={{ color: mod.color }}>{mod.value}</div>
                <div className="stat-label">{mod.desc}</div>
                <div className={`stat-change ${mod.changeType}`} style={{ marginTop: 8 }}>
                  {mod.changeType === 'up' ? '↑' : '↓'} {mod.change}
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      {/* Charts + Activity */}
      <div className="dashboard-grid">
        {/* Sparkline Overview */}
        <div className="col-8">
          <div className="card">
            <div className="card-header">
              <div className="card-title">
                <div className="card-title-icon" style={{ background: 'rgba(79,158,248,0.15)', color: 'var(--accent-blue)' }}>
                  <MdTrendingUp />
                </div>
                Activity Overview
              </div>
              <span className="badge badge-blue">This Week</span>
            </div>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={sparkData}>
                <defs>
                  <linearGradient id="overviewGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f9ef8" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#4f9ef8" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8 }}
                  labelStyle={{ display: 'none' }}
                />
                <Area type="monotone" dataKey="v" stroke="#4f9ef8" strokeWidth={2} fill="url(#overviewGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="col-4">
          <div className="card" style={{ height: '100%' }}>
            <div className="card-header">
              <div className="card-title">Recent Activity</div>
            </div>
            {recentActivity.map((item, i) => (
              <div className="list-item" key={i}>
                <div style={{
                  width: 32, height: 32, borderRadius: 8, display: 'flex',
                  alignItems: 'center', justifyContent: 'center',
                  background: `${item.color}22`, color: item.color, fontSize: '0.9rem', flexShrink: 0
                }}>
                  {item.icon}
                </div>
                <span className="list-item-label">{item.text}</span>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', flexShrink: 0 }}>{item.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Links */}
        <div className="col-12">
          <div className="card">
            <div className="card-header">
              <div className="card-title">Quick Navigation</div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {[
                { to: '/finance', label: '💰 Finance Overview', color: 'var(--accent-blue)' },
                { to: '/news',    label: '📰 Read Latest News', color: 'var(--accent-purple)' },
                { to: '/safety',  label: '🔒 Security Scan',   color: 'var(--accent-red)' },
                { to: '/travel',  label: '✈️ Trip Planner',    color: 'var(--accent-green)' },
                { to: '/account', label: '👤 My Account',      color: 'var(--accent-orange)' },
              ].map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="btn btn-ghost"
                  style={{ borderColor: `${link.color}44`, color: link.color }}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
