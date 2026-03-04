import type { AviationStackFlight } from '@/types';

export const createFlight = (overrides?: Partial<AviationStackFlight>): AviationStackFlight =>
    ({
        flight: { iata: 'AI101', number: '101' },
        airline: { name: 'Air India' },
        flight_status: 'scheduled',
        departure: {
            airport: 'Delhi',
            iata: 'DEL',
            scheduled: '2026-02-10T08:00:00+00:00',
        },
        arrival: {
            airport: 'Mumbai',
            iata: 'BOM',
        },
        ...overrides,
    }) as AviationStackFlight;

export const defaultParams = {
    flights: [] as AviationStackFlight[],
    searchTerm: '',
    status: '',
    statusFilters: [],
    airline: '',
    flightDate: '',
    depAirport: '',
    arrAirport: '',
};
