import { test, expect } from '@playwright/test';
import { addBusinessDays, countBusinessDays, isBusinessDay } from '../../support/data/business-days';

test.describe('business days', () => {
    test('skips weekends and observed federal holidays', () => {
        expect(isBusinessDay(new Date(2026, 6, 3))).toBe(false); // July 4, 2026 is a Saturday, observed Friday
        expect(isBusinessDay(new Date(2027, 11, 31))).toBe(false); // January 1, 2028 is a Saturday, observed December 31
        expect(isBusinessDay(new Date(2026, 11, 3))).toBe(true);
    });

    test('moves backward past Thanksgiving and the weekend', () => {
        // Nine business days before Thu Dec 3, 2026: Thanksgiving (Nov 26) and the weekend are skipped.
        expect(addBusinessDays(new Date(2026, 11, 3), -9)).toEqual(new Date(2026, 10, 19));
    });

    test('counts business days after the start, through the end, and inverts addBusinessDays', () => {
        expect(countBusinessDays(new Date(2026, 10, 19), new Date(2026, 11, 3))).toBe(9);
        expect(countBusinessDays(new Date(2026, 11, 3), new Date(2026, 11, 3))).toBe(0);
    });
});
