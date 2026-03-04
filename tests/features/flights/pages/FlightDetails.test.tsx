/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import FlightDetails from '@/features/flights/pages/FlightDetails';
import { mapAviationStackResponse } from '@/features';
import { createRawFlight } from '../../../helpers';

jest.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => {
            const map: Record<string, string> = {
                'flight.back': 'Back',
                'flight.no_flights': 'Flight data not available. Please return to dashboard.',
                'dashboard.flight_status': 'Flight Status',
                'dashboard.flight_date': 'Flight Date',
                'status.title': 'Status',
            };
            return map[key] ?? key;
        },
    }),
}));

jest.mock('react-icons/fi', () => ({
    FiArrowLeft: () => <span data-testid="back-icon" />,
}));

jest.mock('@/shared', () => ({
    AirlineLogo: ({ name }: any) => <span data-testid="airline-logo">{name}</span>,
    FlightTimeline: ({ departure, arrival }: any) => (
        <span data-testid="flight-timeline">
            {departure} → {arrival}
        </span>
    ),
    StatusBadge: ({ status }: any) => <span data-testid="status-badge">{status}</span>,
    StatusTimeline: ({ status }: any) => <span data-testid="status-timeline">{status}</span>,
    InfoCard: ({ title, rows, children }: any) => (
        <div data-testid={`info-card-${title.toLowerCase().replace(/\s/g, '-')}`}>
            <strong>{title}</strong>
            {rows?.map((r: any, i: number) => (
                <span key={i}>
                    {r.label}: {r.value}
                </span>
            ))}
            {children}
        </div>
    ),
    MapPlaceholder: () => <div data-testid="map-placeholder" />,
}));

jest.mock('@/features/comments', () => ({
    CommentBox: ({ flightIata, flightDate }: any) => (
        <div data-testid="comment-box" data-iata={flightIata} data-date={flightDate} />
    ),
    CommentsList: ({ flightIata, flightDate }: any) => (
        <div data-testid="comments-list" data-iata={flightIata} data-date={flightDate} />
    ),
}));

jest.mock('@/assets/css/FlightDetails.css', () => ({}));
jest.mock('@/assets/css/InfoCard.css', () => ({}));

const flight = mapAviationStackResponse({
    data: [
        createRawFlight({
            flight_status: 'active',
            flight: { number: '101', iata: 'AI101', icao: 'AIC101', codeshared: null },
            airline: { name: 'Air India', iata: 'AI', icao: 'AIC' },
            departure: {
                ...createRawFlight().departure,
                airport: 'Delhi',
                iata: 'DEL',
                scheduled: '2026-02-10T08:00:00Z',
                terminal: '3',
                gate: 'A1',
                delay: 10,
            },
            arrival: {
                ...createRawFlight().arrival,
                airport: 'Mumbai',
                iata: 'BOM',
                scheduled: '2026-02-10T10:00:00Z',
                terminal: '2',
                gate: 'B2',
            },
        }),
    ],
})[0];

const renderWithState = (state?: any) =>
    render(
        <MemoryRouter initialEntries={[{ pathname: '/flight/AI101/2026-02-10', state }]}>
            <Routes>
                <Route path="/flight/:iata/:date" element={<FlightDetails />} />
            </Routes>
        </MemoryRouter>,
    );

describe('FlightDetails', () => {
    it('renders no-flight fallback when state is missing', () => {
        renderWithState(undefined);
        expect(screen.getByText('Flight data not available. Please return to dashboard.')).toBeInTheDocument();
    });

    it('renders Back link in fallback state', () => {
        renderWithState(undefined);
        expect(screen.getByText(/Back/)).toBeInTheDocument();
    });

    it('renders airline name and flight IATA', () => {
        renderWithState({ flight });
        expect(screen.getByText(/Air India \(AI101\)/)).toBeInTheDocument();
    });

    it('renders airline logo', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('airline-logo')).toBeInTheDocument();
    });

    it('renders flight timeline with correct route', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('flight-timeline')).toHaveTextContent('DEL → BOM');
    });

    it('renders status badge', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('status-badge')).toHaveTextContent('active');
    });

    it('renders status timeline', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('status-timeline')).toBeInTheDocument();
    });

    it('renders departure info card', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('info-card-departure')).toBeInTheDocument();
        expect(screen.getByText(/Airport: Delhi/)).toBeInTheDocument();
    });

    it('renders arrival info card', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('info-card-arrival')).toBeInTheDocument();
        expect(screen.getByText(/Airport: Mumbai/)).toBeInTheDocument();
    });

    it('renders airline info card', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('info-card-airline')).toBeInTheDocument();
        expect(screen.getByText(/Name: Air India/)).toBeInTheDocument();
    });

    it('renders map placeholder', () => {
        renderWithState({ flight });
        expect(screen.getByTestId('map-placeholder')).toBeInTheDocument();
    });

    it('renders CommentBox with correct props', () => {
        renderWithState({ flight });
        const box = screen.getByTestId('comment-box');
        expect(box).toHaveAttribute('data-iata', 'AI101');
        expect(box).toHaveAttribute('data-date', flight.flight_date);
    });

    it('renders CommentsList with correct props', () => {
        renderWithState({ flight });
        const list = screen.getByTestId('comments-list');
        expect(list).toHaveAttribute('data-iata', 'AI101');
        expect(list).toHaveAttribute('data-date', flight.flight_date);
    });

    it('renders Back link when flight is present', () => {
        renderWithState({ flight });
        expect(screen.getByText(/Back/)).toBeInTheDocument();
    });
});
