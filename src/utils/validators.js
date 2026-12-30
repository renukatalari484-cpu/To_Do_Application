import { CATEGORIES, PRIORITIES } from './constants';

const VALID_CATEGORIES = new Set(CATEGORIES.map((c) => c.id));
const VALID_PRIORITIES = new Set(PRIORITIES.map((p) => p.id));

export function normalizeTitle(title) {
  return String(title || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLowerCase();
}

export function isDuplicateTitle(title, existingTasks, excludeId = null) {
  const normalized = normalizeTitle(title);
  if (!normalized) return false;
  return existingTasks.some(
    (task) => task.id !== excludeId && normalizeTitle(task.title) === normalized
  );
}

export function validateTaskInput(values, existingTasks = [], editingId = null) {
  const errors = {};
  const trimmedTitle = String(values.title || '').trim();
  const trimmedDesc = String(values.description || '').trim();

  if (!trimmedTitle) {
    errors.title = 'Please enter a task title.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Task title must be at least 2 characters long.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Task title must be 120 characters or fewer.';
  } else if (isDuplicateTitle(trimmedTitle, existingTasks, editingId)) {
    errors.title = 'A task with this title already exists. Please use a unique title.';
  }

  if (trimmedDesc.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (!VALID_CATEGORIES.has(values.category)) {
    errors.category = 'Please choose a valid category.';
  }

  if (!VALID_PRIORITIES.has(values.priority)) {
    errors.priority = 'Please choose a valid priority level.';
  }

  if (values.dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(values.dueDate)) {
    errors.dueDate = 'Please select a valid due date.';
  }

  if (values.dueTime && !/^\d{2}:\d{2}$/.test(values.dueTime)) {
    errors.dueTime = 'Please select a valid due time.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function sanitizeImportedTask(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim().replace(/\s+/g, ' ').slice(0, 120);
  if (title.length < 2) return null;

  const category = VALID_CATEGORIES.has(raw.category) ? raw.category : 'Other';
  const priority = VALID_PRIORITIES.has(raw.priority) ? raw.priority : 'Medium';
  const dueDate =
    typeof raw.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.dueDate)
      ? raw.dueDate
      : '';
  const dueTime =
    typeof raw.dueTime === 'string' && /^\d{2}:\d{2}$/.test(raw.dueTime)
      ? raw.dueTime
      : '';

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    title,
    description: String(raw.description || '').trim().slice(0, 500),
    category,
    priority,
    dueDate,
    dueTime,
    completed: Boolean(raw.completed),
    completedAt: raw.completed ? raw.completedAt || new Date().toISOString() : null,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}
