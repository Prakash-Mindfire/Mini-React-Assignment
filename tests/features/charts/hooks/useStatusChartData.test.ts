import { STATUSES } from '@/constants';
import { mapAviationStackResponse } from '@/features';
import { useStatusChartData } from '@/features/charts/hooks/useStatusChartData';
import { renderHook } from '@testing-library/react';
import { createRawFlight } from '../../../helpers';

function createMappedFlight(overrides = {}) {
    const raw = createRawFlight(overrides);
    return mapAviationStackResponse({ data: [raw] })[0];
}

describe('useStatusChartData', () => {
    it('counts all statuses correctly', () => {
        const flights = [
            createMappedFlight({ flight_status: 'active' }),
            createMappedFlight({ flight_status: 'active' }),
            createMappedFlight({ flight_status: 'cancelled' }),
        ];

        const { result } = renderHook(() => useStatusChartData(flights, STATUSES));

        expect(result.current.statusCounts.active).toBe(2);
        expect(result.current.statusCounts.cancelled).toBe(1);
    });

    it('filters data based on selectedStatuses', () => {
        const flights = [
            createMappedFlight({ flight_status: 'active' }),
            createMappedFlight({ flight_status: 'cancelled' }),
        ];

        const { result } = renderHook(() => useStatusChartData(flights, ['active']));

        expect(result.current.data).toEqual([{ name: 'active', value: 1 }]);
    });

    it('removes zero-value statuses from data', () => {
        const flights = [createMappedFlight({ flight_status: 'active' })];

        const { result } = renderHook(() => useStatusChartData(flights, ['active', 'cancelled']));

        expect(result.current.data).toEqual([{ name: 'active', value: 1 }]);
    });

    it('returns zero counts for empty flights', () => {
        const { result } = renderHook(() => useStatusChartData([], STATUSES));

        STATUSES.forEach((status) => {
            expect(result.current.statusCounts[status]).toBe(0);
        });

        expect(result.current.data).toEqual([]);
    });
});
