import { renderHook, waitFor } from '@testing-library/react';
import { useFlights } from '@/features';
import type { AviationStackFlight, AviationStackResponse } from '@/types';
import type { RawFlightData } from '@/features';
import { createRawFlight } from '../../../helpers';

// ── Types ────────────────────────────────────────────────────────────────────

type UseFlightsParams = Parameters<typeof useFlights>[0];

// ── Mocks ────────────────────────────────────────────────────────────────────

const mockGetUseMock = jest.fn<boolean, []>();
const mockLoadMockFlights = jest.fn<Promise<AviationStackResponse<RawFlightData>>, []>();
const mockFetchFlightsService = jest.fn<Promise<AviationStackResponse<RawFlightData>>, []>();
const mockMapAviationStackResponse = jest.fn<AviationStackFlight[], [{ data?: RawFlightData[] } | null | undefined]>();

jest.mock('@/shared/utils/env', () => ({
    getUseMock: () => mockGetUseMock(),
}));

jest.mock('@/features/flights/utils/flightMapper', () => ({
    loadMockFlights: () => mockLoadMockFlights(),
    mapAviationStackResponse: (r: { data?: RawFlightData[] } | null | undefined) => mockMapAviationStackResponse(r),
}));

jest.mock('@/features/flights/services', () => ({
    fetchFlightsService: () => mockFetchFlightsService(),
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

const defaultParams: UseFlightsParams = {
    page: 1,
    status: '',
    flightDate: '',
    depAirport: '',
    arrAirport: '',
    airline: '',
};

const makeMappedFlight = (iata: string): AviationStackFlight =>
    ({
        flight: { iata, number: '101', icao: '', codeshared: null, display_number: iata },
        airline: { name: 'Air India', iata: 'AI', icao: 'AIC' },
        flight_status: 'scheduled',
        flight_date: '2026-02-10',
        departure: { iata: 'DEL', airport: 'Delhi', scheduled: '2026-02-10T08:00:00Z' },
        arrival: { iata: 'BOM', airport: 'Mumbai', scheduled: '2026-02-10T10:00:00Z' },
        aircraft: null,
        live: null,
        computed: {
            route: 'DEL → BOM',
            duration_minutes: 120,
            total_delay: 0,
            is_active: false,
            is_scheduled: true,
            is_canceled: false,
        },
    }) as AviationStackFlight;

const mockResponse = (flights: RawFlightData[], total?: number): AviationStackResponse<RawFlightData> => ({
    data: flights,
    pagination: { limit: 100, offset: 0, count: flights.length, total: total ?? flights.length },
});

// ── Tests ────────────────────────────────────────────────────────────────────

describe('useFlights', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockGetUseMock.mockReturnValue(false);
        mockMapAviationStackResponse.mockReturnValue([]);
    });

    it('initializes with loading=false, empty flights and no error', () => {
        mockFetchFlightsService.mockResolvedValue(mockResponse([]));
        const { result } = renderHook(() => useFlights(defaultParams));

        expect(result.current.flights).toEqual([]);
        expect(result.current.total).toBe(0);
        expect(result.current.error).toBeNull();
    });

    it('sets loading=true while fetching', async () => {
        let resolve!: (v: AviationStackResponse<RawFlightData>) => void;
        mockFetchFlightsService.mockReturnValue(
            new Promise<AviationStackResponse<RawFlightData>>((r) => {
                resolve = r;
            }),
        );

        const { result } = renderHook(() => useFlights(defaultParams));
        expect(result.current.loading).toBe(true);

        resolve(mockResponse([]));
        await waitFor(() => expect(result.current.loading).toBe(false));
    });

    it('loads flights from API when USE_MOCK is false', async () => {
        const raw = createRawFlight();
        const mapped = makeMappedFlight('AI101');

        mockFetchFlightsService.mockResolvedValue(mockResponse([raw], 1));
        mockMapAviationStackResponse.mockReturnValue([mapped]);

        const { result } = renderHook(() => useFlights(defaultParams));

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.flights).toEqual([mapped]);
        expect(result.current.total).toBe(1);
        expect(result.current.error).toBeNull();
    });

    it('loads flights from mock data when USE_MOCK is true', async () => {
        const raw = createRawFlight();
        const mapped = makeMappedFlight('AI101');

        mockGetUseMock.mockReturnValue(true);
        mockLoadMockFlights.mockResolvedValue(mockResponse([raw], 1));
        mockMapAviationStackResponse.mockReturnValue([mapped]);

        const { result } = renderHook(() => useFlights(defaultParams));

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.flights).toEqual([mapped]);
        expect(result.current.total).toBe(1);
        expect(mockFetchFlightsService).not.toHaveBeenCalled();
    });

    it('uses pagination total from response', async () => {
        const raw = createRawFlight();
        mockFetchFlightsService.mockResolvedValue(mockResponse([raw], 250));
        mockMapAviationStackResponse.mockReturnValue([makeMappedFlight('AI101')]);

        const { result } = renderHook(() => useFlights(defaultParams));

        await waitFor(() => expect(result.current.loading).toBe(false));
        expect(result.current.total).toBe(250);
    });

    it('sets error on fetch failure', async () => {
        mockFetchFlightsService.mockRejectedValue(new Error('Network error'));

        const { result } = renderHook(() => useFlights(defaultParams));

        await waitFor(() => expect(result.current.loading).toBe(false));

        expect(result.current.error).toBe('Failed to load flights');
        expect(result.current.flights).toEqual([]);
    });

    it('clears error on successful refetch', async () => {
        mockFetchFlightsService.mockRejectedValueOnce(new Error('fail')).mockResolvedValueOnce(mockResponse([]));

        const { result, rerender } = renderHook((params: UseFlightsParams) => useFlights(params), {
            initialProps: defaultParams,
        });

        await waitFor(() => expect(result.current.error).toBe('Failed to load flights'));

        rerender({ ...defaultParams, page: 2 });

        await waitFor(() => expect(result.current.error).toBeNull());
    });

    it('refetches when page changes', async () => {
        mockFetchFlightsService.mockResolvedValue(mockResponse([]));

        const { rerender } = renderHook((params: UseFlightsParams) => useFlights(params), {
            initialProps: defaultParams,
        });

        await waitFor(() => expect(mockFetchFlightsService).toHaveBeenCalledTimes(1));

        rerender({ ...defaultParams, page: 2 });

        await waitFor(() => expect(mockFetchFlightsService).toHaveBeenCalledTimes(2));
    });

    it('refetches when status filter changes', async () => {
        mockFetchFlightsService.mockResolvedValue(mockResponse([]));

        const { rerender } = renderHook((params: UseFlightsParams) => useFlights(params), {
            initialProps: defaultParams,
        });

        await waitFor(() => expect(mockFetchFlightsService).toHaveBeenCalledTimes(1));

        rerender({ ...defaultParams, status: 'active' });

        await waitFor(() => expect(mockFetchFlightsService).toHaveBeenCalledTimes(2));
    });
});
