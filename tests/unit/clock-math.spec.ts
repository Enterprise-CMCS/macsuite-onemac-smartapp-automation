import { test, expect } from '@playwright/test';
import { daysRemaining, expectedNinetiethDay, initialSubmissionFor } from '../../support/data/clock';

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
});
