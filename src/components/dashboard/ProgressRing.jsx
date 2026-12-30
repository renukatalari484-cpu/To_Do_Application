import React from 'react';

export function ProgressRing({ percentage = 0, completed = 0, pending = 0, overdue = 0 }) {
  const size = 168;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const safePct = Math.max(0, Math.min(100, percentage));
  const dashOffset = circumference - (safePct / 100) * circumference;

  return (
    <div className="ring-wrapper">
      <div className="ring-container">
        <svg className="ring-svg" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <defs>
            <linearGradient id="tmRingGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--brand-primary)" />
              <stop offset="55%" stopColor="var(--brand-secondary)" />
              <stop offset="100%" stopColor="var(--brand-accent)" />
            </linearGradient>
          </defs>
          <circle
            className="ring-bg"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
          />
          <circle
            className="ring-progress"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={strokeWidth}
            stroke="url(#tmRingGradient)"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className="ring-center">
          <span className="ring-value">{safePct}%</span>
          <span className="ring-label">Completed</span>
        </div>
      </div>

      <div className="ring-stats">
        <div>
          <div className="ring-stat-num" style={{ color: 'var(--color-success)' }}>
            {completed}
          </div>
          <div className="ring-stat-lbl">Done</div>
        </div>
        <div>
          <div className="ring-stat-num" style={{ color: 'var(--brand-primary)' }}>
            {pending}
          </div>
          <div className="ring-stat-lbl">Pending</div>
        </div>
        <div>
          <div className="ring-stat-num" style={{ color: 'var(--color-danger)' }}>
            {overdue}
          </div>
          <div className="ring-stat-lbl">Overdue</div>
        </div>
      </div>
    </div>
  );
}
