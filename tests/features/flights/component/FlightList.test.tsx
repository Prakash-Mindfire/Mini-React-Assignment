/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import FlightList from '@/features/flights/component/FlightList';
import { mapAviationStackResponse } from '@/features';
import { createRawFlight } from '../../../helpers';

jest.mock('@/features/flights/component/FlightCard', () => ({
    __esModule: true,
    default: ({ flight }: any) => <div data-testid="flight-card" data-iata={flight.flight.iata} />,
}));

const makeFlight = (iata: string) =>
    mapAviationStackResponse({
        data: [
            createRawFlight({
                flight: { number: '101', iata, icao: 'XXX101', codeshared: null },
            }),
        ],
    })[0];

describe('FlightList', () => {
    it('renders empty state when no flights', () => {
        render(<FlightList flights={[]} />);
        expect(screen.getByText('No flights available')).toBeInTheDocument();
    });

    it('does not render flight cards when flights are empty', () => {
        render(<FlightList flights={[]} />);
        expect(screen.queryByTestId('flight-card')).not.toBeInTheDocument();
    });

    it('renders a FlightCard for each flight', () => {
        const flights = [makeFlight('AI101'), makeFlight('6E202'), makeFlight('SG303')];
        render(<FlightList flights={flights} />);
        expect(screen.getAllByTestId('flight-card')).toHaveLength(3);
    });

    it('does not show empty state when flights exist', () => {
        render(<FlightList flights={[makeFlight('AI101')]} />);
        expect(screen.queryByText('No flights available')).not.toBeInTheDocument();
    });

    it('passes correct flight to each FlightCard', () => {
        const flights = [makeFlight('AI101'), makeFlight('6E202')];
        render(<FlightList flights={flights} />);

        const cards = screen.getAllByTestId('flight-card');
        expect(cards[0]).toHaveAttribute('data-iata', 'AI101');
        expect(cards[1]).toHaveAttribute('data-iata', '6E202');
    });

    it('renders a single flight correctly', () => {
        render(<FlightList flights={[makeFlight('AI101')]} />);
        expect(screen.getByTestId('flight-card')).toHaveAttribute('data-iata', 'AI101');
    });
});
