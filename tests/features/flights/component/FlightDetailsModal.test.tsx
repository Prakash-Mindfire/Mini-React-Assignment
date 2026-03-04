/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, fireEvent } from '@testing-library/react';
import FlightDetailsModal from '@/features/flights/component/FlightDetailsModal';
import { mapAviationStackResponse } from '@/features';
import { createRawFlight } from '../../../helpers';

jest.mock('@/shared', () => ({
    AirlineLogo: ({ name }: any) => <span data-testid="airline-logo">{name}</span>,
    formatFlightDate: (date: string) => date,
}));

jest.mock('@/shared/utils/date', () => ({
    formatFlightDate: (date: string) => date,
}));

jest.mock('react-icons/fa', () => ({
    FaRegCalendarAlt: () => <span data-testid="calendar-icon" />,
}));

jest.mock('@/features', () => ({
    ...jest.requireActual('@/features'),
    CommentBox: ({ flightIata, flightDate }: any) => (
        <div data-testid="comment-box" data-iata={flightIata} data-date={flightDate} />
    ),
    CommentsList: ({ flightIata, flightDate }: any) => (
        <div data-testid="comments-list" data-iata={flightIata} data-date={flightDate} />
    ),
}));

jest.mock('@/assets/css/modal.css', () => ({}));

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
            },
            arrival: {
                ...createRawFlight().arrival,
                airport: 'Mumbai',
                iata: 'BOM',
                scheduled: '2026-02-10T10:00:00Z',
            },
        }),
    ],
})[0];

const defaultProps = {
    flight,
    isOpen: true,
    onClose: jest.fn(),
};

describe('FlightDetailsModal', () => {
    beforeEach(() => {
        defaultProps.onClose = jest.fn();
    });

    it('renders nothing when isOpen is false', () => {
        render(<FlightDetailsModal {...defaultProps} isOpen={false} />);
        expect(screen.queryByText(/Air India/)).not.toBeInTheDocument();
    });

    it('renders modal when isOpen is true', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getByText(/Air India \(AI101\)/)).toBeInTheDocument();
    });

    it('renders airline logo', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getByTestId('airline-logo')).toBeInTheDocument();
    });

    it('renders departure and arrival route', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getByText(/DEL.*BOM/)).toBeInTheDocument();
    });

    it('renders flight status', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getByText(/active/)).toBeInTheDocument();
    });

    it('renders departure airport details', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getByText(/Delhi \(DEL\)/)).toBeInTheDocument();
        expect(screen.getAllByText(/2026-02-10T08:00:00Z/).length).toBeGreaterThan(0);
    });

    it('renders arrival airport details', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getByText(/Mumbai \(BOM\)/)).toBeInTheDocument();
        expect(screen.getByText(/2026-02-10T10:00:00Z/)).toBeInTheDocument();
    });

    it('renders departure date', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        expect(screen.getAllByText(/2026-02-10T08:00:00Z/).length).toBeGreaterThan(0);
    });

    it('renders CommentBox with correct props', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        const box = screen.getByTestId('comment-box');
        expect(box).toHaveAttribute('data-iata', 'AI101');
        expect(box).toHaveAttribute('data-date', flight.flight_date);
    });

    it('renders CommentsList with correct props', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        const list = screen.getByTestId('comments-list');
        expect(list).toHaveAttribute('data-iata', 'AI101');
        expect(list).toHaveAttribute('data-date', flight.flight_date);
    });

    it('calls onClose when close button is clicked', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        fireEvent.click(screen.getByText('✕'));
        expect(defaultProps.onClose).toHaveBeenCalledTimes(1);
    });

    it('calls onClose when overlay is clicked', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        fireEvent.click(screen.getByText('✕').closest('.modal-overlay') ?? document.body);
        expect(defaultProps.onClose).toHaveBeenCalled();
    });

    it('does not call onClose when modal content is clicked', () => {
        render(<FlightDetailsModal {...defaultProps} />);
        fireEvent.click(screen.getByText(/Air India \(AI101\)/));
        expect(defaultProps.onClose).not.toHaveBeenCalled();
    });
});
