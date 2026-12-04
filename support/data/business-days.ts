// Federal holidays, with a Saturday holiday observed Friday and a Sunday holiday observed Monday.
const nthWeekday = (year: number, month: number, weekday: number, nth: number): Date => {
    const first = new Date(year, month, 1);
    const offset = (weekday - first.getDay() + 7) % 7;
    return new Date(year, month, 1 + offset + (nth - 1) * 7);
};

const lastWeekday = (year: number, month: number, weekday: number): Date => {
    const last = new Date(year, month + 1, 0);
    const offset = (last.getDay() - weekday + 7) % 7;
    return new Date(year, month, last.getDate() - offset);
};

const observed = (date: Date): Date => {
    if (date.getDay() === 6) return new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
    if (date.getDay() === 0) return new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);
    return date;
};

const key = (date: Date): string => `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;

export function federalHolidays(year: number): Set<string> {
    const MONDAY = 1;
    const THURSDAY = 4;
    const fixed = [
        new Date(year, 0, 1), // New Year's Day
        new Date(year, 5, 19), // Juneteenth
        new Date(year, 6, 4), // Independence Day
        new Date(year, 10, 11), // Veterans Day
        new Date(year, 11, 25), // Christmas Day
    ].map(observed);
    const floating = [
        nthWeekday(year, 0, MONDAY, 3), // Martin Luther King Jr. Day
        nthWeekday(year, 1, MONDAY, 3), // Presidents' Day
        lastWeekday(year, 4, MONDAY), // Memorial Day
        nthWeekday(year, 8, MONDAY, 1), // Labor Day
        nthWeekday(year, 9, MONDAY, 2), // Columbus Day
        nthWeekday(year, 10, THURSDAY, 4), // Thanksgiving Day
    ];
    return new Set([...fixed, ...floating].map(key));
}

// Checks this year and the next, since a New Year's Day on a Saturday is observed on December 31.
export function isBusinessDay(date: Date): boolean {
    const weekend = date.getDay() === 0 || date.getDay() === 6;
    const year = date.getFullYear();
    const holidays = new Set([...federalHolidays(year), ...federalHolidays(year + 1)]);
    return !weekend && !holidays.has(key(date));
}

// Moves day by day; a negative count moves backward. The starting date is never counted.
export function addBusinessDays(from: Date, count: number): Date {
    const step = count < 0 ? -1 : 1;
    const target = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    let remaining = Math.abs(count);
    while (remaining > 0) {
        target.setDate(target.getDate() + step);
        if (isBusinessDay(target)) remaining--;
    }
    return target;
}

// Counts business days after `start` up to and including `end`, the way the 90-day clock accrues.
export function countBusinessDays(start: Date, end: Date): number {
    let count = 0;
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate());
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate());
    while (day < last) {
        day.setDate(day.getDate() + 1);
        if (isBusinessDay(day)) count++;
    }
    return count;
}
