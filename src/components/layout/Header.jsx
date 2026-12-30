import React from 'react';
import { Menu, Search, Sun, Moon, Plus } from 'lucide-react';
import { useSettings } from '../../context/SettingsContext';
import { formatFullDate } from '../../utils/dateUtils';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  tasks: 'My Tasks',
  today: "Today's Tasks",
  upcoming: 'Upcoming Tasks',
  completed: 'Completed Tasks',
  settings: 'Settings',
};

export function Header({
  activePage,
  globalSearch,
  onGlobalSearchChange,
  onOpenMenu,
  onOpenNewTask,
}) {
  const { settings, toggleTheme } = useSettings();
  const todayLabel = formatFullDate(new Date());

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn mobile-menu-btn"
          aria-label="Open navigation menu"
          onClick={onOpenMenu}
        >
          <Menu size={20} />
        </button>
        <div className="header-title-wrap">
          <h1 className="header-title">{PAGE_TITLES[activePage] || 'TaskMaster'}</h1>
          <p className="header-subtitle">{todayLabel}</p>
        </div>
      </div>

      <div className="header-actions">
        <div className="header-search">
          <Search size={15} className="header-search-icon" />
          <input
            type="search"
            placeholder="Quick search tasks..."
            value={globalSearch}
            onChange={(e) => onGlobalSearchChange(e.target.value)}
            aria-label="Quick search tasks"
          />
        </div>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={settings.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {settings.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button
          type="button"
          className="btn btn-primary header-add-btn"
          onClick={onOpenNewTask}
          aria-label="Add new task"
        >
          <Plus size={17} />
          <span className="header-add-text">Add Task</span>
        </button>
      </div>
    </header>
  );
}
