/* eslint-disable @typescript-eslint/no-explicit-any */

import { mapAviationStackResponse } from '@/features';
import { useFlightsTimelineData } from '@/features/charts/hooks/useFlightTimelineData';
import { renderHook } from '@testing-library/react';
import { createRawFlight } from '../../../helpers';

function createMappedFlight(overrides = {}) {
    const raw = createRawFlight(overrides);
    return mapAviationStackResponse({ data: [raw] })[0];
}

describe('useFlightsTimelineData', () => {
    it('groups flights by departure hour', () => {
        const flights = [
            createMappedFlight({
                departure: {
                    ...createRawFlight().departure,
                    scheduled: '2026-02-23T10:15:00Z',
                },
            }),
            createMappedFlight({
                departure: {
                    ...createRawFlight().departure,
                    scheduled: '2026-02-23T10:45:00Z',
                },
            }),
            createMappedFlight({
                departure: {
                    ...createRawFlight().departure,
                    scheduled: '2026-02-23T12:00:00Z',
                },
            }),
        ];

        const { result } = renderHook(() => useFlightsTimelineData(flights));

        expect(result.current).toEqual([
            { hour: '10', count: 2 },
            { hour: '12', count: 1 },
        ]);
    });

    it('sorts hours in ascending order', () => {
        const flights = [
            createMappedFlight({
                departure: {
                    ...createRawFlight().departure,
                    scheduled: '2026-02-23T18:00:00Z',
                },
            }),
            createMappedFlight({
                departure: {
                    ...createRawFlight().departure,
                    scheduled: '2026-02-23T08:00:00Z',
                },
            }),
        ];

        const { result } = renderHook(() => useFlightsTimelineData(flights));

        expect(result.current).toEqual([
            { hour: '08', count: 1 },
            { hour: '18', count: 1 },
        ]);
    });

    it('ignores flights without scheduled time', () => {
        const flights = [
            createMappedFlight({
                departure: {
                    ...createRawFlight().departure,
                    scheduled: undefined as any,
                },
            }),
        ];

        const { result } = renderHook(() => useFlightsTimelineData(flights));

        expect(result.current).toEqual([]);
    });

    it('returns empty array for empty flights', () => {
        const { result } = renderHook(() => useFlightsTimelineData([]));

        expect(result.current).toEqual([]);
    });
});
