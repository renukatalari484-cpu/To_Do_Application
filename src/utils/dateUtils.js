/**
 * Date helpers operating purely in the user's local timezone so tasks
 * scheduled for "today" never shift due to UTC conversion.
 */

export function toDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

export function addDays(dateStr, offsetDays) {
  const base = typeof dateStr === 'string' ? parseLocalDate(dateStr) : new Date(dateStr);
  if (!base) return toDateInputValue(new Date());
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  return toDateInputValue(next);
}

export function getTodayStr() {
  return toDateInputValue(new Date());
}

export function getStartOfWeek(date = new Date()) {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0 = Sunday, 1 = Monday
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return copy;
}

export function getWeekDates(referenceDateStr = getTodayStr()) {
  const refDate = parseLocalDate(referenceDateStr) || new Date();
  const monday = getStartOfWeek(refDate);
  const days = [];
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    days.push({
      dateStr: toDateInputValue(d),
      dayShort: d.toLocaleDateString('en-US', { weekday: 'short' }),
      dayLong: d.toLocaleDateString('en-US', { weekday: 'long' }),
      dayNum: d.getDate(),
      monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
      isToday: toDateInputValue(d) === getTodayStr(),
    });
  }
  return days;
}

export function isTaskOverdue(task) {
  if (!task || task.completed || !task.dueDate) return false;
  const now = new Date();
  const todayStr = toDateInputValue(now);

  if (task.dueDate < todayStr) return true;
  if (task.dueDate > todayStr) return false;

  // Same day: check due time if provided
  if (task.dueTime) {
    const [hours, minutes] = task.dueTime.split(':').map(Number);
    if (!Number.isNaN(hours) && !Number.isNaN(minutes)) {
      const dueDateTime = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hours,
        minutes,
        59
      );
      return now > dueDateTime;
    }
  }
  return false;
}

export function isTaskDueToday(task) {
  return Boolean(task && task.dueDate === getTodayStr());
}

export function isTaskUpcoming(task) {
  return Boolean(task && !task.completed && task.dueDate && task.dueDate > getTodayStr());
}

export function getDaysDifference(dateStr) {
  const target = parseLocalDate(dateStr);
  const today = parseLocalDate(getTodayStr());
  if (!target || !today) return null;
  const msPerDay = 1000 * 60 * 60 * 24;
  return Math.round((target - today) / msPerDay);
}

export function formatDueDate(dateStr, dueTime) {
  if (!dateStr) return 'No due date';
  const diff = getDaysDifference(dateStr);
  const parsed = parseLocalDate(dateStr);
  let label = '';

  if (diff === 0) {
    label = 'Today';
  } else if (diff === 1) {
    label = 'Tomorrow';
  } else if (diff === -1) {
    label = 'Yesterday';
  } else if (parsed) {
    const sameYear = parsed.getFullYear() === new Date().getFullYear();
    label = parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      ...(sameYear ? {} : { year: 'numeric' }),
    });
  }

  if (dueTime) {
    return `${label} · ${formatTime12h(dueTime)}`;
  }
  return label;
}

export function formatTime12h(timeStr) {
  if (!timeStr) return '';
  const [rawH, rawM] = timeStr.split(':').map(Number);
  if (Number.isNaN(rawH) || Number.isNaN(rawM)) return timeStr;
  const period = rawH >= 12 ? 'PM' : 'AM';
  const h = rawH % 12 === 0 ? 12 : rawH % 12;
  const m = String(rawM).padStart(2, '0');
  return `${h}:${m} ${period}`;
}

export function formatFullDate(dateStr) {
  const date = typeof dateStr === 'string' ? parseLocalDate(dateStr) : dateStr;
  if (!date) return '';
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr) {
  const date = parseLocalDate(dateStr);
  if (!date) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function getTimeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function compareByDueDate(a, b, direction = 'asc') {
  const keyA = a.dueDate ? `${a.dueDate}T${a.dueTime || '23:59'}` : '9999-12-31T23:59';
  const keyB = b.dueDate ? `${b.dueDate}T${b.dueTime || '23:59'}` : '9999-12-31T23:59';
  const result = keyA.localeCompare(keyB);
  return direction === 'asc' ? result : -result;
}
