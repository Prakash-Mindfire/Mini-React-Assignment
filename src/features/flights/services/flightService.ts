import type { FlightFilters, AviationStackFlight, AviationStackResponse } from '@/types';
import { getAviationApiKey } from '@/shared/utils/env';
import { apiClient } from '@/shared';

const API_KEY = getAviationApiKey();

export async function fetchFlightsService(filters: FlightFilters): Promise<AviationStackResponse<AviationStackFlight>> {
    try {
        const response = await apiClient.get('/flights', {
            params: {
                access_key: API_KEY,
                ...filters,
            },
        });

        return response.data;
    } catch (error) {
        if (error instanceof Error) {
            throw new Error('Failed to fetch flights');
        }
        throw new Error('Unknown error occurred');
    }
}
