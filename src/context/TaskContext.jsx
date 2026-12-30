import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadTasks, saveTasks } from '../services/storageService';
import { createSampleTasks } from '../services/sampleData';
import { CATEGORIES } from '../utils/constants';
import { getTodayStr, isTaskDueToday, isTaskOverdue, isTaskUpcoming } from '../utils/dateUtils';
import {
  isDuplicateTitle,
  normalizeTitle,
  sanitizeImportedTask,
  validateTaskInput,
} from '../utils/validators';
import { useToast } from './ToastContext';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(() => loadTasks());
  const { showToast } = useToast();

  // Persist every task change automatically to LocalStorage
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  const addTask = useCallback(
    (values) => {
      const validation = validateTaskInput(values, tasks);
      if (!validation.isValid) {
        const firstErr = Object.values(validation.errors)[0];
        showToast(firstErr || 'Please check your task details.', 'error');
        return { success: false, errors: validation.errors };
      }

      const now = new Date().toISOString();
      const newTask = {
        id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        title: values.title.trim().replace(/\s+/g, ' '),
        description: String(values.description || '').trim(),
        category: values.category,
        priority: values.priority,
        dueDate: values.dueDate || '',
        dueTime: values.dueTime || '',
        completed: false,
        completedAt: null,
        createdAt: now,
        updatedAt: now,
      };

      setTasks((prev) => [newTask, ...prev]);
      showToast(`Added "${newTask.title}"`, 'success');
      return { success: true, task: newTask };
    },
    [tasks, showToast]
  );

  const updateTask = useCallback(
    (id, values) => {
      const validation = validateTaskInput(values, tasks, id);
      if (!validation.isValid) {
        const firstErr = Object.values(validation.errors)[0];
        showToast(firstErr || 'Please fix the highlighted errors.', 'error');
        return { success: false, errors: validation.errors };
      }

      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                title: values.title.trim().replace(/\s+/g, ' '),
                description: String(values.description || '').trim(),
                category: values.category,
                priority: values.priority,
                dueDate: values.dueDate || '',
                dueTime: values.dueTime || '',
                updatedAt: now,
              }
            : task
        )
      );
      showToast('Task updated successfully.', 'success');
      return { success: true };
    },
    [tasks, showToast]
  );

  const toggleTask = useCallback(
    (id) => {
      let toggledTitle = '';
      let nowCompleted = false;
      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          toggledTitle = task.title;
          nowCompleted = !task.completed;
          return {
            ...task,
            completed: nowCompleted,
            completedAt: nowCompleted ? new Date().toISOString() : null,
            updatedAt: new Date().toISOString(),
          };
        })
      );
      if (toggledTitle) {
        showToast(
          nowCompleted ? `Completed "${toggledTitle}"` : `Moved "${toggledTitle}" back to pending`,
          nowCompleted ? 'success' : 'info'
        );
      }
    },
    [showToast]
  );

  const deleteTask = useCallback(
    (id) => {
      const target = tasks.find((t) => t.id === id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
      if (target) {
        showToast(`Deleted "${target.title}"`, 'info');
      }
    },
    [tasks, showToast]
  );

  const rescheduleToToday = useCallback(
    (id) => {
      const today = getTodayStr();
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                dueDate: today,
                updatedAt: new Date().toISOString(),
              }
            : task
        )
      );
      showToast('Task rescheduled to Today.', 'success');
    },
    [showToast]
  );

  const clearCompletedTasks = useCallback(() => {
    const completedCount = tasks.filter((t) => t.completed).length;
    if (completedCount === 0) {
      showToast('There are no completed tasks to clear.', 'info');
      return;
    }
    setTasks((prev) => prev.filter((t) => !t.completed));
    showToast(`Cleared ${completedCount} completed ${completedCount === 1 ? 'task' : 'tasks'}.`, 'success');
  }, [tasks, showToast]);

  const importTasks = useCallback(
    (rawList) => {
      if (!Array.isArray(rawList)) {
        showToast('Invalid backup file format. Expected a list of tasks.', 'error');
        return { added: 0, skipped: 0 };
      }

      const existingTitles = new Set(tasks.map((t) => normalizeTitle(t.title)));
      const existingIds = new Set(tasks.map((t) => t.id));
      const toAdd = [];
      let skipped = 0;

      rawList.forEach((raw) => {
        const clean = sanitizeImportedTask(raw);
        if (!clean) {
          skipped += 1;
          return;
        }
        const key = normalizeTitle(clean.title);
        if (existingTitles.has(key)) {
          skipped += 1;
          return;
        }
        if (existingIds.has(clean.id)) {
          clean.id = `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        }
        existingTitles.add(key);
        existingIds.add(clean.id);
        toAdd.push(clean);
      });

      if (toAdd.length > 0) {
        setTasks((prev) => [...toAdd, ...prev]);
        showToast(
          `Imported ${toAdd.length} ${toAdd.length === 1 ? 'task' : 'tasks'}${
            skipped > 0 ? ` (${skipped} skipped)` : ''
          }.`,
          'success'
        );
      } else {
        showToast('No new tasks were imported (all were duplicates or invalid).', 'warning');
      }

      return { added: toAdd.length, skipped };
    },
    [tasks, showToast]
  );

  const loadSampleData = useCallback(() => {
    const samples = createSampleTasks();
    const toAdd = samples.filter((s) => !isDuplicateTitle(s.title, tasks));
    if (toAdd.length === 0) {
      showToast('Sample tasks are already present.', 'info');
      return;
    }
    setTasks((prev) => [...toAdd, ...prev]);
    showToast(`Loaded ${toAdd.length} sample ${toAdd.length === 1 ? 'task' : 'tasks'}.`, 'success');
  }, [tasks, showToast]);

  const resetAllTasks = useCallback(() => {
    setTasks([]);
    showToast('All tasks have been permanently cleared.', 'info');
  }, [showToast]);

  // Precomputed live statistics shared across Dashboard, Sidebar, and pages
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    const overdue = tasks.filter((t) => isTaskOverdue(t)).length;
    const todayTotal = tasks.filter((t) => isTaskDueToday(t)).length;
    const todayPending = tasks.filter((t) => isTaskDueToday(t) && !t.completed).length;
    const upcoming = tasks.filter((t) => isTaskUpcoming(t)).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byCategory = CATEGORIES.map((cat) => {
      const catTasks = tasks.filter((t) => t.category === cat.id);
      const catDone = catTasks.filter((t) => t.completed).length;
      return {
        ...cat,
        total: catTasks.length,
        completed: catDone,
        pending: catTasks.length - catDone,
        pct: catTasks.length > 0 ? Math.round((catDone / catTasks.length) * 100) : 0,
      };
    });

    const byPriority = {
      High: tasks.filter((t) => t.priority === 'High' && !t.completed).length,
      Medium: tasks.filter((t) => t.priority === 'Medium' && !t.completed).length,
      Low: tasks.filter((t) => t.priority === 'Low' && !t.completed).length,
    };

    return {
      total,
      completed,
      pending,
      overdue,
      todayTotal,
      todayPending,
      upcoming,
      completionRate,
      byCategory,
      byPriority,
    };
  }, [tasks]);

  return (
    <TaskContext.Provider
      value={{
        tasks,
        stats,
        addTask,
        updateTask,
        toggleTask,
        deleteTask,
        rescheduleToToday,
        clearCompletedTasks,
        importTasks,
        loadSampleData,
        resetAllTasks,
      }}
    >
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
