import React from 'react';
import {
  Check,
  Calendar,
  Pencil,
  Trash2,
  RotateCcw,
  AlertCircle,
  CalendarArrowUp,
} from 'lucide-react';
import { getCategoryMeta, getPriorityMeta } from '../../utils/constants';
import { formatDueDate, isTaskDueToday, isTaskOverdue } from '../../utils/dateUtils';

export function TaskCard({
  task,
  onToggle,
  onEdit,
  onDelete,
  onRescheduleToday,
  variant = 'list', // 'list' | 'grid' | 'compact'
}) {
  const category = getCategoryMeta(task.category);
  const priority = getPriorityMeta(task.priority);
  const overdue = isTaskOverdue(task);
  const dueToday = isTaskDueToday(task) && !task.completed && !overdue;

  const classes = [
    'task-card',
    `priority-${task.priority}`,
    task.completed ? 'is-completed' : '',
    overdue ? 'is-overdue' : '',
    variant === 'compact' ? 'compact' : '',
    variant === 'grid' ? 'card-grid-item' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const checkboxBtn = (
    <button
      type="button"
      className={`task-checkbox ${task.completed ? 'checked' : ''}`}
      onClick={() => onToggle(task.id)}
      aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
      title={task.completed ? 'Mark as pending' : 'Mark as completed'}
    >
      {task.completed && <Check size={14} strokeWidth={3} />}
    </button>
  );

  const actionBtns = (
    <div className="task-actions">
      {overdue && onRescheduleToday && (
        <button
          type="button"
          className="icon-btn icon-btn-sm"
          onClick={() => onRescheduleToday(task.id)}
          aria-label={`Move "${task.title}" to today`}
          title="Move to Today"
        >
          <CalendarArrowUp size={15} />
        </button>
      )}
      {task.completed ? (
        <button
          type="button"
          className="icon-btn icon-btn-sm"
          onClick={() => onToggle(task.id)}
          aria-label={`Restore "${task.title}"`}
          title="Restore task"
        >
          <RotateCcw size={15} />
        </button>
      ) : (
        <button
          type="button"
          className="icon-btn icon-btn-sm"
          onClick={() => onEdit(task)}
          aria-label={`Edit "${task.title}"`}
          title="Edit task"
        >
          <Pencil size={15} />
        </button>
      )}
      <button
        type="button"
        className="icon-btn icon-btn-sm icon-btn-danger"
        onClick={() => onDelete(task)}
        aria-label={`Delete "${task.title}"`}
        title="Delete task"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  if (variant === 'grid') {
    return (
      <article className={classes}>
        <div className="task-card-top">
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, minWidth: 0 }}>
            {checkboxBtn}
            <h3 className="task-title">{task.title}</h3>
          </div>
          {actionBtns}
        </div>
        {task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta" style={{ marginTop: 'auto', paddingTop: 10 }}>
          <span className="badge" style={{ background: category.bg, color: category.color }}>
            <span className="badge-dot" style={{ background: category.color }} />
            {category.label}
          </span>
          <span className="badge" style={{ background: priority.bg, color: priority.color }}>
            {priority.label}
          </span>
          <span className={`task-due ${overdue ? 'overdue' : dueToday ? 'today' : ''}`}>
            {overdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
            {overdue ? `Overdue · ${formatDueDate(task.dueDate, task.dueTime)}` : formatDueDate(task.dueDate, task.dueTime)}
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className={classes}>
      {checkboxBtn}
      <div className="task-body">
        <h3 className="task-title">{task.title}</h3>
        {variant !== 'compact' && task.description && <p className="task-desc">{task.description}</p>}
        <div className="task-meta">
          <span className="badge" style={{ background: category.bg, color: category.color }}>
            <span className="badge-dot" style={{ background: category.color }} />
            {category.label}
          </span>
          <span className="badge" style={{ background: priority.bg, color: priority.color }}>
            {priority.label} Priority
          </span>
          <span className={`task-due ${overdue ? 'overdue' : dueToday ? 'today' : ''}`}>
            {overdue ? <AlertCircle size={13} /> : <Calendar size={13} />}
            {overdue
              ? `Overdue · ${formatDueDate(task.dueDate, task.dueTime)}`
              : formatDueDate(task.dueDate, task.dueTime)}
          </span>
        </div>
      </div>
      {actionBtns}
    </article>
  );
}
