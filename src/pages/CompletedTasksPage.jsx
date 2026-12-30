import React, { useMemo, useState } from 'react';
import { Trash2, Trophy, CheckCircle2 } from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { FilterBar } from '../components/tasks/FilterBar';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/common/EmptyState';

export function CompletedTasksPage({
  globalSearch,
  onGlobalSearchChange,
  onEditTask,
  onRequestDelete,
  onRequestClearCompleted,
}) {
  const { tasks, stats, toggleTask } = useTasks();
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');

  const completedTasks = useMemo(() => {
    const query = globalSearch.trim().toLowerCase();
    return tasks
      .filter((t) => {
        if (!t.completed) return false;
        if (query) {
          const mTitle = t.title.toLowerCase().includes(query);
          const mDesc = (t.description || '').toLowerCase().includes(query);
          if (!mTitle && !mDesc) return false;
        }
        if (category !== 'All' && t.category !== category) return false;
        if (priority !== 'All' && t.priority !== priority) return false;
        return true;
      })
      .sort((a, b) => (b.completedAt || b.updatedAt || '').localeCompare(a.completedAt || a.updatedAt || ''));
  }, [tasks, globalSearch, category, priority]);

  const topCategory = useMemo(() => {
    const sorted = [...stats.byCategory].sort((a, b) => b.completed - a.completed);
    return sorted[0]?.completed > 0 ? sorted[0].label : '—';
  }, [stats.byCategory]);

  const handleReset = () => {
    onGlobalSearchChange('');
    setCategory('All');
    setPriority('All');
  };

  return (
    <div className="page-stack animate-page">
      {/* Achievement Summary Banner */}
      <div className="card summary-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            className="stat-icon"
            style={{ background: 'var(--color-success-bg)', color: 'var(--color-success)' }}
          >
            <Trophy size={22} />
          </div>
          <div>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Completed Archive</h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
              Review finished tasks, restore any item, or clear your archive.
            </p>
          </div>
        </div>

        <div className="summary-metrics">
          <div>
            <div className="summary-metric-val" style={{ color: 'var(--color-success)' }}>
              {stats.completed}
            </div>
            <div className="summary-metric-lbl">Total Done</div>
          </div>
          <div>
            <div className="summary-metric-val" style={{ color: 'var(--brand-primary)' }}>
              {stats.completionRate}%
            </div>
            <div className="summary-metric-lbl">Completion Rate</div>
          </div>
          <div>
            <div className="summary-metric-val">{topCategory}</div>
            <div className="summary-metric-lbl">Top Category</div>
          </div>
        </div>

        {stats.completed > 0 && (
          <button type="button" className="btn btn-danger-soft btn-sm" onClick={onRequestClearCompleted}>
            <Trash2 size={15} />
            <span>Clear All Completed</span>
          </button>
        )}
      </div>

      <FilterBar
        searchQuery={globalSearch}
        onSearchChange={onGlobalSearchChange}
        category={category}
        onCategoryChange={setCategory}
        priority={priority}
        onPriorityChange={setPriority}
        onReset={handleReset}
      />

      {completedTasks.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title={stats.completed === 0 ? 'No completed tasks yet' : 'No matching completed tasks'}
          description={
            stats.completed === 0
              ? 'Check off a task from your list and it will appear here for safe keeping.'
              : 'Try adjusting your search or category filter.'
          }
          actionLabel={stats.completed > 0 ? 'Reset Filters' : undefined}
          onAction={stats.completed > 0 ? handleReset : undefined}
        />
      ) : (
        <div className="tasks-list">
          {completedTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggle={toggleTask}
              onEdit={onEditTask}
              onDelete={onRequestDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
