import { PAGE_SIZE, statuses } from '@/constants';
import { useTranslation } from '@/deps';
import {
    AirlineBarChart,
    FlightList,
    FlightSearchFilter,
    useAirportLists,
    useFilteredFlights,
    useFlights,
} from '@/features';
import { useState, useCallback, useMemo } from 'react';
import { Pagination } from '../components';

export const Dashboard = () => {
    const { t } = useTranslation();

    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilters] = useState<string[]>(statuses);

    const [status, setStatus] = useState('');
    const [airline, setAirline] = useState('');

    const [flightDate, setFlightDate] = useState('');
    const [depAirport, setDepAirport] = useState('');
    const [arrAirport, setArrAirport] = useState('');

    const [page, setPage] = useState(1);

    // Fetch flights
    const { flights, total, loading, error } = useFlights({
        page,
        status,
        flightDate,
        depAirport,
        arrAirport,
        airline,
    });

    // Filter flights
    const filteredFlights = useFilteredFlights({
        flights,
        searchTerm,
        status,
        statusFilters,
        airline,
        flightDate,
        depAirport,
        arrAirport,
    });

    const { departureAirports, arrivalAirports } = useAirportLists(flights);

    const totalPages = useMemo(() => Math.ceil(total / PAGE_SIZE), [total]);

    const handleFilterChange = useCallback(
        (setter: (v: string) => void) => (value: string) => {
            setter(value);
            setPage(1);
        },
        [],
    );

    return (
        <div>
            <h1 className="page-title">{t('dashboard.title')}</h1>

            <div className="chart-card">
                <span className="dashboard-header">
                    <h3>{t('dashboard.status_title')}</h3>
                </span>
                <AirlineBarChart flights={flights} selectedAirline={airline} onSelect={setAirline} />
            </div>

            <FlightSearchFilter
                onSearchChange={setSearchTerm}
                onStatusChange={handleFilterChange(setStatus)}
                onDateChange={handleFilterChange(setFlightDate)}
                onDepAirportChange={handleFilterChange(setDepAirport)}
                onArrAirportChange={handleFilterChange(setArrAirport)}
                departureAirports={departureAirports}
                arrivalAirports={arrivalAirports}
            />

            {loading && <p>{t('dashboard.loading_flight')}</p>}
            {error && <p className="error-message">{error}</p>}

            {!loading && !error && <FlightList flights={filteredFlights} />}

            <Pagination page={page} totalPages={totalPages} onChange={setPage} />

            <hr className="broad-divider" />
        </div>
    );
};
