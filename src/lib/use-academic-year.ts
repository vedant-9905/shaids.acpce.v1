'use client';

import { useSyncExternalStore } from 'react';
import {
    FIRST_COMMITTEE_START_YEAR,
    formatAcademicYear,
    getCurrentAcademicYear,
} from '@/lib/utils';

function subscribeToAcademicRollover(callback: () => void): () => void {
    if (typeof window === 'undefined') return () => {};
    const onFocusOrVisible = () => {
        if (document.visibilityState !== 'hidden') callback();
    };
    window.addEventListener('focus', onFocusOrVisible);
    document.addEventListener('visibilitychange', onFocusOrVisible);
    return () => {
        window.removeEventListener('focus', onFocusOrVisible);
        document.removeEventListener('visibilitychange', onFocusOrVisible);
    };
}

const getClientAcademicYear = () => getCurrentAcademicYear(new Date());
const getServerAcademicYear = () => formatAcademicYear(FIRST_COMMITTEE_START_YEAR);

/**
 * Hydration-safe hook returning the current academic year (e.g. '2026-27'),
 * rolling over automatically every June 1 to include the next academic cycle.
 */
export function useCurrentAcademicYear(): string {
    return useSyncExternalStore(
        subscribeToAcademicRollover,
        getClientAcademicYear,
        getServerAcademicYear
    );
}
