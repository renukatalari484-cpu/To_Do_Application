import React from 'react';
import {
  CheckSquare,
  LayoutDashboard,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Settings,
  Plus,
  X,
  Check,
} from 'lucide-react';
import { NAV_ITEMS } from '../../utils/constants';
import { useTasks } from '../../context/TaskContext';

const ICON_MAP = {
  LayoutDashboard,
  CheckSquare,
  CalendarDays,
  CalendarRange,
  CheckCircle2,
  Settings,
};

export function Sidebar({ activePage, onNavigate, isOpen, onClose, onOpenNewTask }) {
  const { stats } = useTasks();

  const getBadge = (id) => {
    switch (id) {
      case 'tasks':
        return { value: stats.pending, alert: false };
      case 'today':
        return { value: stats.todayPending, alert: stats.overdue > 0 };
      case 'upcoming':
        return { value: stats.upcoming, alert: false };
      case 'completed':
        return { value: stats.completed, alert: false };
      default:
        return null;
    }
  };

  const handleNavClick = (id) => {
    onNavigate(id);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <Check size={22} strokeWidth={3} />
          </div>
          <div className="brand-text">
            <span className="brand-name">TaskMaster</span>
            <span className="brand-tagline">Smart Task Manager</span>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn-sm sidebar-close-btn"
            aria-label="Close navigation menu"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <button
          type="button"
          className="btn btn-primary sidebar-cta"
          onClick={() => {
            onOpenNewTask();
            onClose();
          }}
        >
          <Plus size={18} />
          <span>New Task</span>
        </button>

        <div className="sidebar-section-label">Workspace</div>
        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            const badge = getBadge(item.id);
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="nav-item-left">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </span>
                {badge && badge.value > 0 && (
                  <span
                    className={`nav-badge ${!isActive && badge.alert ? 'nav-badge-alert' : ''}`}
                  >
                    {badge.value}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-progress">
            <div className="sidebar-progress-top">
              <span>Overall Progress</span>
              <span className="sidebar-progress-pct">{stats.completionRate}%</span>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={stats.completionRate} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${stats.completionRate}%` }} />
            </div>
            <div className="sidebar-progress-sub">
              {stats.completed} of {stats.total} tasks completed
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
