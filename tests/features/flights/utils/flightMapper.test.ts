/* eslint-disable @typescript-eslint/no-explicit-any */
import { FlightDataTransformers, mapAviationStackResponse } from '@/features';
import { createRawFlight } from '../../../helpers/createRawFlight';

describe('mapAviationStackResponse', () => {
    it('returns empty array for invalid response', () => {
        expect(mapAviationStackResponse(null)).toEqual([]);
        expect(mapAviationStackResponse(undefined)).toEqual([]);
        expect(mapAviationStackResponse({})).toEqual([]);
    });

    it('maps valid flights correctly', () => {
        const raw = createRawFlight();
        const result = mapAviationStackResponse({ data: [raw] });

        expect(result).toHaveLength(1);

        const flight = result[0];

        expect(flight.flight.display_number).toBe('AI101');
        expect(flight.computed.route).toBe('DEL → BOM');
        expect(flight.computed.duration_minutes).toBe(120);
        expect(flight.departure.is_delayed).toBe(false);
    });

    it('normalizes unknown status to scheduled', () => {
        const raw = createRawFlight({
            flight_status: 'random_status' as any,
        });

        const result = mapAviationStackResponse({ data: [raw] });

        expect(result[0].flight_status).toBe('scheduled');
    });

    it('marks departure as delayed', () => {
        const raw = createRawFlight({
            departure: {
                ...createRawFlight().departure,
                delay: 25,
            },
        });

        const result = mapAviationStackResponse({ data: [raw] });

        expect(result[0].departure.is_delayed).toBe(true);
        expect(result[0].computed.total_delay).toBe(25);
    });

    it('does not return negative duration', () => {
        const raw = createRawFlight({
            departure: {
                ...createRawFlight().departure,
                scheduled: '2026-02-23T12:00:00Z',
            },
            arrival: {
                ...createRawFlight().arrival,
                scheduled: '2026-02-23T10:00:00Z',
            },
        });

        const result = mapAviationStackResponse({ data: [raw] });

        expect(result[0].computed.duration_minutes).toBe(0);
    });

    it('transforms for delay pie chart', () => {
        const raw = createRawFlight({
            departure: {
                ...createRawFlight().departure,
                delay: 30,
            },
        });

        const flights = mapAviationStackResponse({ data: [raw] });

        const result = FlightDataTransformers.forDelayPieChart(flights);

        expect(result).toEqual([{ label: 'AI101', value: 30 }]);
    });

    it('groups flights by status', () => {
        const f1 = createRawFlight({ flight_status: 'active' });
        const f2 = createRawFlight({ flight_status: 'active' });
        const f3 = createRawFlight({ flight_status: 'cancelled' });

        const flights = mapAviationStackResponse({
            data: [f1, f2, f3],
        });

        const result = FlightDataTransformers.forStatusBarChart(flights);

        expect(result).toContainEqual({ status: 'active', count: 2 });
        expect(result).toContainEqual({ status: 'cancelled', count: 1 });
    });

    it('transforms for map visualization', () => {
        const raw = createRawFlight();
        const flights = mapAviationStackResponse({ data: [raw] });

        const result = FlightDataTransformers.forMapVisualization(flights);

        expect(result).toEqual([
            {
                route: 'DEL → BOM',
                from: 'DEL',
                to: 'BOM',
            },
        ]);
    });
});
