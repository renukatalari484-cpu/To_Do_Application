import React, { useMemo } from 'react';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Plus,
  ArrowRight,
  Sparkles,
  CalendarDays,
} from 'lucide-react';
import { useTasks } from '../context/TaskContext';
import { useSettings } from '../context/SettingsContext';
import {
  compareByDueDate,
  getTimeGreeting,
  isTaskDueToday,
  isTaskOverdue,
} from '../utils/dateUtils';
import { ProgressRing } from '../components/dashboard/ProgressRing';
import { WeeklyChart } from '../components/dashboard/WeeklyChart';
import { TaskCard } from '../components/tasks/TaskCard';
import { EmptyState } from '../components/common/EmptyState';

export function DashboardPage({
  onNavigate,
  onOpenNewTask,
  onEditTask,
  onRequestDelete,
}) {
  const { tasks, stats, toggleTask, rescheduleToToday } = useTasks();
  const { settings } = useSettings();
  const greeting = getTimeGreeting();
  const displayName = settings.userName?.trim() || 'there';

  const focusTasks = useMemo(() => {
    const urgent = tasks.filter(
      (t) => !t.completed && (isTaskOverdue(t) || isTaskDueToday(t))
    );
    return urgent.sort((a, b) => compareByDueDate(a, b, 'asc')).slice(0, 5);
  }, [tasks]);

  const kpiCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      meta: `${stats.todayTotal} scheduled today`,
      icon: ListTodo,
      color: '#4f46e5',
      bg: 'rgba(79, 70, 229, 0.12)',
      action: () => onNavigate('tasks', { status: 'All', category: 'All', priority: 'All' }),
    },
    {
      label: 'Completed Tasks',
      value: stats.completed,
      meta: `${stats.completionRate}% completion rate`,
      icon: CheckCircle2,
      color: '#10b981',
      bg: 'rgba(16, 185, 129, 0.12)',
      action: () => onNavigate('completed'),
    },
    {
      label: 'Pending Tasks',
      value: stats.pending,
      meta: `${stats.upcoming} upcoming later`,
      icon: Clock,
      color: '#f59e0b',
      bg: 'rgba(245, 158, 11, 0.13)',
      action: () => onNavigate('tasks', { status: 'pending', category: 'All', priority: 'All' }),
    },
    {
      label: 'Overdue Tasks',
      value: stats.overdue,
      meta: stats.overdue > 0 ? 'Needs attention' : 'All caught up!',
      icon: AlertTriangle,
      color: '#ef4444',
      bg: 'rgba(239, 68, 68, 0.12)',
      action: () => onNavigate('tasks', { status: 'overdue', category: 'All', priority: 'All' }),
    },
  ];

  const motivation =
    stats.total === 0
      ? 'Start by adding your first task to build momentum.'
      : stats.completionRate === 100
      ? 'Incredible work! You have completed every single task.'
      : stats.overdue > 0
      ? `You have ${stats.overdue} overdue ${stats.overdue === 1 ? 'task' : 'tasks'} and ${stats.todayPending} pending for today.`
      : stats.todayPending > 0
      ? `You have ${stats.todayPending} ${stats.todayPending === 1 ? 'task' : 'tasks'} left to finish today. Keep going!`
      : 'Everything due today is done! Plan ahead for the week.';

  return (
    <div className="page-stack animate-page">
      {/* Hero Banner */}
      <section className="hero-banner">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={13} />
            <span>TaskMaster Smart Workspace</span>
          </div>
          <h2 className="hero-title">
            {greeting}, {displayName}!
          </h2>
          <p className="hero-subtitle">{motivation}</p>
        </div>
        <div className="hero-actions">
          <button type="button" className="btn btn-white" onClick={() => onOpenNewTask()}>
            <Plus size={17} />
            <span>Create Task</span>
          </button>
          <button
            type="button"
            className="btn btn-glass"
            onClick={() => onNavigate('today')}
          >
            <CalendarDays size={16} />
            <span>Today&apos;s View</span>
          </button>
        </div>
      </section>

      {/* KPI Stat Cards */}
      <section className="stats-grid" aria-label="Task summary statistics">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              className="card stat-card"
              onClick={card.action}
            >
              <div>
                <div className="stat-label">{card.label}</div>
                <div className="stat-value">{card.value}</div>
                <div className="stat-meta">{card.meta}</div>
              </div>
              <div className="stat-icon" style={{ background: card.bg, color: card.color }}>
                <Icon size={22} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Progress Ring & Weekly Activity */}
      <section className="dashboard-grid">
        <div className="card card-padding">
          <div className="card-header">
            <div>
              <h3 className="card-title">Completion Progress</h3>
              <p className="card-subtitle">Overall task completion ratio</p>
            </div>
            <span className="count-pill">{stats.total} Total</span>
          </div>
          <ProgressRing
            percentage={stats.completionRate}
            completed={stats.completed}
            pending={stats.pending}
            overdue={stats.overdue}
          />
        </div>

        <div className="card card-padding">
          <div className="card-header">
            <div>
              <h3 className="card-title">This Week&apos;s Schedule</h3>
              <p className="card-subtitle">Scheduled vs. completed tasks across Mon–Sun</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('upcoming')}
            >
              <span>Weekly View</span>
              <ArrowRight size={14} />
            </button>
          </div>
          <WeeklyChart tasks={tasks} />
        </div>
      </section>

      {/* Focus Tasks & Category Breakdown */}
      <section className="dashboard-bottom-grid">
        <div className="card card-padding">
          <div className="card-header">
            <div>
              <h3 className="card-title">Priority Focus</h3>
              <p className="card-subtitle">Overdue &amp; tasks due today</p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate('today')}
            >
              <span>View All</span>
              <ArrowRight size={14} />
            </button>
          </div>

          {focusTasks.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="You're all caught up!"
              description="No overdue or pending tasks scheduled for today. Enjoy your clear list or add something new."
              actionLabel="Add Task for Today"
              onAction={() => onOpenNewTask()}
            />
          ) : (
            <div className="tasks-list">
              {focusTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  variant="compact"
                  onToggle={toggleTask}
                  onEdit={onEditTask}
                  onDelete={onRequestDelete}
                  onRescheduleToday={rescheduleToToday}
                />
              ))}
            </div>
          )}
        </div>

        <div className="card card-padding">
          <div className="card-header">
            <div>
              <h3 className="card-title">By Category &amp; Priority</h3>
              <p className="card-subtitle">Click a category or priority to filter</p>
            </div>
          </div>

          <div className="category-list">
            {stats.byCategory.map((cat) => (
              <button
                key={cat.id}
                type="button"
                style={{ textAlign: 'left', width: '100%' }}
                onClick={() =>
                  onNavigate('tasks', { category: cat.id, priority: 'All', status: 'All' })
                }
              >
                <div className="category-row-top">
                  <span className="category-name">
                    <span className="badge-dot" style={{ background: cat.color, width: 9, height: 9 }} />
                    {cat.label}
                  </span>
                  <span className="category-count">
                    {cat.completed}/{cat.total} done ({cat.pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${cat.pct}%`, background: cat.color }}
                  />
                </div>
              </button>
            ))}
          </div>

          <div className="priority-chips">
            {[
              { id: 'High', color: '#ef4444' },
              { id: 'Medium', color: '#f59e0b' },
              { id: 'Low', color: '#10b981' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                className="priority-chip"
                onClick={() =>
                  onNavigate('tasks', { priority: p.id, category: 'All', status: 'pending' })
                }
              >
                <div className="priority-chip-num" style={{ color: p.color }}>
                  {stats.byPriority[p.id]}
                </div>
                <div className="priority-chip-label">{p.id} Pending</div>
              </button>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
