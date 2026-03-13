import type { AviationStackFlight } from './flight.types';

export type FavoritesContextType = {
    favorites: AviationStackFlight[];
    toggleFavorite: (flight: AviationStackFlight) => void;
    isFavorite: (flightIata: string) => boolean;
};
