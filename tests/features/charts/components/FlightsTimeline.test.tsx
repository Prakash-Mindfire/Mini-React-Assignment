/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen } from '@testing-library/react';
import FlightsTimeline from '@/features/charts/components/FlightsTimeline';
import { createRawFlight } from '../../../helpers';
import { mapAviationStackResponse } from '@/features';

jest.mock('@/deps', () => ({
    useMemo: (fn: () => unknown) => fn(),
    useState: jest.requireActual('react').useState,
    useContext: jest.requireActual('react').useContext,
    createContext: jest.requireActual('react').createContext,
    useEffect: jest.requireActual('react').useEffect,
    useCallback: jest.requireActual('react').useCallback,
    useRef: jest.requireActual('react').useRef,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
    LineChart: ({ children, data }: any) => (
        <div data-testid="line-chart" data-points={data?.length}>
            {children}
        </div>
    ),
    Line: ({ stroke, strokeWidth }: any) => (
        <div data-testid="line" data-stroke={stroke} data-strokewidth={strokeWidth} />
    ),
    XAxis: ({ dataKey }: any) => <div data-testid="x-axis" data-key={dataKey} />,
    YAxis: () => <div data-testid="y-axis" />,
    Tooltip: () => <div data-testid="tooltip" />,
}));

const makeFlights = (scheduledTimes: string[]) =>
    scheduledTimes.flatMap((scheduled) =>
        mapAviationStackResponse({
            data: [
                createRawFlight({
                    departure: {
                        ...createRawFlight().departure,
                        scheduled,
                    },
                }),
            ],
        }),
    );

describe('FlightsTimeline', () => {
    it('renders all chart elements', () => {
        const flights = makeFlights(['2026-02-23T10:00:00Z']);
        render(<FlightsTimeline flights={flights} />);

        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
        expect(screen.getByTestId('line')).toBeInTheDocument();
        expect(screen.getByTestId('x-axis')).toBeInTheDocument();
        expect(screen.getByTestId('y-axis')).toBeInTheDocument();
        expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    });

    it('passes grouped timeline data to LineChart', () => {
        const flights = makeFlights(['2026-02-23T10:00:00Z', '2026-02-23T10:30:00Z', '2026-02-23T12:00:00Z']);
        render(<FlightsTimeline flights={flights} />);

        // 2 distinct UTC hours → 2 data points
        expect(screen.getByTestId('line-chart').getAttribute('data-points')).toBe('2');
    });

    it("uses 'hour' as XAxis dataKey", () => {
        const flights = makeFlights(['2026-02-23T10:00:00Z']);
        render(<FlightsTimeline flights={flights} />);

        expect(screen.getByTestId('x-axis').getAttribute('data-key')).toBe('hour');
    });

    it('applies correct stroke from STROKES constant', () => {
        const flights = makeFlights(['2026-02-23T10:00:00Z']);
        render(<FlightsTimeline flights={flights} />);

        const line = screen.getByTestId('line');
        expect(line.getAttribute('data-stroke')).toBeTruthy();
        expect(line.getAttribute('data-strokewidth')).toBe('2');
    });

    it('renders with empty flights', () => {
        render(<FlightsTimeline flights={[]} />);

        expect(screen.getByTestId('line-chart')).toBeInTheDocument();
        expect(screen.getByTestId('line-chart').getAttribute('data-points')).toBe('0');
    });

    it('renders single data point for all flights in same hour', () => {
        const flights = makeFlights(['2026-02-23T08:00:00Z', '2026-02-23T08:15:00Z', '2026-02-23T08:45:00Z']);
        render(<FlightsTimeline flights={flights} />);

        expect(screen.getByTestId('line-chart').getAttribute('data-points')).toBe('1');
    });

    it('renders correct number of points for flights across different hours', () => {
        const flights = makeFlights(['2026-02-23T06:00:00Z', '2026-02-23T12:00:00Z', '2026-02-23T18:00:00Z']);
        render(<FlightsTimeline flights={flights} />);

        expect(screen.getByTestId('line-chart').getAttribute('data-points')).toBe('3');
    });
});
