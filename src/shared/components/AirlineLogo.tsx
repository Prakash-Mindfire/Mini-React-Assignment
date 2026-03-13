import type { AirlineLogoProp } from '@/types';
import { getAirlineLogoUrl } from '@/shared/utils/getAirlineLogoUrl';
import { AIRLINE_FALLBACK_IMAGES } from '@/constants';
import { useTheme } from '../context';

export function AirlineLogo({ iata = '', name }: Readonly<AirlineLogoProp>) {
    const { dark } = useTheme();

    const logoUrl = getAirlineLogoUrl(iata);

    const fallbackImage = dark ? AIRLINE_FALLBACK_IMAGES.dark : AIRLINE_FALLBACK_IMAGES.light;

    return (
        <img
            className="airline-logo"
            src={logoUrl ?? fallbackImage}
            alt={name || 'Airline logo'}
            loading="lazy"
            onError={(e) => {
                e.currentTarget.src = fallbackImage;
            }}
        />
    );
}
