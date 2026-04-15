import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout() {
  return (
    <div className="app-layout">
      <Sidebar />
      <div className="page-content">
        <Topbar />
        <div className="page-inner fade-in">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
