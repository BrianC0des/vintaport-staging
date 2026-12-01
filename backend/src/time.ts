/**
 * Formats a Date into Philippine Time (PHT), e.g. "14:20 PHT · 01 Dec 2026".
 */
export function formatPhtNow(date: Date = new Date()): string {
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);

  const dateParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Manila',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).formatToParts(date);

  const hour = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const day = dateParts.find((p) => p.type === 'day')?.value ?? '01';
  const month = dateParts.find((p) => p.type === 'month')?.value ?? 'Dec';
  const year = dateParts.find((p) => p.type === 'year')?.value ?? '2026';

  return `${hour}:${minute} PHT · ${day} ${month} ${year}`;
}
