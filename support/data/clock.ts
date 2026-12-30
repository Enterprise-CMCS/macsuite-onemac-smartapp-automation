import { addDays } from './future-date';
import { isBusinessDay } from './business-days';

// Initial Submission Date for a record received on `received`. Submissions at or after 5:00 PM ET move to the next day.
// Weekends and federal holidays then roll forward to the next business day.
export function initialSubmissionFor(received: Date, afterCutoff: boolean): Date {
    let day = afterCutoff ? addDays(1, received) : new Date(received);
    while (!isBusinessDay(day)) {
        day = addDays(1, day);
    }
    return day;
}

// 90th Day is Initial Submission Date + 90 calendar days, rolled forward past weekends and federal holidays.
// Takes and returns SMART's M/D/YYYY display format.
export function expectedNinetiethDay(initialSubmissionDate: string): string {
    let day = addDays(90, new Date(initialSubmissionDate));
    while (!isBusinessDay(day)) {
        day = addDays(1, day);
    }
    return `${day.getMonth() + 1}/${day.getDate()}/${day.getFullYear()}`;
}

// Clock resumes on `resumeDate` after being paused at `dayAtPause`; the 90th Day is the remaining days counted from resume.
export function ninetiethDayWithPause(resumeDate: Date, dayAtPause: number): Date {
    let day = addDays(90 - dayAtPause - 1, resumeDate);
    while (!isBusinessDay(day)) {
        day = addDays(1, day);
    }
    return day;
}

export function daysRemaining(daysOnClock: number): number {
    return 90 - daysOnClock;
}

// True at or after 5:00 PM Eastern, regardless of the machine's time zone (CI runners are often UTC).
export function isAfterCutoffET(date: Date): boolean {
    const hour = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', hourCycle: 'h23' }).format(date);
    return Number(hour) >= 17;
}
