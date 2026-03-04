/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, fireEvent } from '@testing-library/react';
import FlightCard from '@/features/flights/component/FlightCard';
import { mapAviationStackResponse } from '@/features/flights/utils/flightMapper';
import { createRawFlight } from '../../../helpers';

const mockToggleFavorite = jest.fn();
const mockIsFavorite = jest.fn(() => false);

jest.mock('@/features/favourite', () => ({
    useFavorites: () => ({
        toggleFavorite: mockToggleFavorite,
        isFavorite: mockIsFavorite,
    }),
}));

jest.mock('@/shared', () => ({
    AirlineLogo: ({ name }: any) => <span data-testid="airline-logo">{name}</span>,
    formatFlightDate: (date: string) => date,
}));

jest.mock('@/deps', () => ({
    ...jest.requireActual('@/deps'),
    useState: jest.requireActual('react').useState,
    FaRegCalendarAlt: () => <span data-testid="calendar-icon" />,
    Link: ({ to, children, state }: any) => (
        <a href={to} data-testid="flight-link" data-state={JSON.stringify(state)}>
            {children}
        </a>
    ),
    MdFavorite: () => <span data-testid="fav-filled" />,
    MdFavoriteBorder: () => <span data-testid="fav-border" />,
}));

jest.mock('@/features/flights/component/FlightDetailsModal', () => ({
    __esModule: true,
    default: ({ isOpen }: any) => (isOpen ? <div data-testid="modal" /> : null),
}));

const flight = mapAviationStackResponse({
    data: [
        createRawFlight({
            flight_status: 'scheduled',
            flight: { number: '101', iata: 'AI101', icao: 'AIC101', codeshared: null },
            airline: { name: 'Air India', iata: 'AI', icao: 'AIC' },
            departure: {
                ...createRawFlight().departure,
                scheduled: '2026-02-10T08:00:00Z',
                delay: 15,
            },
            arrival: {
                ...createRawFlight().arrival,
                scheduled: '2026-02-10T10:00:00Z',
            },
        }),
    ],
})[0];

describe('FlightCard', () => {
    beforeEach(() => {
        mockToggleFavorite.mockClear();
        mockIsFavorite.mockReturnValue(false);
    });

    it('renders airline name and flight IATA', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText(/Air India \(AI101\)/)).toBeInTheDocument();
    });

    it('renders airline logo', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByTestId('airline-logo')).toBeInTheDocument();
    });

    it('renders flight status badge', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText('scheduled')).toBeInTheDocument();
    });

    it('renders departure and arrival route', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText(/DEL.*BOM/)).toBeInTheDocument();
    });

    it('renders departure date', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText(/2026-02-10/)).toBeInTheDocument();
    });

    it('renders departure time', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText(/Departure:/)).toBeInTheDocument();
    });

    it('renders arrival time', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText(/Arrival:/)).toBeInTheDocument();
    });

    it('renders delay when present', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.getByText(/Delay: 15 mins/)).toBeInTheDocument();
    });

    it('does not render delay when absent', () => {
        const noDelay = mapAviationStackResponse({
            data: [createRawFlight({ departure: { ...createRawFlight().departure, delay: 0 } })],
        })[0];
        render(<FlightCard flight={noDelay} />);
        expect(screen.queryByText(/Delay:/)).not.toBeInTheDocument();
    });

    it('renders View Details link with correct href', () => {
        render(<FlightCard flight={flight} />);
        const link = screen.getByTestId('flight-link');
        expect(link).toHaveAttribute('href', `/flight/AI101/${flight.flight_date}`);
    });

    it('renders unfilled favorite icon when not favorited', () => {
        mockIsFavorite.mockReturnValue(false);
        render(<FlightCard flight={flight} />);
        expect(screen.getByTestId('fav-border')).toBeInTheDocument();
        expect(screen.queryByTestId('fav-filled')).not.toBeInTheDocument();
    });

    it('renders filled favorite icon when favorited', () => {
        mockIsFavorite.mockReturnValue(true);
        render(<FlightCard flight={flight} />);
        expect(screen.getByTestId('fav-filled')).toBeInTheDocument();
        expect(screen.queryByTestId('fav-border')).not.toBeInTheDocument();
    });

    it('calls toggleFavorite when favorite button is clicked', () => {
        render(<FlightCard flight={flight} />);
        fireEvent.click(screen.getByRole('button', { name: 'Toggle favorite' }));
        expect(mockToggleFavorite).toHaveBeenCalledWith(flight);
    });

    it('does not open modal on favorite button click (stopPropagation)', () => {
        render(<FlightCard flight={flight} />);
        fireEvent.click(screen.getByRole('button', { name: 'Toggle favorite' }));
        expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
    });

    it('opens modal when card is clicked', () => {
        render(<FlightCard flight={flight} />);
        fireEvent.click(screen.getByText(/Air India \(AI101\)/));
        expect(screen.getByTestId('modal')).toBeInTheDocument();
    });

    it('modal is closed by default', () => {
        render(<FlightCard flight={flight} />);
        expect(screen.queryByTestId('modal')).not.toBeInTheDocument();
    });
});
