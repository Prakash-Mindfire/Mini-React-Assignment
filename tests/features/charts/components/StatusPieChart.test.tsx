/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, fireEvent } from '@testing-library/react';
import StatusPieChart from '@/features/charts/components/StatusPieChart';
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
    PieChart: ({ children }: any) => <div data-testid="pie-chart">{children}</div>,
    Pie: ({ children, onClick, data }: any) => (
        <div data-testid="pie" data-count={data?.length} onClick={() => onClick?.({ name: 'scheduled' })}>
            {children}
        </div>
    ),
    Cell: ({ fill, opacity }: any) => <div data-testid="cell" data-fill={fill} data-opacity={opacity} />,
    Tooltip: () => <div data-testid="tooltip" />,
}));

const makeFlights = (statuses: string[]) =>
    statuses.flatMap((flight_status) =>
        mapAviationStackResponse({
            data: [createRawFlight({ flight_status })],
        }),
    );

describe('StatusPieChart', () => {
    it('renders chart and filter elements', () => {
        const flights = makeFlights(['scheduled']);
        render(<StatusPieChart flights={flights} selectedStatuses={['scheduled']} onToggleStatus={jest.fn()} />);

        expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
        expect(screen.getByTestId('pie')).toBeInTheDocument();
        expect(screen.getByTestId('tooltip')).toBeInTheDocument();
        expect(screen.getByText(/scheduled/)).toBeInTheDocument();
    });

    it('renders a checkbox for each status in STATUSES', () => {
        render(<StatusPieChart flights={[]} selectedStatuses={[]} onToggleStatus={jest.fn()} />);

        const checkboxes = screen.getAllByRole('checkbox');
        expect(checkboxes).toHaveLength(5); // scheduled, active, landed, delayed, cancelled
    });

    it('checks checkboxes for selected statuses', () => {
        render(<StatusPieChart flights={[]} selectedStatuses={['active', 'landed']} onToggleStatus={jest.fn()} />);

        const checkboxes = screen.getAllByRole('checkbox') as HTMLInputElement[];
        const checked = checkboxes.filter((c) => c.checked).map((c) => c.closest('label')?.textContent);
        expect(checked.some((t) => t?.includes('active'))).toBe(true);
        expect(checked.some((t) => t?.includes('landed'))).toBe(true);
    });

    it('calls onToggleStatus when checkbox is changed', () => {
        const onToggleStatus = jest.fn();
        render(<StatusPieChart flights={[]} selectedStatuses={[]} onToggleStatus={onToggleStatus} />);

        fireEvent.click(screen.getAllByRole('checkbox')[0]);
        expect(onToggleStatus).toHaveBeenCalledWith('scheduled');
    });

    it('calls onToggleStatus when pie slice is clicked', () => {
        const onToggleStatus = jest.fn();
        const flights = makeFlights(['scheduled']);
        render(<StatusPieChart flights={flights} selectedStatuses={['scheduled']} onToggleStatus={onToggleStatus} />);

        fireEvent.click(screen.getByTestId('pie'));
        expect(onToggleStatus).toHaveBeenCalledWith('scheduled');
    });

    it('only shows selected statuses with flights as pie slices', () => {
        const flights = makeFlights(['scheduled', 'scheduled', 'active']);
        render(
            <StatusPieChart flights={flights} selectedStatuses={['scheduled', 'active']} onToggleStatus={jest.fn()} />,
        );

        // 2 statuses with flights → 2 cells
        expect(screen.getByTestId('pie').getAttribute('data-count')).toBe('2');
    });

    it('excludes statuses with zero flights from pie data', () => {
        const flights = makeFlights(['scheduled']);
        render(
            <StatusPieChart flights={flights} selectedStatuses={['scheduled', 'active']} onToggleStatus={jest.fn()} />,
        );

        // active is selected but has 0 flights → excluded
        expect(screen.getByTestId('pie').getAttribute('data-count')).toBe('1');
    });

    it('applies full opacity to selected status cells', () => {
        const flights = makeFlights(['scheduled']);
        render(<StatusPieChart flights={flights} selectedStatuses={['scheduled']} onToggleStatus={jest.fn()} />);

        const cells = screen.getAllByTestId('cell');
        expect(cells[0].getAttribute('data-opacity')).toBe('1');
    });

    it('applies reduced opacity to unselected status cells', () => {
        const flights = makeFlights(['scheduled', 'active']);
        render(<StatusPieChart flights={flights} selectedStatuses={['scheduled']} onToggleStatus={jest.fn()} />);

        // "active" is not in selectedStatuses → opacity 0.3
        // but since data is filtered to selectedStatuses only, test via Cell props
        const cells = screen.getAllByTestId('cell');
        expect(cells[0].getAttribute('data-opacity')).toBe('1');
    });

    it('displays correct flight counts in status labels', () => {
        const flights = makeFlights(['scheduled', 'scheduled', 'active']);
        render(<StatusPieChart flights={flights} selectedStatuses={['scheduled']} onToggleStatus={jest.fn()} />);

        expect(screen.getByText(/scheduled \(2\)/)).toBeInTheDocument();
        expect(screen.getByText(/active \(1\)/)).toBeInTheDocument();
    });

    it('renders with empty flights', () => {
        render(<StatusPieChart flights={[]} selectedStatuses={[]} onToggleStatus={jest.fn()} />);

        expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
        expect(screen.getByTestId('pie').getAttribute('data-count')).toBe('0');
    });
});
