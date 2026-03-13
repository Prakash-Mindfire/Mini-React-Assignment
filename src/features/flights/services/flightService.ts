import type { FlightFilters, AviationStackFlight, AviationStackResponse } from '@/types';
import { getAviationApiKey } from '@/shared/utils/env';
import { apiClient } from '@/shared';
import i18n from '@/i18n';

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
            throw new Error(i18n.t('flight.failed_fetch'));
        }
        throw new Error(i18n.t('unknown_error'));
    }
}
