import { useAirportLists } from '@/features';
import type { AviationStackFlight } from '@/types';
import { renderHook } from '@testing-library/react';

describe('useAirportLists', () => {
    const createFlight = (departureIata?: string, arrivalIata?: string): AviationStackFlight =>
        ({
            departure: { iata: departureIata },
            arrival: { iata: arrivalIata },
        }) as AviationStackFlight;

    it('returns unique departure airports', () => {
        const flights = [createFlight('DEL', 'BOM'), createFlight('DEL', 'BLR'), createFlight('BOM', 'DEL')];

        const { result } = renderHook(() => useAirportLists(flights));

        expect(result.current.departureAirports).toEqual(['DEL', 'BOM']);
    });

    it('returns unique arrival airports', () => {
        const flights = [createFlight('DEL', 'BOM'), createFlight('BLR', 'BOM'), createFlight('CCU', 'DEL')];

        const { result } = renderHook(() => useAirportLists(flights));

        expect(result.current.arrivalAirports).toEqual(['BOM', 'DEL']);
    });

    it('filters out falsy airport codes', () => {
        const flights = [
            createFlight('DEL', 'BOM'),
            createFlight(undefined, 'BLR'),
            createFlight('CCU', undefined),
            createFlight('', ''),
        ];

        const { result } = renderHook(() => useAirportLists(flights));

        expect(result.current.departureAirports).toEqual(['DEL', 'CCU']);
        expect(result.current.arrivalAirports).toEqual(['BOM', 'BLR']);
    });

    it('returns empty arrays when flights list is empty', () => {
        const { result } = renderHook(() => useAirportLists([]));

        expect(result.current.departureAirports).toEqual([]);
        expect(result.current.arrivalAirports).toEqual([]);
    });
});
