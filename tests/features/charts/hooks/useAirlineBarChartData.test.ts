import { mapAviationStackResponse } from '@/features';
import { useAirlineChartData } from '@/features/charts/hooks/useAirlineBarChartData';
import { renderHook } from '@testing-library/react';
import { createRawFlight } from '../../../helpers';

function createMappedFlight(overrides = {}) {
    const raw = createRawFlight(overrides);
    return mapAviationStackResponse({ data: [raw] })[0];
}

describe('useAirlineChartData', () => {
    it('groups flights by airline name', () => {
        const flights = [
            createMappedFlight({
                airline: { name: 'IndiGo', iata: '6E', icao: 'IGO' },
            }),
            createMappedFlight({
                airline: { name: 'IndiGo', iata: '6E', icao: 'IGO' },
            }),
            createMappedFlight({
                airline: { name: 'Air India', iata: 'AI', icao: 'AIC' },
            }),
        ];

        const { result } = renderHook(() => useAirlineChartData(flights));

        expect(result.current).toEqual([
            { name: 'IndiGo', count: 2 },
            { name: 'Air India', count: 1 },
        ]);
    });

    it('ignores flights without airline name', () => {
        const flights = [
            createMappedFlight({
                airline: { name: '', iata: 'XX', icao: 'XXX' },
            }),
        ];

        const { result } = renderHook(() => useAirlineChartData(flights));

        expect(result.current).toEqual([]);
    });

    it('returns empty array for empty flights', () => {
        const { result } = renderHook(() => useAirlineChartData([]));

        expect(result.current).toEqual([]);
    });
});
