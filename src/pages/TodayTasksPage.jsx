import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  AlertTriangle,
  CalendarCheck2,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import {
  addDays,
  compareByDueDate,
  formatFullDate,
  getTodayStr,
  getWeekDates,
  isTaskOverdue,
} from '../utils/dateUtils';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/common/EmptyState';

export function TodayTasksPage({
  globalSearch,
  onOpenNewTask,
  onEditTask,
  onRequestDelete,
}) {
  const { tasks, toggleTask, rescheduleToToday } = useTasks();
  const todayStr = getTodayStr();
  const [selectedDate, setSelectedDate] = useState(todayStr);

  const weekDays = useMemo(() => getWeekDates(selectedDate), [selectedDate]);
  const query = globalSearch.trim().toLowerCase();

  const matchesSearch = (task) => {
    if (!query) return true;
    return (
      task.title.toLowerCase().includes(query) ||
      (task.description || '').toLowerCase().includes(query)
    );
  };

  const dayTasks = useMemo(() => {
    return tasks
      .filter((t) => t.dueDate === selectedDate && matchesSearch(t))
      .sort((a, b) => {
        if (a.completed !== b.completed) return a.completed ? 1 : -1;
        return compareByDueDate(a, b, 'asc');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, selectedDate, query]);

  const overdueTasks = useMemo(() => {
    if (selectedDate !== todayStr) return [];
    return tasks
      .filter((t) => isTaskOverdue(t) && t.dueDate < todayStr && matchesSearch(t))
      .sort((a, b) => compareByDueDate(a, b, 'asc'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, selectedDate, todayStr, query]);

  const dayCompleted = dayTasks.filter((t) => t.completed).length;
  const dayPct = dayTasks.length > 0 ? Math.round((dayCompleted / dayTasks.length) * 100) : 0;

  return (
    <div className="page-stack animate-page">
      {/* Daily Navigation Header */}
      <div className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div className="section-bar">
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
              {selectedDate === todayStr ? 'Today' : formatFullDate(selectedDate)}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {selectedDate === todayStr ? formatFullDate(selectedDate) : 'Daily Task View'} ·{' '}
              {dayCompleted}/{dayTasks.length} completed ({dayPct}%)
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              style={{ border: '1px solid var(--border-default)' }}
              aria-label="Previous day"
              onClick={() => setSelectedDate(addDays(selectedDate, -1))}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => setSelectedDate(todayStr)}
            >
              Today
            </button>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              style={{ border: '1px solid var(--border-default)' }}
              aria-label="Next day"
              onClick={() => setSelectedDate(addDays(selectedDate, 1))}
            >
              <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onOpenNewTask(selectedDate)}
            >
              <Plus size={15} />
              <span>Add for This Day</span>
            </button>
          </div>
        </div>

        {/* Selectable Week Day Strip */}
        <div className="day-strip" role="tablist" aria-label="Choose day of week">
          {weekDays.map((day) => {
            const count = tasks.filter((t) => t.dueDate === day.dateStr && !t.completed).length;
            const isSelected = day.dateStr === selectedDate;
            return (
              <button
                key={day.dateStr}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`day-pill ${isSelected ? 'selected' : ''}`}
                onClick={() => setSelectedDate(day.dateStr)}
              >
                <span className="day-pill-name">{day.dayShort}</span>
                <span className="day-pill-num">{day.dayNum}</span>
                <span className="day-pill-dot">{count > 0 ? count : day.isToday ? '•' : '0'}</span>
              </button>
            );
          })}
        </div>

        {/* Daily Progress Bar */}
        <div>
          <div className="progress-track" style={{ height: 9 }}>
            <div className="progress-fill" style={{ width: `${dayPct}%` }} />
          </div>
        </div>
      </div>

      {/* Overdue Alert Section (only shown on Today) */}
      {overdueTasks.length > 0 && (
        <section className="page-stack" style={{ gap: 12 }}>
          <div className="section-heading" style={{ color: 'var(--color-danger)' }}>
            <AlertTriangle size={18} />
            <span>Overdue Tasks</span>
            <span className="count-pill count-pill-danger">{overdueTasks.length}</span>
          </div>
          <div className="tasks-list">
            {overdueTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={onEditTask}
                onDelete={onRequestDelete}
                onRescheduleToday={rescheduleToToday}
              />
            ))}
          </div>
        </section>
      )}

      {/* Selected Day Tasks */}
      <section className="page-stack" style={{ gap: 12 }}>
        <div className="section-heading">
          <span>
            {selectedDate === todayStr ? "Today's Schedule" : `Tasks for ${formatFullDate(selectedDate)}`}
          </span>
          <span className="count-pill">{dayTasks.length}</span>
        </div>

        {dayTasks.length === 0 ? (
          <EmptyState
            icon={CalendarCheck2}
            title="No tasks scheduled for this day"
            description="Enjoy your free schedule, or add a task to stay organized ahead of time."
            actionLabel="Add Task for This Day"
            onAction={() => onOpenNewTask(selectedDate)}
          />
        ) : (
          <div className="tasks-list">
            {dayTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onEdit={onEditTask}
                onDelete={onRequestDelete}
                onRescheduleToday={rescheduleToToday}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
