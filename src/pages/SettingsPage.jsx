import React, { useRef } from 'react';
import {
  Sun,
  Moon,
  Download,
  Upload,
  Trash2,
  Database,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useTasks } from '../context/TaskContext';
import { useToast } from '../context/ToastContext';
import { ACCENT_THEMES, CATEGORIES, PRIORITIES } from '../utils/constants';
import { exportTasksAsFile, getStorageUsageBytes } from '../services/storageService';

export function SettingsPage({ onRequestClearCompleted, onRequestResetAll }) {
  const { settings, updateSettings } = useSettings();
  const { tasks, stats, importTasks, loadSampleData } = useTasks();
  const { showToast } = useToast();
  const fileInputRef = useRef(null);

  const storageKb = (getStorageUsageBytes() / 1024).toFixed(2);

  const handleExport = () => {
    exportTasksAsFile(tasks);
    showToast('Backup exported successfully as JSON.', 'success');
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(String(event.target?.result || ''));
        const list = Array.isArray(parsed) ? parsed : parsed?.tasks;
        importTasks(list);
      } catch {
        showToast('Could not read file. Please upload a valid JSON backup.', 'error');
      }
    };
    reader.onerror = () => {
      showToast('Failed to read the selected file.', 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="page-stack animate-page">
      <div className="settings-grid">
        {/* Appearance Card */}
        <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div>
            <h2 className="card-title">Appearance</h2>
            <p className="card-subtitle">Customize light/dark mode and brand gradient accent</p>
          </div>

          <div className="theme-choice-grid">
            <button
              type="button"
              className={`theme-choice-card ${settings.theme === 'light' ? 'active' : ''}`}
              onClick={() => {
                updateSettings({ theme: 'light' });
                showToast('Switched to Light Mode', 'info');
              }}
            >
              <Sun size={24} />
              <span>Light Mode</span>
            </button>
            <button
              type="button"
              className={`theme-choice-card ${settings.theme === 'dark' ? 'active' : ''}`}
              onClick={() => {
                updateSettings({ theme: 'dark' });
                showToast('Switched to Dark Mode', 'info');
              }}
            >
              <Moon size={24} />
              <span>Dark Mode</span>
            </button>
          </div>

          <div>
            <div className="form-label" style={{ marginBottom: 10 }}>
              Accent Gradient Theme
            </div>
            <div className="accent-grid">
              {ACCENT_THEMES.map((theme) => (
                <button
                  key={theme.id}
                  type="button"
                  className={`accent-choice ${settings.accent === theme.id ? 'active' : ''}`}
                  onClick={() => {
                    updateSettings({ accent: theme.id });
                    showToast(`Accent changed to ${theme.label}`, 'success');
                  }}
                >
                  <span className="accent-swatch" style={{ background: theme.gradient }} />
                  <span>{theme.label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Workspace Preferences */}
        <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <h2 className="card-title">Workspace Preferences</h2>
            <p className="card-subtitle">Personalize defaults for new tasks and behavior</p>
          </div>

          <div className="form-group">
            <label htmlFor="pref-name" className="form-label">
              Display Name (Dashboard Greeting)
            </label>
            <input
              id="pref-name"
              type="text"
              className="input"
              maxLength={40}
              placeholder="Enter your name"
              value={settings.userName}
              onChange={(e) => updateSettings({ userName: e.target.value })}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="pref-category" className="form-label">
                Default Category
              </label>
              <select
                id="pref-category"
                className="select"
                value={settings.defaultCategory}
                onChange={(e) => {
                  updateSettings({ defaultCategory: e.target.value });
                  showToast('Default category updated.', 'success');
                }}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="pref-priority" className="form-label">
                Default Priority
              </label>
              <select
                id="pref-priority"
                className="select"
                value={settings.defaultPriority}
                onChange={(e) => {
                  updateSettings({ defaultPriority: e.target.value });
                  showToast('Default priority updated.', 'success');
                }}
              >
                {PRIORITIES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="setting-row">
              <div>
                <div className="setting-row-title">Confirm before deleting</div>
                <div className="setting-row-desc">
                  Ask for confirmation before removing a task
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.confirmDelete}
                aria-label="Toggle confirm before deleting"
                className={`switch ${settings.confirmDelete ? 'on' : ''}`}
                onClick={() => updateSettings({ confirmDelete: !settings.confirmDelete })}
              />
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-row-title">Default task layout</div>
                <div className="setting-row-desc">Choose list or grid cards on My Tasks</div>
              </div>
              <select
                className="select"
                style={{ width: 120 }}
                value={settings.defaultView}
                onChange={(e) => updateSettings({ defaultView: e.target.value })}
                aria-label="Default task layout"
              >
                <option value="list">List View</option>
                <option value="grid">Grid View</option>
              </select>
            </div>
          </div>
        </section>
      </div>

      {/* Data Management & Storage */}
      <section className="card card-padding" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
        <div className="section-bar">
          <div>
            <h2 className="card-title">Data Management &amp; Storage</h2>
            <p className="card-subtitle">
              Tasks save automatically to browser LocalStorage and persist after page refreshes.
            </p>
          </div>
          <span className="badge" style={{ background: 'var(--brand-gradient-soft)', color: 'var(--brand-primary)' }}>
            <Database size={13} />
            {stats.total} tasks · {storageKb} KB used
          </span>
        </div>

        <div className="data-actions-grid">
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={16} />
            <span>Export JSON Backup</span>
          </button>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            <span>Import JSON Backup</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="sr-only"
            aria-label="Import tasks JSON file"
          />

          <button type="button" className="btn btn-secondary" onClick={loadSampleData}>
            <Sparkles size={16} />
            <span>Load Sample Tasks</span>
          </button>

          <button
            type="button"
            className="btn btn-danger-soft"
            disabled={stats.completed === 0}
            onClick={onRequestClearCompleted}
          >
            <Trash2 size={16} />
            <span>Clear Completed ({stats.completed})</span>
          </button>

          <button
            type="button"
            className="btn btn-danger"
            disabled={stats.total === 0}
            onClick={onRequestResetAll}
          >
            <RotateCcw size={16} />
            <span>Reset All Tasks</span>
          </button>
        </div>
      </section>
    </div>
  );
}
