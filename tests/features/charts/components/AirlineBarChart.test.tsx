/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, fireEvent } from '@testing-library/react';
import AirlineBarChart from '@/features/charts/components/AirlineBarChart';
import { createRawFlight } from '../../../helpers';
import { mapAviationStackResponse } from '@/features';

// jest.mock("@/deps", () => ({
//     useMemo: (fn: () => unknown) => fn(),
//     ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
//     BarChart: ({ children, data }: any) => (
//         <div data-testid="bar-chart" data-count={data?.length}>{children}</div>
//     ),
//     Bar: ({ children, onClick }: any) => (
//         <div
//             data-testid="bar"
//             onClick={() => onClick?.({ name: "IndiGo" })}
//         >
//             {children}
//         </div>
//     ),
//     XAxis: () => <div data-testid="x-axis" />,
//     YAxis: () => <div data-testid="y-axis" />,
//     Tooltip: () => <div data-testid="tooltip" />,
//     Cell: ({ opacity }: any) => <div data-testid="cell" data-opacity={opacity} />,
// }));

jest.mock('@/deps', () => ({
    useMemo: (fn: () => unknown) => fn(),
    useState: jest.requireActual('react').useState,
    useContext: jest.requireActual('react').useContext,
    createContext: jest.requireActual('react').createContext,
    useEffect: jest.requireActual('react').useEffect,
    useCallback: jest.requireActual('react').useCallback,
    useRef: jest.requireActual('react').useRef,
    ResponsiveContainer: ({ children }: any) => <div>{children}</div>,
    BarChart: ({ children, data }: any) => (
        <div data-testid="bar-chart" data-count={data?.length}>
            {children}
        </div>
    ),
    Bar: ({ children, onClick }: any) => (
        <div data-testid="bar" onClick={() => onClick?.({ name: 'IndiGo' })}>
            {children}
        </div>
    ),
    XAxis: () => <div data-testid="x-axis" />,
    YAxis: () => <div data-testid="y-axis" />,
    Tooltip: () => <div data-testid="tooltip" />,
    Cell: ({ opacity }: any) => <div data-testid="cell" data-opacity={opacity} />,
}));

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

describe('AirlineBarChart', () => {
    it('renders chart elements', () => {
        const flights = makeFlights(['IndiGo', 'Air India']);
        render(<AirlineBarChart flights={flights} selectedAirline="" onSelect={jest.fn()} />);

        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.getByTestId('x-axis')).toBeInTheDocument();
        expect(screen.getByTestId('y-axis')).toBeInTheDocument();
        expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    });

    it('renders a Cell for each airline', () => {
        const flights = makeFlights(['IndiGo', 'Air India', 'SpiceJet']);
        render(<AirlineBarChart flights={flights} selectedAirline="" onSelect={jest.fn()} />);

        expect(screen.getAllByTestId('cell')).toHaveLength(3);
    });

    it('calls onSelect with airline name when bar is clicked', () => {
        const onSelect = jest.fn();
        const flights = makeFlights(['IndiGo']);
        render(<AirlineBarChart flights={flights} selectedAirline="" onSelect={onSelect} />);

        fireEvent.click(screen.getByTestId('bar'));
        expect(onSelect).toHaveBeenCalledWith('IndiGo');
    });

    it('calls onSelect with empty string when selected airline is clicked again', () => {
        const onSelect = jest.fn();
        const flights = makeFlights(['IndiGo']);
        render(<AirlineBarChart flights={flights} selectedAirline="IndiGo" onSelect={onSelect} />);

        fireEvent.click(screen.getByTestId('bar'));
        expect(onSelect).toHaveBeenCalledWith('');
    });

    it('reduces opacity of non-selected airlines', () => {
        const flights = makeFlights(['IndiGo', 'Air India']);
        render(<AirlineBarChart flights={flights} selectedAirline="IndiGo" onSelect={jest.fn()} />);

        const cells = screen.getAllByTestId('cell');
        const opacities = cells.map((c) => c.getAttribute('data-opacity'));
        expect(opacities).toContain('1');
        expect(opacities).toContain('0.4');
    });

    it('renders with empty flights', () => {
        render(<AirlineBarChart flights={[]} selectedAirline="" onSelect={jest.fn()} />);

        expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
        expect(screen.queryAllByTestId('cell')).toHaveLength(0);
    });
});
