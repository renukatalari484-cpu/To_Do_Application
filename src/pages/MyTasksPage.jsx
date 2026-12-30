import React, { useEffect, useMemo, useState } from 'react';
import { Trash2, Plus, ClipboardList } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useSettings } from '../context/SettingsContext';
import { getPriorityMeta } from '../utils/constants';
import { compareByDueDate, isTaskOverdue } from '../utils/dateUtils';
import { FilterBar } from '../components/tasks/FilterBar';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/common/EmptyState';

export function MyTasksPage({
  globalSearch,
  onGlobalSearchChange,
  initialFilter,
  onClearInitialFilter,
  onOpenNewTask,
  onEditTask,
  onRequestDelete,
  onRequestClearCompleted,
}) {
  const { tasks, stats, toggleTask, rescheduleToToday } = useTasks();
  const { settings } = useSettings();

  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');
  const [status, setStatus] = useState('All');
  const [sortBy, setSortBy] = useState('dueDate-asc');
  const [viewMode, setViewMode] = useState(settings.defaultView || 'list');

  useEffect(() => {
    setViewMode(settings.defaultView || 'list');
  }, [settings.defaultView]);

  useEffect(() => {
    if (initialFilter) {
      if (initialFilter.category) setCategory(initialFilter.category);
      if (initialFilter.priority) setPriority(initialFilter.priority);
      if (initialFilter.status) setStatus(initialFilter.status);
      onClearInitialFilter();
    }
  }, [initialFilter, onClearInitialFilter]);

  const filteredTasks = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();

    return tasks
      .filter((task) => {
        if (query) {
          const matchesTitle = task.title.toLowerCase().includes(query);
          const matchesDesc = (task.description || '').toLowerCase().includes(query);
          if (!matchesTitle && !matchesDesc) return false;
        }
        if (category !== 'All' && task.category !== category) return false;
        if (priority !== 'All' && task.priority !== priority) return false;
        if (status === 'pending' && task.completed) return false;
        if (status === 'completed' && !task.completed) return false;
        if (status === 'overdue' && !isTaskOverdue(task)) return false;
        return true;
      })
      .sort((a, b) => {
        // Keep completed tasks after active ones when viewing all
        if (status === 'All' && a.completed !== b.completed) {
          return a.completed ? 1 : -1;
        }
        switch (sortBy) {
          case 'dueDate-desc':
            return compareByDueDate(a, b, 'desc');
          case 'priority-desc': {
            const diff = getPriorityMeta(b.priority).weight - getPriorityMeta(a.priority).weight;
            return diff !== 0 ? diff : compareByDueDate(a, b, 'asc');
          }
          case 'title-asc':
            return a.title.localeCompare(b.title);
          case 'created-desc':
            return (b.createdAt || '').localeCompare(a.createdAt || '');
          case 'dueDate-asc':
          default:
            return compareByDueDate(a, b, 'asc');
        }
      });
  }, [tasks, globalSearch, category, priority, status, sortBy]);

  const handleResetFilters = () => {
    onGlobalSearchChange('');
    setCategory('All');
    setPriority('All');
    setStatus('All');
  };

  return (
    <div className="page-stack animate-page">
      <div className="section-bar">
        <div className="section-heading">
          <span>All Tasks</span>
          <span className="count-pill">{filteredTasks.length} shown</span>
        </div>

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {stats.completed > 0 && (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={onRequestClearCompleted}
            >
              <Trash2 size={15} />
              <span>Clear Completed ({stats.completed})</span>
            </button>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={() => onOpenNewTask()}>
            <Plus size={15} />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      <FilterBar
        searchQuery={globalSearch}
        onSearchChange={onGlobalSearchChange}
        category={category}
        onCategoryChange={setCategory}
        priority={priority}
        onPriorityChange={setPriority}
        status={status}
        onStatusChange={setStatus}
        showStatus
        sortBy={sortBy}
        onSortChange={setSortBy}
        showSort
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        onReset={handleResetFilters}
      />

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title={tasks.length === 0 ? 'No tasks yet' : 'No matching tasks found'}
          description={
            tasks.length === 0
              ? 'Create your first task with a due date, category, and priority level.'
              : 'Try adjusting your search query or clearing the active filters.'
          }
          actionLabel={tasks.length === 0 ? 'Create First Task' : 'Reset Filters'}
          onAction={tasks.length === 0 ? () => onOpenNewTask() : handleResetFilters}
        />
      ) : (
        <div className={viewMode === 'grid' ? 'tasks-grid' : 'tasks-list'}>
          {filteredTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              variant={viewMode}
              onToggle={toggleTask}
              onEdit={onEditTask}
              onDelete={onRequestDelete}
              onRescheduleToday={rescheduleToToday}
            />
          ))}
        </div>
      )}
    </div>
  );
}
