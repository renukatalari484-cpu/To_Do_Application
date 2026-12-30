import React, { useCallback, useState } from 'react';
import { ToastProvider } from './context/ToastContext';
import { SettingsProvider, useSettings } from './context/SettingsContext';
import { TaskProvider, useTasks } from './context/TaskContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { TaskModal } from './components/tasks/TaskModal';
import { ConfirmModal } from './components/common/ConfirmModal';
import { ToastContainer } from './components/common/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { MyTasksPage } from './pages/MyTasksPage';
import { TodayTasksPage } from './pages/TodayTasksPage';
import { UpcomingTasksPage } from './pages/UpcomingTasksPage';
import { CompletedTasksPage } from './pages/CompletedTasksPage';
import { SettingsPage } from './pages/SettingsPage';

function AppWorkspace() {
  const { settings } = useSettings();
  const { stats, deleteTask, clearCompletedTasks, resetAllTasks } = useTasks();

  const [activePage, setActivePage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [initialTaskFilter, setInitialTaskFilter] = useState(null);

  // Task create/edit modal state
  const [taskModal, setTaskModal] = useState({
    isOpen: false,
    editingTask: null,
    initialDate: null,
  });

  // Reusable confirmation modal state
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: '',
    message: '',
    confirmLabel: 'Confirm',
    onConfirm: null,
  });

  const handleNavigate = useCallback((pageId, filterPreset = null) => {
    setActivePage(pageId);
    if (filterPreset) {
      setInitialTaskFilter(filterPreset);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleGlobalSearchChange = useCallback(
    (value) => {
      setGlobalSearch(value);
      if (value.trim() && (activePage === 'dashboard' || activePage === 'settings')) {
        setActivePage('tasks');
      }
    },
    [activePage]
  );

  const openNewTaskModal = useCallback((initialDate = null) => {
    setTaskModal({ isOpen: true, editingTask: null, initialDate });
  }, []);

  const openEditTaskModal = useCallback((task) => {
    setTaskModal({ isOpen: true, editingTask: task, initialDate: null });
  }, []);

  const closeTaskModal = useCallback(() => {
    setTaskModal({ isOpen: false, editingTask: null, initialDate: null });
  }, []);

  const closeConfirm = useCallback(() => {
    setConfirmState((prev) => ({ ...prev, isOpen: false, onConfirm: null }));
  }, []);

  const requestDeleteTask = useCallback(
    (task) => {
      if (!settings.confirmDelete) {
        deleteTask(task.id);
        return;
      }
      setConfirmState({
        isOpen: true,
        title: 'Delete Task',
        message: `Are you sure you want to permanently delete "${task.title}"? This action cannot be undone.`,
        confirmLabel: 'Delete Task',
        onConfirm: () => {
          deleteTask(task.id);
          closeConfirm();
        },
      });
    },
    [settings.confirmDelete, deleteTask, closeConfirm]
  );

  const requestClearCompleted = useCallback(() => {
    setConfirmState({
      isOpen: true,
      title: 'Clear Completed Tasks',
      message: `Remove all ${stats.completed} completed ${
        stats.completed === 1 ? 'task' : 'tasks'
      } from your list? Pending tasks will not be affected.`,
      confirmLabel: 'Clear Completed',
      onConfirm: () => {
        clearCompletedTasks();
        closeConfirm();
      },
    });
  }, [stats.completed, clearCompletedTasks, closeConfirm]);

  const requestResetAll = useCallback(() => {
    setConfirmState({
      isOpen: true,
      title: 'Reset All Tasks',
      message:
        'This will permanently delete every task stored in TaskMaster. Consider exporting a JSON backup first. Are you sure?',
      confirmLabel: 'Delete Everything',
      onConfirm: () => {
        resetAllTasks();
        closeConfirm();
      },
    });
  }, [resetAllTasks, closeConfirm]);

  const clearInitialFilter = useCallback(() => {
    setInitialTaskFilter(null);
  }, []);

  const renderPage = () => {
    switch (activePage) {
      case 'tasks':
        return (
          <MyTasksPage
            globalSearch={globalSearch}
            onGlobalSearchChange={setGlobalSearch}
            initialFilter={initialTaskFilter}
            onClearInitialFilter={clearInitialFilter}
            onOpenNewTask={openNewTaskModal}
            onEditTask={openEditTaskModal}
            onRequestDelete={requestDeleteTask}
            onRequestClearCompleted={requestClearCompleted}
          />
        );
      case 'today':
        return (
          <TodayTasksPage
            globalSearch={globalSearch}
            onOpenNewTask={openNewTaskModal}
            onEditTask={openEditTaskModal}
            onRequestDelete={requestDeleteTask}
          />
        );
      case 'upcoming':
        return (
          <UpcomingTasksPage
            globalSearch={globalSearch}
            onOpenNewTask={openNewTaskModal}
            onEditTask={openEditTaskModal}
            onRequestDelete={requestDeleteTask}
          />
        );
      case 'completed':
        return (
          <CompletedTasksPage
            globalSearch={globalSearch}
            onGlobalSearchChange={setGlobalSearch}
            onEditTask={openEditTaskModal}
            onRequestDelete={requestDeleteTask}
            onRequestClearCompleted={requestClearCompleted}
          />
        );
      case 'settings':
        return (
          <SettingsPage
            onRequestClearCompleted={requestClearCompleted}
            onRequestResetAll={requestResetAll}
          />
        );
      case 'dashboard':
      default:
        return (
          <DashboardPage
            onNavigate={handleNavigate}
            onOpenNewTask={openNewTaskModal}
            onEditTask={openEditTaskModal}
            onRequestDelete={requestDeleteTask}
          />
        );
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        onOpenNewTask={() => openNewTaskModal()}
      />

      <div className="main-wrapper">
        <Header
          activePage={activePage}
          globalSearch={globalSearch}
          onGlobalSearchChange={handleGlobalSearchChange}
          onOpenMenu={() => setSidebarOpen(true)}
          onOpenNewTask={() => openNewTaskModal()}
        />

        <main className="page-content">{renderPage()}</main>
      </div>

      <TaskModal
        isOpen={taskModal.isOpen}
        editingTask={taskModal.editingTask}
        initialDate={taskModal.initialDate}
        onClose={closeTaskModal}
      />

      <ConfirmModal
        isOpen={confirmState.isOpen}
        title={confirmState.title}
        message={confirmState.message}
        confirmLabel={confirmState.confirmLabel}
        onConfirm={confirmState.onConfirm}
        onCancel={closeConfirm}
      />

      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <SettingsProvider>
        <TaskProvider>
          <AppWorkspace />
        </TaskProvider>
      </SettingsProvider>
    </ToastProvider>
  );
}
