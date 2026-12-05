import type {Holiday} from '@richardmcquiston01/holiday-sign-generator';

/** Gregorian Easter Sunday (anonymous Gregorian algorithm), as a UTC-free local date. */
function getEasterDate(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/** Fourth Thursday of November. */
function getThanksgivingDate(year: number): Date {
  const firstOfMonth = new Date(year, 10, 1);
  const firstThursdayOffset = (4 - firstOfMonth.getDay() + 7) % 7;
  return new Date(year, 10, 1 + firstThursdayOffset + 21);
}

function getHolidayDates(year: number): readonly (readonly [Holiday, Date])[] {
  return [
    ['newYear', new Date(year, 0, 1)],
    ['valentinesDay', new Date(year, 1, 14)],
    ['stPatricksDay', new Date(year, 2, 17)],
    ['easter', getEasterDate(year)],
    ['fourthOfJuly', new Date(year, 6, 4)],
    ['halloween', new Date(year, 9, 31)],
    ['thanksgiving', getThanksgivingDate(year)],
    ['christmas', new Date(year, 11, 25)],
  ];
}

/** Returns the holiday that is today or next to occur, wrapping into next year. */
export function getUpcomingHoliday(today: Date = new Date()): Holiday {
  const startOfToday = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const candidates = [
    ...getHolidayDates(today.getFullYear()),
    ...getHolidayDates(today.getFullYear() + 1),
  ];
  const upcoming = candidates.find(([, date]) => date >= startOfToday);
  return upcoming?.[0] ?? 'christmas';
}
