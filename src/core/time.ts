const MINUTE = 60 * 1000; // JavaScript measures time in milliseconds
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** Human countdown: "in 45m", "in 5h", "in 2d 3h", "in 9d", or "3h ago" for past dates */
export function timeLeft(due: Date, now = new Date()): string {
  const diff = due.getTime() - now.getTime();
  const abs = Math.abs(diff);

  let text: string;
  if (abs < HOUR) text = `${Math.max(1, Math.round(abs / MINUTE))}m`;
  else if (abs < DAY) text = `${Math.floor(abs / HOUR)}h`;
  else if (abs < 3 * DAY) text = `${Math.floor(abs / DAY)}d ${Math.floor((abs % DAY) / HOUR)}h`;
  else text = `${Math.round(abs / DAY)}d`;

  return diff < 0 ? `${text} ago` : `in ${text}`;
}

/** "Fri, Oct 31, 11:59 PM" in the user's own timezone and language settings */
export function formatDue(due: Date): string {
  const day = new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(due);
  const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(due);
  return `${day}, ${time}`;
}
