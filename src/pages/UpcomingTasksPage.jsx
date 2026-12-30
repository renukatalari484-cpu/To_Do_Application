import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  CalendarRange,
  List,
  Plus,
  Calendar,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { CATEGORIES, PRIORITIES, getCategoryMeta, getPriorityMeta } from '../utils/constants';
import {
  addDays,
  compareByDueDate,
  formatShortDate,
  getTodayStr,
  getWeekDates,
} from '../utils/dateUtils';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/common/EmptyState';

export function UpcomingTasksPage({
  globalSearch,
  onOpenNewTask,
  onEditTask,
  onRequestDelete,
}) {
  const { tasks, toggleTask } = useTasks();
  const todayStr = getTodayStr();

  const [viewType, setViewType] = useState('weekly'); // 'weekly' | 'agenda'
  const [weekOffset, setWeekOffset] = useState(0);
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');

  const query = globalSearch.trim().toLowerCase();

  const filterTask = (task) => {
    if (query) {
      const mTitle = task.title.toLowerCase().includes(query);
      const mDesc = (task.description || '').toLowerCase().includes(query);
      if (!mTitle && !mDesc) return false;
    }
    if (category !== 'All' && task.category !== category) return false;
    if (priority !== 'All' && task.priority !== priority) return false;
    return true;
  };

  const weekDays = useMemo(() => {
    return getWeekDates(addDays(todayStr, weekOffset * 7));
  }, [todayStr, weekOffset]);

  const weekRangeLabel = `${formatShortDate(weekDays[0].dateStr)} – ${formatShortDate(
    weekDays[6].dateStr
  )}`;

  // Agenda groups strictly for upcoming pending tasks (> today)
  const agendaGroups = useMemo(() => {
    const tomorrow = addDays(todayStr, 1);
    const endOfThisWeek = addDays(todayStr, 7);
    const endOfNextWeek = addDays(todayStr, 14);

    const upcoming = tasks
      .filter((t) => !t.completed && t.dueDate && t.dueDate > todayStr && filterTask(t))
      .sort((a, b) => compareByDueDate(a, b, 'asc'));

    return [
      {
        key: 'tomorrow',
        title: 'Tomorrow',
        items: upcoming.filter((t) => t.dueDate === tomorrow),
      },
      {
        key: 'this-week',
        title: 'Next 7 Days',
        items: upcoming.filter((t) => t.dueDate > tomorrow && t.dueDate <= endOfThisWeek),
      },
      {
        key: 'next-week',
        title: 'Following Week',
        items: upcoming.filter((t) => t.dueDate > endOfThisWeek && t.dueDate <= endOfNextWeek),
      },
      {
        key: 'later',
        title: 'Later',
        items: upcoming.filter((t) => t.dueDate > endOfNextWeek),
      },
    ].filter((g) => g.items.length > 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, todayStr, query, category, priority]);

  return (
    <div className="page-stack animate-page">
      {/* Toolbar */}
      <div className="card toolbar-card" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="view-toggle" role="group" aria-label="Switch upcoming view">
            <button
              type="button"
              className={viewType === 'weekly' ? 'active' : ''}
              onClick={() => setViewType('weekly')}
            >
              <CalendarRange size={15} />
              <span>Weekly View</span>
            </button>
            <button
              type="button"
              className={viewType === 'agenda' ? 'active' : ''}
              onClick={() => setViewType('agenda')}
            >
              <List size={15} />
              <span>Agenda</span>
            </button>
          </div>

          {viewType === 'weekly' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                style={{ border: '1px solid var(--border-default)' }}
                aria-label="Previous week"
                onClick={() => setWeekOffset((w) => w - 1)}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setWeekOffset(0)}
              >
                {weekOffset === 0 ? 'This Week' : weekRangeLabel}
              </button>
              <button
                type="button"
                className="icon-btn icon-btn-sm"
                style={{ border: '1px solid var(--border-default)' }}
                aria-label="Next week"
                onClick={() => setWeekOffset((w) => w + 1)}
              >
                <ChevronRight size={16} />
              </button>
              {weekOffset === 0 && (
                <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                  {weekRangeLabel}
                </span>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <select
            className="select toolbar-select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            className="select toolbar-select"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label} Priority
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Weekly 7-Day Board */}
      {viewType === 'weekly' ? (
        <div className="week-board">
          {weekDays.map((day) => {
            const colTasks = tasks
              .filter((t) => t.dueDate === day.dateStr && filterTask(t))
              .sort((a, b) => {
                if (a.completed !== b.completed) return a.completed ? 1 : -1;
                return compareByDueDate(a, b, 'asc');
              });

            return (
              <div
                key={day.dateStr}
                className={`week-column ${day.isToday ? 'is-today' : ''}`}
              >
                <div className="week-col-header">
                  <div>
                    <div className="week-col-day">{day.dayShort}</div>
                    <div className="week-col-date">
                      {day.monthShort} {day.dayNum}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn icon-btn-sm"
                    title={`Add task for ${day.dayLong}`}
                    aria-label={`Add task for ${day.dayLong}`}
                    onClick={() => onOpenNewTask(day.dateStr)}
                  >
                    <Plus size={16} />
                  </button>
                </div>

                {colTasks.length === 0 ? (
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', padding: '12px 4px', textAlign: 'center' }}>
                    No tasks
                  </p>
                ) : (
                  colTasks.map((task) => {
                    const cat = getCategoryMeta(task.category);
                    const pri = getPriorityMeta(task.priority);
                    return (
                      <div
                        key={task.id}
                        role="button"
                        tabIndex={0}
                        className={`week-task-mini ${task.completed ? 'completed' : ''}`}
                        style={{ borderLeftColor: task.completed ? 'var(--color-success)' : pri.color }}
                        onClick={() => onEditTask(task)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onEditTask(task);
                          }
                        }}
                      >
                        <div className="week-task-mini-title">{task.title}</div>
                        <div className="week-task-mini-meta">
                          <span style={{ color: cat.color, fontWeight: 600 }}>{cat.label}</span>
                          <span>{task.dueTime || pri.label}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            );
          })}
        </div>
      ) : agendaGroups.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No upcoming tasks"
          description="You don't have any pending tasks scheduled after today matching the current filters."
          actionLabel="Schedule a Task"
          onAction={() => onOpenNewTask(addDays(todayStr, 1))}
        />
      ) : (
        agendaGroups.map((group) => (
          <section key={group.key} className="page-stack" style={{ gap: 12 }}>
            <div className="section-heading">
              <span>{group.title}</span>
              <span className="count-pill">{group.items.length}</span>
            </div>
            <div className="tasks-list">
              {group.items.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onToggle={toggleTask}
                  onEdit={onEditTask}
                  onDelete={onRequestDelete}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
