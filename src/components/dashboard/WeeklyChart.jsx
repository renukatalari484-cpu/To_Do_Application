import React, { useMemo } from 'react';
import { getWeekDates } from '../../utils/dateUtils';

export function WeeklyChart({ tasks }) {
  const weekData = useMemo(() => {
    const days = getWeekDates();
    const mapped = days.map((day) => {
      const dayTasks = tasks.filter((t) => t.dueDate === day.dateStr);
      const done = dayTasks.filter((t) => t.completed).length;
      return {
        ...day,
        total: dayTasks.length,
        done,
      };
    });
    const maxTotal = Math.max(1, ...mapped.map((d) => d.total));
    return { mapped, maxTotal };
  }, [tasks]);

  return (
    <div>
      <div className="chart-bars" role="img" aria-label="Weekly task distribution chart">
        {weekData.mapped.map((day) => {
          const totalHeight = day.total > 0 ? Math.max(14, (day.total / weekData.maxTotal) * 100) : 0;
          const donePctOfTotal = day.total > 0 ? (day.done / day.total) * 100 : 0;
          return (
            <div key={day.dateStr} className="chart-col" title={`${day.dayLong}: ${day.done}/${day.total} completed`}>
              <span className="chart-count">{day.total}</span>
              <div className="chart-track">
                {day.total > 0 && (
                  <div className="chart-bar-total" style={{ height: `${totalHeight}%` }}>
                    <div className="chart-bar-done" style={{ height: `${donePctOfTotal}%` }} />
                  </div>
                )}
              </div>
              <span className={`chart-day ${day.isToday ? 'is-today' : ''}`}>
                {day.dayShort}
              </span>
            </div>
          );
        })}
      </div>
      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: 'var(--brand-gradient)' }} />
          Completed
        </span>
        <span className="legend-item">
          <span
            className="legend-swatch"
            style={{ background: 'color-mix(in srgb, var(--brand-primary) 26%, transparent)' }}
          />
          Scheduled
        </span>
      </div>
    </div>
  );
}
