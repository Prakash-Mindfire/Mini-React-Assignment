import { createContext, useContext, useEffect, useTranslation } from '@/deps';
import type { FavoritesContextType, AviationStackFlight } from '@/types';
import { useToast } from '@/shared';
import { useState } from 'react';

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider = ({ children }: { children: React.ReactNode }) => {
    const { t } = useTranslation();
    const [favorites, setFavorites] = useState<AviationStackFlight[]>([]);
    const { showToast } = useToast();

    useEffect(() => {
        try {
            const stored = localStorage.getItem('favorites');
            if (stored) {
                setFavorites(JSON.parse(stored));
            }
        } catch {
            setFavorites([]);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }, [favorites]);

    const toggleFavorite = (flight: AviationStackFlight) => {
        const flightId = flight?.flight?.iata;
        if (!flightId) return;

        const exists = favorites.some((f) => f.flight.iata === flightId);

        setFavorites((prev) => (exists ? prev.filter((f) => f.flight.iata !== flightId) : [...prev, flight]));

        showToast(exists ? t('favorite.favorite_removed') : t('Favorite.favorite_added'), exists ? 'error' : 'success');
    };

    const isFavorite = (flightIata: string) => favorites.some((f) => f.flight.iata === flightIata);

    return (
        <FavoritesContext.Provider value={{ favorites, toggleFavorite, isFavorite }}>
            {children}
        </FavoritesContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useFavorites = () => {
    const ctx = useContext(FavoritesContext);
    if (!ctx) {
        throw new Error('useFavorites must be used within FavoritesProvider');
    }
    return ctx;
};
