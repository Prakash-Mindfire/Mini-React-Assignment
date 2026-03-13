import { Link, useLocation } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import type { AviationStackFlight } from '../../../types/flight.types';
import { AirlineLogo, FlightTimeline, InfoCard, MapPlaceholder, StatusBadge, StatusTimeline } from '@/shared';
import { CommentBox, CommentsList } from '@/features/comments';
import { useTranslation } from 'react-i18next';

import '@/assets/css/FlightDetails.css';
import '@/assets/css/InfoCard.css';

export default function FlightDetails() {
    const location = useLocation();
    const { t } = useTranslation();

    const flight = location.state?.flight as AviationStackFlight | undefined;

    if (!flight) {
        return (
            <div className="flight-details-container">
                <Link to="/">
                    <FiArrowLeft /> {t('flight.back')}
                </Link>
                <p> {t('flight.no_flights')}</p>
            </div>
        );
    }

    return (
        <div className="flight-details-container">
            <Link to="/">
                <FiArrowLeft style={{ verticalAlign: 'middle' }} /> {t('flight.back')}
            </Link>

            <div className="route-header">
                <h1>
                    <AirlineLogo iata={flight.airline.iata} name={flight.airline.name} />
                    {flight.airline.name} ({flight.flight.iata})Will
                </h1>

                <h2>
                    <FlightTimeline departure={flight.departure.iata} arrival={flight.arrival.iata} />
                </h2>

                <StatusBadge status={flight.flight_status} />
            </div>

            <InfoCard
                title={t('dashboard.flight_status')}
                rows={[
                    { label: t('status.title'), value: flight.flight_status },
                    { label: t('dashboard.flight_date'), value: flight.flight_date },
                ]}
            />

            <InfoCard
                title={t('flight.flight_progress')}
                rows={[
                    { label: 'Status', value: flight.flight_status },
                    { label: 'Flight Date', value: flight.flight_date },
                ]}
            />

            <InfoCard title={t('flight.flight_status')} rows={[]}>
                <StatusTimeline status={flight.flight_status} />
            </InfoCard>

            <InfoCard
                title={t('departure')}
                rows={[
                    { label: t('airport'), value: flight.departure.airport },
                    { label: t('terminal'), value: flight.departure.terminal },
                    { label: t('gate'), value: flight.departure.gate },
                    { label: t('status.scheduled'), value: renderDate(flight.departure.scheduled) },
                    { label: t('flight.estimated'), value: renderDate(flight.departure.estimated) },
                    { label: t('flight.actual'), value: renderDate(flight.departure.actual) },
                    { label: t('flight.delay_min'), value: flight.departure.delay },
                ]}
            />

            <InfoCard
                title={t('arrival')}
                rows={[
                    { label: t('airport'), value: flight.arrival.airport },
                    { label: t('terminal'), value: flight.arrival.terminal },
                    { label: t('gate'), value: flight.arrival.gate },
                    { label: t('status.scheduled'), value: renderDate(flight.arrival.scheduled) },
                    { label: t('flight.estimated'), value: renderDate(flight.arrival.estimated) },
                    { label: t('flight.actual'), value: renderDate(flight.arrival.actual) },
                    { label: t('flight.delay_min'), value: flight.arrival.delay },
                ]}
            />

            <InfoCard
                title={t('aircraft.title')}
                rows={[
                    { label: t('aircraft.registartion'), value: flight.aircraft?.registration },
                    { label: t('aircraft.ica024'), value: flight.aircraft?.icao24 },
                    { label: t('aircraft.iata_type'), value: flight.aircraft?.iata },
                    { label: t('aircraft.icao_type'), value: flight.aircraft?.icao },
                ]}
            />

            <InfoCard
                title={t('airline.title')}
                rows={[
                    { label: t('airline.name'), value: flight.airline.name },
                    { label: t('airline.iata'), value: flight.airline.iata },
                    { label: t('airline.icao'), value: flight.airline.icao },
                ]}
            />

            <hr />

            <MapPlaceholder />

            <CommentBox flightIata={flight.flight.iata} flightDate={flight.flight_date} />

            <CommentsList flightIata={flight.flight.iata} flightDate={flight.flight_date} />
        </div>
    );
}

const renderDate = (value?: string | null) => {
    if (!value) return '—';
    return new Date(value).toLocaleString();
};
