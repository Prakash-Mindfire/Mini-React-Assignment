/* eslint-disable @typescript-eslint/no-explicit-any */

import { renderHook, waitFor } from '@testing-library/react';
import { useFlights } from '@/features';
import * as flightsModule from '@/features';
import * as mapperModule from '@/features';
import * as fetchFlightsService from '@/features/flights/services/flightService';

jest.mock('@/features/flights/utils/flightMapper', () => ({
    mapAviationStackResponse: jest.fn(),
}));

describe('useFlights - API success', () => {
    beforeEach(() => {
        jest.mock('@/shared/utils/env', () => ({
            isMockEnabled: () => false,
        }));
    });

    it('loads flights successfully', async () => {
        const mockResponse = {
            data: [{ id: 1 }],
            pagination: { total: 1 },
        };

        const mappedFlights = [
            {
                flight: { iata: 'AI101', number: '101' },
            },
        ];

        jest.spyOn(fetchFlightsService, 'fetchFlightsService').mockResolvedValue(mockResponse as any);

        jest.spyOn(flightsModule, 'fetchFlightsService').mockResolvedValue(mockResponse as any);

        (mapperModule.mapAviationStackResponse as jest.Mock).mockReturnValue(mappedFlights as any);

        const { result } = renderHook(() =>
            useFlights({
                page: 1,
                status: '',
                flightDate: '',
                depAirport: '',
                arrAirport: '',
                airline: '',
            }),
        );

        await waitFor(() => {
            expect(result.current.loading).toBe(false);
        });

        expect(result.current.flights).toEqual(mappedFlights);
        expect(result.current.total).toBe(1);
        expect(result.current.error).toBeNull();
    });
});
