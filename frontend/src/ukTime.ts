const ukClock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/London',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function formatUkInput(date: Date) {
  return ukClock.format(date).replace(' ', 'T');
}

export function parseUkInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
  const wallTime = Date.parse(value + ':00Z');
  if (!Number.isFinite(wallTime)) return null;

  // Modern UK clocks use either GMT or British Summer Time.
  // Prefer the earlier instant when clocks repeat an hour.
  for (const offset of [60, 0]) {
    const instant = new Date(wallTime - offset * 60_000);
    if (formatUkInput(instant) === value) return instant;
  }
  return null;
}
