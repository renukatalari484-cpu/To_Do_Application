import React, { useEffect, useRef, useState } from 'react';
import { X, AlertCircle, Plus, Save } from 'lucide-react';
import { CATEGORIES, PRIORITIES } from '../../utils/constants';
import { getTodayStr } from '../../utils/dateUtils';
import { validateTaskInput } from '../../utils/validators';
import { useTasks } from '../../context/TaskContext';
import { useSettings } from '../../context/SettingsContext';

export function TaskModal({ isOpen, editingTask, initialDate, onClose }) {
  const { tasks, addTask, updateTask } = useTasks();
  const { settings } = useSettings();
  const titleInputRef = useRef(null);

  const buildInitialForm = () => {
    if (editingTask) {
      return {
        title: editingTask.title || '',
        description: editingTask.description || '',
        category: editingTask.category || settings.defaultCategory,
        priority: editingTask.priority || settings.defaultPriority,
        dueDate: editingTask.dueDate || '',
        dueTime: editingTask.dueTime || '',
      };
    }
    return {
      title: '',
      description: '',
      category: settings.defaultCategory || 'Personal',
      priority: settings.defaultPriority || 'Medium',
      dueDate: initialDate || getTodayStr(),
      dueTime: '',
    };
  };

  const [form, setForm] = useState(buildInitialForm);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(buildInitialForm());
      setErrors({});
      setSubmitted(false);
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 60);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingTask, initialDate]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (submitted || errors[field]) {
      const check = validateTaskInput(next, tasks, editingTask?.id || null);
      setErrors(check.errors);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    const check = validateTaskInput(form, tasks, editingTask?.id || null);
    if (!check.isValid) {
      setErrors(check.errors);
      return;
    }

    const result = editingTask ? updateTask(editingTask.id, form) : addTask(form);
    if (result.success) {
      onClose();
    } else if (result.errors) {
      setErrors(result.errors);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal-dialog" onSubmit={handleSubmit} noValidate>
        <div className="modal-header">
          <h2 id="task-modal-title" className="modal-title">
            {editingTask ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button type="button" className="icon-btn icon-btn-sm" aria-label="Close modal" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {/* Task Title */}
          <div className="form-group">
            <label htmlFor="task-title" className="form-label">
              <span>
                Task Title <span className="required">*</span>
              </span>
              <span className="char-count">{form.title.length}/120</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              className={`input ${errors.title ? 'input-error' : ''}`}
              placeholder="e.g., Complete React project documentation"
              value={form.title}
              maxLength={120}
              onChange={(e) => handleChange('title', e.target.value)}
            />
            {errors.title && (
              <span className="field-error" role="alert">
                <AlertCircle size={13} />
                {errors.title}
              </span>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="task-desc" className="form-label">
              <span>Description</span>
              <span className="char-count">{form.description.length}/500</span>
            </label>
            <textarea
              id="task-desc"
              className={`textarea ${errors.description ? 'input-error' : ''}`}
              placeholder="Add helpful notes, steps, or links for this task..."
              value={form.description}
              maxLength={500}
              onChange={(e) => handleChange('description', e.target.value)}
            />
            {errors.description && (
              <span className="field-error" role="alert">
                <AlertCircle size={13} />
                {errors.description}
              </span>
            )}
          </div>

          {/* Category & Priority */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-category" className="form-label">
                <span>
                  Category <span className="required">*</span>
                </span>
              </label>
              <select
                id="task-category"
                className={`select ${errors.category ? 'input-error' : ''}`}
                value={form.category}
                onChange={(e) => handleChange('category', e.target.value)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
              {errors.category && (
                <span className="field-error" role="alert">
                  <AlertCircle size={13} />
                  {errors.category}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-priority" className="form-label">
                <span>
                  Priority <span className="required">*</span>
                </span>
              </label>
              <select
                id="task-priority"
                className={`select ${errors.priority ? 'input-error' : ''}`}
                value={form.priority}
                onChange={(e) => handleChange('priority', e.target.value)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label} Priority
                  </option>
                ))}
              </select>
              {errors.priority && (
                <span className="field-error" role="alert">
                  <AlertCircle size={13} />
                  {errors.priority}
                </span>
              )}
            </div>
          </div>

          {/* Due Date & Due Time */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="task-due-date" className="form-label">
                <span>Due Date</span>
              </label>
              <input
                id="task-due-date"
                type="date"
                className={`input ${errors.dueDate ? 'input-error' : ''}`}
                value={form.dueDate}
                onChange={(e) => handleChange('dueDate', e.target.value)}
              />
              {errors.dueDate && (
                <span className="field-error" role="alert">
                  <AlertCircle size={13} />
                  {errors.dueDate}
                </span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="task-due-time" className="form-label">
                <span>Due Time</span>
                <span className="char-count">Optional</span>
              </label>
              <input
                id="task-due-time"
                type="time"
                className={`input ${errors.dueTime ? 'input-error' : ''}`}
                value={form.dueTime}
                onChange={(e) => handleChange('dueTime', e.target.value)}
              />
              {errors.dueTime && (
                <span className="field-error" role="alert">
                  <AlertCircle size={13} />
                  {errors.dueTime}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary">
            {editingTask ? <Save size={16} /> : <Plus size={16} />}
            <span>{editingTask ? 'Save Changes' : 'Add Task'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
