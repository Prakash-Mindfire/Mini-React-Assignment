/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import Favorites from '@/features/favourite/pages/Favorites';
import type { AviationStackFlight } from '@/types';

const mockFavorites: AviationStackFlight[] = [];
const mockUseFavorites = jest.fn(() => ({ favorites: mockFavorites }));

const makeFlight = (iata: string) =>
    ({
        flight: { iata, number: '101', icao: 'XXX', codeshared: null, display_number: iata },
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
    }) as any;

jest.mock('@/features/favourite/context/FavoritesContext', () => ({
    useFavorites: () => mockUseFavorites(),
}));

jest.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => {
            const map: Record<string, string> = {
                'favorite.title': 'Favorite Flights',
                'favorite.no_favorite_flights_yet': 'No favorite flights yet.',
            };
            return map[key] ?? key;
        },
    }),
}));

jest.mock('@/features/flights', () => ({
    FlightList: ({ flights }: { flights: AviationStackFlight[] }) => (
        <div data-testid="flight-list" data-count={flights.length} />
    ),
}));

jest.mock('react-icons/md', () => ({
    MdFavorite: () => <span data-testid="favorite-icon" />,
}));

describe('Favorites', () => {
    it('renders the page title', () => {
        mockUseFavorites.mockReturnValue({ favorites: [] });
        render(<Favorites />);
        expect(screen.getByText('Favorite Flights')).toBeInTheDocument();
    });

    it('renders the favorite icon', () => {
        mockUseFavorites.mockReturnValue({ favorites: [] });
        render(<Favorites />);
        expect(screen.getByTestId('favorite-icon')).toBeInTheDocument();
    });

    it('shows empty state message when no favorites', () => {
        mockUseFavorites.mockReturnValue({ favorites: [] });
        render(<Favorites />);
        expect(screen.getByText('No favorite flights yet.')).toBeInTheDocument();
    });

    it('does not render FlightList when favorites are empty', () => {
        mockUseFavorites.mockReturnValue({ favorites: [] });
        render(<Favorites />);
        expect(screen.queryByTestId('flight-list')).not.toBeInTheDocument();
    });

    it('renders FlightList when favorites exist', () => {
        mockUseFavorites.mockReturnValue({ favorites: [makeFlight('AI101')] });
        render(<Favorites />);
        expect(screen.getByTestId('flight-list')).toBeInTheDocument();
    });

    it('does not show empty state message when favorites exist', () => {
        mockUseFavorites.mockReturnValue({ favorites: [makeFlight('AI101')] });
        render(<Favorites />);
        expect(screen.queryByText('No favorite flights yet.')).not.toBeInTheDocument();
    });

    it('passes all favorites to FlightList', () => {
        const flights = [makeFlight('AI101'), makeFlight('6E202'), makeFlight('SG303')];
        mockUseFavorites.mockReturnValue({ favorites: flights });
        render(<Favorites />);

        expect(screen.getByTestId('flight-list').getAttribute('data-count')).toBe('3');
    });
});
