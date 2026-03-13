import { statuses } from '@/constants';
import { BsCircleFill, FaPlaneDeparture, useTranslation } from '@/deps';
import {
    AirlineBarChart,
    FlightSearchFilter,
    FlightsTimeline,
    statusColor,
    StatusPieChart,
    useAirportLists,
    useFlights,
} from '@/features';
import { useState } from 'react';

const Charts = () => {
    const { t } = useTranslation();

    const [, setSearchTerm] = useState(' ');
    const [statusFilters, setStatusFilters] = useState<string[]>(statuses);

    const [status, setStatus] = useState('');
    const [airline, setAirline] = useState('');

    const [flightDate, setFlightDate] = useState('');
    const [depAirport, setDepAirport] = useState('');
    const [arrAirport, setArrAirport] = useState('');

    const [page, setPage] = useState(1);

    //Fetching flights
    const { flights, loading, error } = useFlights({
        page,
        status,
        flightDate,
        depAirport,
        arrAirport,
        airline,
    });

    const { departureAirports, arrivalAirports } = useAirportLists(flights);

    const handleFilterChange = (setter: (v: string) => void) => {
        return (value: string) => {
            setter(value);
            setPage(1);
        };
    };

    return (
        <div>
            <h1 className="page-title">{t('chart.title')}</h1>
            <div>
                <div className="chart-card">
                    <h2>{t('dashboard.flight_charts')}</h2>
                    {/* <h3>{t('chart.status_title')}</h3> */}
                </div>
            </div>
            <FlightSearchFilter
                onSearchChange={(value) => {
                    setSearchTerm(value);
                    setPage(1);
                }}
                onStatusChange={handleFilterChange(setStatus)}
                onDateChange={handleFilterChange(setFlightDate)}
                onDepAirportChange={handleFilterChange(setDepAirport)}
                onArrAirportChange={handleFilterChange(setArrAirport)}
                departureAirports={departureAirports}
                arrivalAirports={arrivalAirports}
            />

            {loading && <p>{t('dashboard.loading_flight')}</p>}
            {error && <p className="error-message">{error}</p>}

            <div className="Charts">
                <div>
                    <AirlineBarChart flights={flights} selectedAirline={airline} onSelect={setAirline} />
                </div>
                <div>
                    {status && (
                        <span>
                            <BsCircleFill className="status-active" style={{ color: statusColor(status) }} />{' '}
                            {t('status.title')}: {status}
                        </span>
                    )}
                    {airline && (
                        <span>
                            <FaPlaneDeparture /> {t('airline.title')}: {airline}
                        </span>
                    )}
                </div>

                <div className="chart-card">
                    <h3>{t('dashboard.flight_status')}</h3>
                    <StatusPieChart
                        flights={flights}
                        selectedStatuses={statusFilters}
                        onToggleStatus={(s) =>
                            setStatusFilters((prev) => (prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]))
                        }
                    />
                </div>
                <div className="chart-card">
                    <h3> {t('dashboard.flight_timeline')}</h3>
                    <FlightsTimeline flights={flights} />
                </div>
            </div>
        </div>
    );
};

export default Charts;
