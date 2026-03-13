/* eslint-disable @typescript-eslint/no-explicit-any */
import { fetchFlightsService } from '@/features';
import { apiClient } from '@/shared';

jest.mock('@/shared/api/client', () => ({
    apiClient: {
        get: jest.fn(),
    },
}));

jest.mock('@/shared/utils/env', () => ({
    getAviationApiKey: () => 'TEST_API_KEY',
}));

describe('flightService', () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it('calls apiClient with correct params', async () => {
        const mockResponse = {
            data: { data: [], pagination: { total: 0 } },
        };

        (apiClient.get as jest.Mock).mockResolvedValue(mockResponse);

        const filters = {
            flight_status: 'scheduled',
            limit: 10,
        };

        const result = await fetchFlightsService(filters);

        expect(apiClient.get).toHaveBeenCalledWith('/flights', {
            params: {
                access_key: 'TEST_API_KEY',
                ...filters,
            },
        });

        expect(result).toEqual(mockResponse.data);
    });

    it('throws error when api call fails', async () => {
        (apiClient.get as jest.Mock).mockRejectedValue(new Error('Network error'));

        await expect(fetchFlightsService({} as any)).rejects.toThrow('Failed to fetch flights');
    });

    it('throws generic error for unknown error', async () => {
        (apiClient.get as jest.Mock).mockRejectedValue('unknown');

        await expect(fetchFlightsService({} as any)).rejects.toThrow('Unknown error occurred');
    });
});
