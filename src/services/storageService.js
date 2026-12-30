import { DEFAULT_SETTINGS, STORAGE_KEYS } from '../utils/constants';
import { createSampleTasks } from './sampleData';
import { sanitizeImportedTask } from '../utils/validators';

/**
 * Clean LocalStorage abstraction layer.
 * If you later connect a Node.js/Express + MySQL backend, you can swap the
 * methods here with fetch() calls without rewriting your UI components.
 */

function readJSON(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function loadTasks() {
  const initialized = window.localStorage.getItem(STORAGE_KEYS.INITIALIZED);
  if (!initialized) {
    const seeded = createSampleTasks();
    writeJSON(STORAGE_KEYS.TASKS, seeded);
    window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    return seeded;
  }

  const stored = readJSON(STORAGE_KEYS.TASKS, []);
  if (!Array.isArray(stored)) return [];
  return stored.map(sanitizeImportedTask).filter(Boolean);
}

export function saveTasks(tasks) {
  window.localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
  return writeJSON(STORAGE_KEYS.TASKS, tasks);
}

export function loadSettings() {
  const stored = readJSON(STORAGE_KEYS.SETTINGS, null);
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_SETTINGS };
  return { ...DEFAULT_SETTINGS, ...stored };
}

export function saveSettings(settings) {
  return writeJSON(STORAGE_KEYS.SETTINGS, settings);
}

export function exportTasksAsFile(tasks) {
  const payload = {
    app: 'TaskMaster – Smart Task Manager',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    taskCount: tasks.length,
    tasks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `taskmaster-backup-${dateStamp}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function getStorageUsageBytes() {
  try {
    let total = 0;
    Object.values(STORAGE_KEYS).forEach((key) => {
      const val = window.localStorage.getItem(key);
      if (val) total += val.length * 2; // UTF-16 bytes approx
    });
    return total;
  } catch {
    return 0;
  }
}
