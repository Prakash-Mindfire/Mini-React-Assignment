import { render, screen, fireEvent } from '@testing-library/react';
import FlightSearchFilter from '@/features/flights/component/FlightSearchFilter';

jest.mock('react-icons/fa', () => ({
    FaArrowsAltH: () => <span data-testid="arrows-icon" />,
}));

jest.mock('react-i18next', () => ({
    useTranslation: () => ({
        t: (key: string) => key,
    }),
}));

const defaultProps = {
    onSearchChange: jest.fn(),
    onStatusChange: jest.fn(),
    onDateChange: jest.fn(),
    onDepAirportChange: jest.fn(),
    onArrAirportChange: jest.fn(),
    departureAirports: ['DEL', 'BOM', 'MAA'],
    arrivalAirports: ['BOM', 'DEL', 'HYD'],
};

describe('FlightSearchFilter', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('renders search input', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        expect(screen.getByPlaceholderText('Search flight / airline / airport')).toBeInTheDocument();
    });

    it('renders departure airport select with options', () => {
        render(<FlightSearchFilter {...defaultProps} />);

        expect(screen.getByText('From (All)')).toBeInTheDocument();
        defaultProps.departureAirports.forEach((a) => {
            expect(screen.getAllByText(a).length).toBeGreaterThan(0);
        });
    });

    it('renders arrival airport select with options', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        expect(screen.getByText('To (All)')).toBeInTheDocument();
        defaultProps.arrivalAirports.forEach((a) => {
            expect(screen.getAllByText(a).length).toBeGreaterThan(0);
        });
    });

    it('renders date input', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        expect(screen.getByTitle('Filter by flight date')).toBeInTheDocument();
    });

    it('renders status select with all options', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        expect(screen.getByText('All Status')).toBeInTheDocument();
        expect(screen.getByText('Scheduled')).toBeInTheDocument();
        expect(screen.getByText('Active')).toBeInTheDocument();
        expect(screen.getByText('Landed')).toBeInTheDocument();
        expect(screen.getByText('Cancelled')).toBeInTheDocument();
        expect(screen.getByText('Delayed')).toBeInTheDocument();
    });

    it('renders arrows icon', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        expect(screen.getByTestId('arrows-icon')).toBeInTheDocument();
    });

    it('calls onSearchChange when search input changes', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        fireEvent.change(screen.getByPlaceholderText('Search flight / airline / airport'), {
            target: { value: 'IndiGo' },
        });
        expect(defaultProps.onSearchChange).toHaveBeenCalledWith('IndiGo');
    });

    it('updates search input value on change', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        const input = screen.getByPlaceholderText('Search flight / airline / airport') as HTMLInputElement;
        fireEvent.change(input, { target: { value: 'AI101' } });
        expect(input.value).toBe('AI101');
    });

    it('calls onDepAirportChange when departure select changes', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        fireEvent.change(document.getElementById('departureAirport')!, { target: { value: 'DEL' } });
        expect(defaultProps.onDepAirportChange).toHaveBeenCalledWith('DEL');
    });

    it('calls onArrAirportChange when arrival select changes', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        fireEvent.change(document.getElementById('arrivalAirport')!, { target: { value: 'BOM' } });
        expect(defaultProps.onArrAirportChange).toHaveBeenCalledWith('BOM');
    });

    it('calls onDateChange when date input changes', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        fireEvent.change(screen.getByTitle('Filter by flight date'), {
            target: { value: '2026-02-10' },
        });
        expect(defaultProps.onDateChange).toHaveBeenCalledWith('2026-02-10');
    });

    it('calls onStatusChange when status select changes', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        const statusSelect = screen.getByDisplayValue('All Status');
        fireEvent.change(statusSelect, { target: { value: 'active' } });
        expect(defaultProps.onStatusChange).toHaveBeenCalledWith('active');
    });

    it('updates status select value on change', () => {
        render(<FlightSearchFilter {...defaultProps} />);
        const statusSelect = screen.getByDisplayValue('All Status') as HTMLSelectElement;
        fireEvent.change(statusSelect, { target: { value: 'landed' } });
        expect(statusSelect.value).toBe('landed');
    });

    it('renders with empty airport lists', () => {
        render(<FlightSearchFilter {...defaultProps} departureAirports={[]} arrivalAirports={[]} />);
        expect(screen.getByText('From (All)')).toBeInTheDocument();
        expect(screen.getByText('To (All)')).toBeInTheDocument();
    });
});
