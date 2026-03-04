import type { RawFlightData } from '@/features';

export function createRawFlight(overrides: Partial<RawFlightData> = {}): RawFlightData {
    return {
        flight_date: '2026-02-23',
        flight_status: 'scheduled',

        airline: {
            name: 'Air India',
            iata: 'AI',
            icao: 'AIC',
        },

        aircraft: null,
        live: null,

        flight: {
            number: '101',
            iata: 'AI101',
            icao: 'AIC101',
            codeshared: null,
        },

        departure: {
            airport: 'Delhi',
            iata: 'DEL',
            icao: 'VIDP',
            scheduled: '2026-02-23T10:00:00Z',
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
            scheduled: '2026-02-23T12:00:00Z',
            estimated: null,
            actual: null,
            terminal: '2',
            gate: 'B2',
            delay: 0,
            timezone: 'Asia/Kolkata',
            estimated_runway: null,
            actual_runway: null,
        },

        ...overrides,
    };
}
