import { renderHook } from '@testing-library/react';
import { createRawFlight, defaultParams } from '../../../helpers';
import { mapAviationStackResponse, useFilteredFlights } from '@/features';

describe('useFilteredFlights', () => {
    const raw1 = createRawFlight({
        flight_status: 'scheduled',
        flight: { number: '202', iata: '6E202', icao: 'IGO202', codeshared: null },
        airline: { name: 'IndiGo', iata: '6E', icao: 'IGO' },
        departure: {
            airport: 'Delhi',
            iata: 'DEL',
            icao: 'VIDP',
            scheduled: '2026-02-10T08:00:00Z',
            estimated: null,
            actual: null,
            terminal: '3',
            gate: 'A1',
            delay: 0,
            timezone: 'Asia/Kolkata',
            estimated_runway: null,
            actual_runway: null,
        },
        arrival: {
            airport: 'Mumbai',
            iata: 'BOM',
            icao: 'VABB',
            scheduled: '2026-02-10T10:00:00Z',
            estimated: null,
            actual: null,
            terminal: '2',
            gate: 'B2',
            delay: 0,
            timezone: 'Asia/Kolkata',
            estimated_runway: null,
            actual_runway: null,
        },
    });

    const raw2 = createRawFlight({
        flight_status: 'active',
        flight: { number: '303', iata: 'AI303', icao: 'AIC303', codeshared: null },
        airline: { name: 'Air India', iata: 'AI', icao: 'AIC' },
        departure: {
            airport: 'Mumbai',
            iata: 'BOM',
            icao: 'VABB',
            scheduled: '2026-02-23T10:00:00Z',
            estimated: null,
            actual: null,
            terminal: '1',
            gate: 'C1',
            delay: 0,
            timezone: 'Asia/Kolkata',
            estimated_runway: null,
            actual_runway: null,
        },
        arrival: {
            airport: 'Delhi',
            iata: 'DEL',
            icao: 'VIDP',
            scheduled: '2026-02-23T12:00:00Z',
            estimated: null,
            actual: null,
            terminal: '3',
            gate: 'D1',
            delay: 0,
            timezone: 'Asia/Kolkata',
            estimated_runway: null,
            actual_runway: null,
        },
    });

    const flights = mapAviationStackResponse({ data: [raw1, raw2] });

    it('returns all flights when no filters applied', () => {
        const { result } = renderHook(() => useFilteredFlights({ ...defaultParams, flights }));
        expect(result.current).toHaveLength(2);
    });

    it('filters by searchTerm', () => {
        const { result } = renderHook(() => useFilteredFlights({ ...defaultParams, flights, searchTerm: 'indigo' }));
        expect(result.current).toHaveLength(1);
        expect(result.current[0].airline.name).toBe('IndiGo');
    });

    it('filters by status', () => {
        const { result } = renderHook(() => useFilteredFlights({ ...defaultParams, flights, status: 'active' }));
        expect(result.current).toHaveLength(1);
        expect(result.current[0].flight_status).toBe('active');
    });

    it('filters by statusFilters array', () => {
        const { result } = renderHook(() =>
            useFilteredFlights({ ...defaultParams, flights, statusFilters: ['scheduled'] }),
        );
        expect(result.current).toHaveLength(1);
        expect(result.current[0].flight_status).toBe('scheduled');
    });

    it('filters by airline', () => {
        const { result } = renderHook(() => useFilteredFlights({ ...defaultParams, flights, airline: 'IndiGo' }));
        expect(result.current).toHaveLength(1);
    });

    it('filters by flightDate', () => {
        const { result } = renderHook(() =>
            useFilteredFlights({ ...defaultParams, flights, flightDate: '2026-02-10' }),
        );
        expect(result.current).toHaveLength(1);
        expect(result.current[0].departure.iata).toBe('DEL');
    });

    it('filters by departure airport', () => {
        const { result } = renderHook(() => useFilteredFlights({ ...defaultParams, flights, depAirport: 'BOM' }));
        expect(result.current).toHaveLength(1);
    });

    it('filters by arrival airport', () => {
        const { result } = renderHook(() => useFilteredFlights({ ...defaultParams, flights, arrAirport: 'DEL' }));
        expect(result.current).toHaveLength(1);
    });

    it('applies multiple filters together', () => {
        const { result } = renderHook(() =>
            useFilteredFlights({
                ...defaultParams,
                flights,
                airline: 'IndiGo',
                status: 'scheduled',
                depAirport: 'DEL',
            }),
        );
        expect(result.current).toHaveLength(1);
        expect(result.current[0].airline.name).toBe('IndiGo');
    });
});
