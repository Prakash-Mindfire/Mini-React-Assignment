import { AIRHEX_LOGO_BASE_URL, AIRLINE_LOGO_SIZE, AIRLINE_LOGO_STYLE, AIRLINE_LOGO_FORMAT } from '@/constants';

export const getAirlineLogoUrl = (iata?: string) => {
    if (!iata) return null;

    const code = iata.toUpperCase();

    return `${AIRHEX_LOGO_BASE_URL}/airlines_${code}_${AIRLINE_LOGO_SIZE}_${AIRLINE_LOGO_STYLE}.${AIRLINE_LOGO_FORMAT}`;
};
