import { render, screen, fireEvent } from '@testing-library/react';
import AirlineBarChart from '@/features/charts/components/AirlineBarChart';
import { createRawFlight } from '../../../helpers';
import { mapAviationStackResponse } from '@/features';
import type { AirlineBarChartProps } from '@/types';
import type { ReactNode } from 'react';

// ── Mock types for recharts components ──────────────────────────────────────

interface BarChartProps {
    children: ReactNode;
    data: { name: string; count: number }[];
}
interface BarProps {
    children: ReactNode;
    onClick?: (entry: { name: string }) => void;
}
interface CellProps {
    opacity: number;
}

// ── Module mocks ─────────────────────────────────────────────────────────────

jest.mock('@/deps', () => ({
    useMemo: (fn: () => unknown) => fn(),
    useState: jest.requireActual('react').useState,
    useContext: jest.requireActual('react').useContext,
    createContext: jest.requireActual('react').createContext,
    useEffect: jest.requireActual('react').useEffect,
    useCallback: jest.requireActual('react').useCallback,
    useRef: jest.requireActual('react').useRef,
    ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    BarChart: ({ children, data }: BarChartProps) => (
        <div data-testid="bar-chart" data-count={data?.length}>
            {children}
        </div>
    ),
    Bar: ({ children, onClick }: BarProps) => (
        <div data-testid="bar" onClick={() => onClick?.({ name: 'IndiGo' })}>
            {children}
        </div>
    ),
    XAxis: () => <div data-testid="x-axis" />,
    YAxis: () => <div data-testid="y-axis" />,
    Tooltip: () => <div data-testid="tooltip" />,
    Cell: ({ opacity }: CellProps) => <div data-testid="cell" data-opacity={opacity} />,
}));

// ── Helpers ──────────────────────────────────────────────────────────────────

const makeFlights = (airlines: string[]) =>
    airlines.flatMap((name) =>
        mapAviationStackResponse({
            data: [
                createRawFlight({
                    airline: { name, iata: name.slice(0, 2).toUpperCase(), icao: 'XXX' },
                }),
            ],
        }),
    );

const renderChart = (props: Partial<AirlineBarChartProps> = {}) =>
    render(
        <AirlineBarChart
            flights={props.flights ?? []}
            selectedAirline={props.selectedAirline ?? ''}
            onSelect={props.onSelect ?? jest.fn()}
        />,
    );

// ── Tests ────────────────────────────────────────────────────────────────────

describe('AirlineBarChart', () => {
    it('renders chart elements', () => {
        renderChart({ flights: makeFlights(['IndiGo', 'Air India']) });

        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.getByTestId('x-axis')).toBeInTheDocument();
        expect(screen.getByTestId('y-axis')).toBeInTheDocument();
        expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    });

    it('renders a Cell for each airline', () => {
        renderChart({ flights: makeFlights(['IndiGo', 'Air India', 'SpiceJet']) });
        expect(screen.getAllByTestId('cell')).toHaveLength(3);
    });

    it('calls onSelect with airline name when bar is clicked', () => {
        const onSelect = jest.fn<void, [string]>();
        renderChart({ flights: makeFlights(['IndiGo']), onSelect });

        fireEvent.click(screen.getByTestId('bar'));
        expect(onSelect).toHaveBeenCalledWith('IndiGo');
    });

    it('calls onSelect with empty string when selected airline is clicked again', () => {
        const onSelect = jest.fn<void, [string]>();
        renderChart({ flights: makeFlights(['IndiGo']), selectedAirline: 'IndiGo', onSelect });

        fireEvent.click(screen.getByTestId('bar'));
        expect(onSelect).toHaveBeenCalledWith('');
    });

    it('reduces opacity of non-selected airlines', () => {
        renderChart({ flights: makeFlights(['IndiGo', 'Air India']), selectedAirline: 'IndiGo' });

        const opacities = screen.getAllByTestId('cell').map((c) => c.getAttribute('data-opacity'));

        expect(opacities).toContain('1');
        expect(opacities).toContain('0.4');
    });

    it('renders with empty flights', () => {
        renderChart();

        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.queryAllByTestId('cell')).toHaveLength(0);
    });
});
