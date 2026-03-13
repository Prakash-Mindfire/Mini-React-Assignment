import { useFavorites } from '@/features';
import { AirlineLogo, formatFlightDate } from '@/shared';
import type { FlightCardProps } from '@/types';
import { useState } from 'react';
import { FaRegCalendarAlt, Link, MdFavorite, MdFavoriteBorder, useTranslation } from '@/deps';
import FlightDetailsModal from './FlightDetailsModal';

const FlightCard = ({ flight }: FlightCardProps) => {
    const { t } = useTranslation();
    const { toggleFavorite, isFavorite } = useFavorites();
    const fav = isFavorite(flight.flight.iata);
    const [open, setOpen] = useState(false);

    return (
        <>
            <div
                key={`${flight.flight.iata}-${flight.flight_date}`}
                className="flight-card"
                onClick={() => setOpen(true)}
            >
                <div className="flight-card-header">
                    <AirlineLogo iata={flight.airline.iata} name={flight.airline.name} />
                    <strong>
                        {flight.airline.name} ({flight.flight.iata})
                    </strong>

                    <span className="flight-card-status" data-status={flight.flight_status}>
                        {flight.flight_status}
                    </span>
                    <span>
                        <button
                            className="favorite-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleFavorite(flight);
                            }}
                            aria-label="Toggle favorite"
                        >
                            {fav ? <MdFavorite /> : <MdFavoriteBorder />}
                        </button>
                    </span>
                </div>

                <div>
                    {flight.departure.iata} → {flight.arrival.iata}
                </div>

                <div>
                    <span className="flight-date">
                        <FaRegCalendarAlt /> {formatFlightDate(flight.departure.scheduled)}
                    </span>
                </div>

                <div className="flight-departure">
                    {t('flight.departure')}: {new Date(flight.departure.scheduled).toLocaleTimeString()}
                </div>

                <div className="flight-date">
                    {t('arrival')}: {new Date(flight.arrival.scheduled).toLocaleTimeString()}
                </div>

                {flight.departure.delay && (
                    <div className="departure-delay">
                        {t('flight.delay')}: {flight.departure.delay} mins
                    </div>
                )}

                <Link
                    className="flight-link"
                    to={`/flight/${flight.flight.iata}/${flight.flight_date}`}
                    state={{ flight }}
                >
                    {t('flight.view_details')}
                </Link>
            </div>

            <FlightDetailsModal flight={flight} isOpen={open} onClose={() => setOpen(false)} />
        </>
    );
};

export default FlightCard;
