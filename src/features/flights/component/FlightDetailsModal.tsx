import type { FlightDetailsModalProps } from '@/types';
import { formatFlightDate, AirlineLogo } from '@/shared';
import { FaRegCalendarAlt } from 'react-icons/fa';
import { CommentBox, CommentsList } from '@/features';
import '@/assets/css/modal.css';
import { useTranslation } from 'react-i18next';

export default function FlightDetailsModal({ flight, isOpen, onClose }: FlightDetailsModalProps) {
    const { t } = useTranslation();

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div>
                    <button className="close-btn" onClick={onClose}>
                        {t('x')}
                    </button>

                    <h2>
                        <AirlineLogo iata={flight.airline.iata} name={flight.airline.name} />
                        {flight.airline.name} ({flight.flight.iata})
                    </h2>
                    <h2>
                        {flight.departure.iata} → {flight.arrival.iata}
                    </h2>
                    <h4>
                        <p className="muted">
                            <FaRegCalendarAlt /> {formatFlightDate(flight.departure.scheduled)}
                        </p>
                    </h4>

                    <p>
                        <strong>{t('flight.status')}:</strong> {flight.flight_status}
                    </p>

                    <div
                        className="p-sm"
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            paddingLeft: '10%',
                            paddingRight: '10%',
                        }}
                    >
                        <div>
                            <h3>{t('flight.departure')}</h3>
                            <p>
                                {flight.departure.airport} ({flight.departure.iata})<br />
                                {t('flight.scheduled')}: {flight.departure.scheduled}
                            </p>
                        </div>
                        <div>
                            <h3>{t('arrival')}</h3>
                            <p>
                                {flight.arrival.airport} ({flight.arrival.iata})<br />
                                {t('flight.scheduled')}: {flight.arrival.scheduled}
                            </p>
                        </div>
                    </div>
                </div>

                <div>
                    {/* Comment Section */}
                    <CommentBox flightIata={flight.flight.iata} flightDate={flight.flight_date} />
                    <CommentsList flightIata={flight.flight.iata} flightDate={flight.flight_date} />
                </div>
            </div>
        </div>
    );
}
