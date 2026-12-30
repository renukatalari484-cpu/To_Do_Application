export const CATEGORIES = [
  { id: 'Personal', label: 'Personal', color: '#ec4899', bg: 'rgba(236, 72, 153, 0.12)' },
  { id: 'College', label: 'College', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.12)' },
  { id: 'Work', label: 'Work', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.12)' },
  { id: 'Projects', label: 'Projects', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.12)' },
  { id: 'Other', label: 'Other', color: '#64748b', bg: 'rgba(100, 116, 139, 0.14)' },
];

export const PRIORITIES = [
  { id: 'High', label: 'High', weight: 3, color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)' },
  { id: 'Medium', label: 'Medium', weight: 2, color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.12)' },
  { id: 'Low', label: 'Low', weight: 1, color: '#10b981', bg: 'rgba(16, 185, 129, 0.12)' },
];

export const ACCENT_THEMES = [
  {
    id: 'indigo',
    label: 'Indigo Violet',
    primary: '#4f46e5',
    secondary: '#7c3aed',
    accent: '#06b6d4',
    gradient: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #06b6d4 100%)',
  },
  {
    id: 'ocean',
    label: 'Ocean Breeze',
    primary: '#0284c7',
    secondary: '#2563eb',
    accent: '#14b8a6',
    gradient: 'linear-gradient(135deg, #0284c7 0%, #2563eb 55%, #14b8a6 100%)',
  },
  {
    id: 'emerald',
    label: 'Emerald Pulse',
    primary: '#059669',
    secondary: '#0d9488',
    accent: '#0ea5e9',
    gradient: 'linear-gradient(135deg, #059669 0%, #0d9488 55%, #0ea5e9 100%)',
  },
  {
    id: 'sunset',
    label: 'Sunset Coral',
    primary: '#e11d48',
    secondary: '#db2777',
    accent: '#f97316',
    gradient: 'linear-gradient(135deg, #e11d48 0%, #db2777 55%, #f97316 100%)',
  },
];

export const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
  { id: 'tasks', label: 'My Tasks', icon: 'CheckSquare' },
  { id: 'today', label: "Today's Tasks", icon: 'CalendarDays' },
  { id: 'upcoming', label: 'Upcoming Tasks', icon: 'CalendarRange' },
  { id: 'completed', label: 'Completed Tasks', icon: 'CheckCircle2' },
  { id: 'settings', label: 'Settings', icon: 'Settings' },
];

export const STORAGE_KEYS = {
  TASKS: 'taskmaster_tasks_v1',
  SETTINGS: 'taskmaster_settings_v1',
  INITIALIZED: 'taskmaster_initialized_v1',
};

export const DEFAULT_SETTINGS = {
  theme: 'light',
  accent: 'indigo',
  userName: 'Renuka',
  defaultPriority: 'Medium',
  defaultCategory: 'Personal',
  confirmDelete: true,
  defaultView: 'list',
};

export function getCategoryMeta(categoryId) {
  return CATEGORIES.find((cat) => cat.id === categoryId) || CATEGORIES[CATEGORIES.length - 1];
}

export function getPriorityMeta(priorityId) {
  return PRIORITIES.find((p) => p.id === priorityId) || PRIORITIES[1];
}
