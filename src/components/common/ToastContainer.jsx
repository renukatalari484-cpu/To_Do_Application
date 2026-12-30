import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

const ICONS = {
  success: { Icon: CheckCircle2, color: '#10b981' },
  error: { Icon: AlertCircle, color: '#ef4444' },
  warning: { Icon: AlertTriangle, color: '#f59e0b' },
  info: { Icon: Info, color: '#3b82f6' },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const meta = ICONS[toast.type] || ICONS.info;
        const { Icon } = meta;
        return (
          <div key={toast.id} className={`toast toast-${toast.type}`}>
            <Icon size={18} style={{ color: meta.color, flexShrink: 0, marginTop: 1 }} />
            <div className="toast-message">{toast.message}</div>
            <button
              type="button"
              className="icon-btn icon-btn-sm"
              aria-label="Dismiss notification"
              onClick={() => dismissToast(toast.id)}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
