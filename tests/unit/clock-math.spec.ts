import { test, expect } from '@playwright/test';
import { daysRemaining, expectedNinetiethDay, initialSubmissionFor, isAfterCutoffET, ninetiethDayWithPause } from '../../support/data/clock';

test.describe('clock math', () => {
    test('90th Day rolls a Sunday result to Monday', () => {
        // Oct 26, 2026 + 90 days is Sun Jan 24, 2027; Monday Jan 25 is the next business day.
        expect(expectedNinetiethDay('10/26/2026')).toBe('1/25/2027');
    });

    test('90th Day rolls past an observed federal holiday', () => {
        // Apr 6, 2027 + 90 days is Mon Jul 5, 2027, the observed Independence Day, so the date moves to Tue Jul 6.
        expect(expectedNinetiethDay('4/6/2027')).toBe('7/6/2027');
    });

    test('a submission after 5:00 PM ET on a Friday starts the next business day', () => {
        // Fri Nov 13, 2026 after the cutoff: Sat and Sun are skipped, so Mon Nov 16.
        expect(initialSubmissionFor(new Date(2026, 10, 13), true)).toEqual(new Date(2026, 10, 16));
    });

    test('a submission before the cutoff on a business day keeps the same day', () => {
        expect(initialSubmissionFor(new Date(2026, 10, 13), false)).toEqual(new Date(2026, 10, 13));
    });

    test('a weekend receipt rolls to Monday even before the cutoff', () => {
        // Sat Nov 14, 2026
        expect(initialSubmissionFor(new Date(2026, 10, 14), false)).toEqual(new Date(2026, 10, 16));
    });

    test('Days Remaining is 90 minus Days on Clock', () => {
        expect(daysRemaining(29)).toBe(61);
    });

    test('Example 4: a Friday 5 PM RAI response resumes Tuesday after the weekend and MLK Day', () => {
        // Fri Jan 15, 2027 after the cutoff: Sat, Sun, and Mon Jan 18 (MLK Day) are skipped.
        expect(initialSubmissionFor(new Date(2027, 0, 15), true)).toEqual(new Date(2027, 0, 19));
    });

    test('Example 4: the clock paused at day 60 and resumed Tue Jan 19 reaches day 90 on Feb 17, 2027', () => {
        expect(ninetiethDayWithPause(new Date(2027, 0, 19), 60)).toEqual(new Date(2027, 1, 17));
    });

    test('the same record without a pause reaches day 90 on Feb 16, 2027', () => {
        // Nov 16, 2026 + 90 is Sun Feb 14, 2027; Mon Feb 15 is Presidents' Day, so the date moves to Tue Feb 16.
        expect(expectedNinetiethDay('11/16/2026')).toBe('2/16/2027');
    });

    test('the cutoff is 5:00 PM Eastern in both standard and daylight time, whatever the machine time zone', () => {
        // 4:59 PM and 5:00 PM EST (UTC-5), then 4:59 PM and 5:00 PM EDT (UTC-4), written as UTC instants.
        expect(isAfterCutoffET(new Date('2026-12-29T21:59:00Z'))).toBe(false);
        expect(isAfterCutoffET(new Date('2026-12-29T22:00:00Z'))).toBe(true);
        expect(isAfterCutoffET(new Date('2026-07-06T20:59:00Z'))).toBe(false);
        expect(isAfterCutoffET(new Date('2026-07-06T21:00:00Z'))).toBe(true);
    });
});
