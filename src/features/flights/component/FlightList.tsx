import type { FlightListProps } from '@/types';
import FlightCard from './FlightCard';
import { useTranslation } from '@/deps';

const FlightList = ({ flights }: FlightListProps) => {
    const { t } = useTranslation();
    if (!flights.length) {
        return <p>{t('flight.no_flights_available')}</p>;
    }

    return (
        <div className="flight-list" style={{ marginTop: 16 }}>
            {flights.map((flight, index) => (
                <div key={`${index}-${flight.flight.iata}-${flight.flight_date}`}>
                    <FlightCard key={`${flight.flight.iata}-${flight.flight_date}`} flight={flight} />
                </div>
            ))}
        </div>
    );
};

export default FlightList;
