import React from 'react';
import { Search, RotateCcw, List, LayoutGrid } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../../utils/constants';

export function FilterBar({
  searchQuery,
  onSearchChange,
  category,
  onCategoryChange,
  priority,
  onPriorityChange,
  status,
  onStatusChange,
  showStatus = false,
  sortBy,
  onSortChange,
  showSort = false,
  viewMode,
  onViewModeChange,
  onReset,
}) {
  const hasFilters =
    Boolean(searchQuery.trim()) ||
    category !== 'All' ||
    priority !== 'All' ||
    (showStatus && status !== 'All');

  return (
    <div className="card toolbar-card">
      <div className="toolbar-search">
        <Search size={16} className="toolbar-search-icon" />
        <input
          type="search"
          className="input"
          placeholder="Search tasks by title or notes..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          aria-label="Search tasks"
        />
      </div>

      <select
        className="select toolbar-select"
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        aria-label="Filter by category"
      >
        <option value="All">All Categories</option>
        {CATEGORIES.map((cat) => (
          <option key={cat.id} value={cat.id}>
            {cat.label}
          </option>
        ))}
      </select>

      <select
        className="select toolbar-select"
        value={priority}
        onChange={(e) => onPriorityChange(e.target.value)}
        aria-label="Filter by priority"
      >
        <option value="All">All Priorities</option>
        {PRIORITIES.map((p) => (
          <option key={p.id} value={p.id}>
            {p.label} Priority
          </option>
        ))}
      </select>

      {showStatus && (
        <select
          className="select toolbar-select"
          value={status}
          onChange={(e) => onStatusChange(e.target.value)}
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="completed">Completed</option>
          <option value="overdue">Overdue</option>
        </select>
      )}

      {showSort && (
        <select
          className="select toolbar-select"
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort tasks"
        >
          <option value="dueDate-asc">Due Date: Soonest</option>
          <option value="dueDate-desc">Due Date: Latest</option>
          <option value="priority-desc">Priority: High to Low</option>
          <option value="title-asc">Title: A to Z</option>
          <option value="created-desc">Newest Added</option>
        </select>
      )}

      {viewMode && onViewModeChange && (
        <div className="view-toggle" role="group" aria-label="Toggle layout view">
          <button
            type="button"
            className={viewMode === 'list' ? 'active' : ''}
            onClick={() => onViewModeChange('list')}
            title="List View"
            aria-label="List view"
          >
            <List size={15} />
          </button>
          <button
            type="button"
            className={viewMode === 'grid' ? 'active' : ''}
            onClick={() => onViewModeChange('grid')}
            title="Grid View"
            aria-label="Grid view"
          >
            <LayoutGrid size={15} />
          </button>
        </div>
      )}

      {hasFilters && onReset && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={onReset}>
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
      )}
    </div>
  );
}
