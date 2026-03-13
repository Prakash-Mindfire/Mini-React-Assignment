import type { FlightSearchFilterProps } from '@/types';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaArrowsAltH } from 'react-icons/fa';

const FlightSearchFilter = ({
    onSearchChange,
    onStatusChange,
    onDateChange,
    onDepAirportChange,
    onArrAirportChange,
    departureAirports,
    arrivalAirports,
}: FlightSearchFilterProps) => {
    const { t } = useTranslation();
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [dep, setDep] = useState('');
    const [arr, setArr] = useState('');

    return (
        <div className="search-wrapper">
            <label htmlFor="flightSearch" className="sr-only">
                {t('flight.search_flights')}
            </label>
            <input
                id="flightSearch"
                name="flightSearch"
                className="search-from-input"
                type="text"
                placeholder={t('flight.search_placeholder')}
                value={search}
                onChange={(e) => {
                    setSearch(e.target.value);
                    onSearchChange(e.target.value);
                }}
            />
            {/* Destination */}
            <select
                id="departureAirport"
                name="departureAirport"
                className="search-from-input"
                value={dep}
                onChange={(e) => {
                    setDep(e.target.value);
                    onDepAirportChange(e.target.value);
                }}
            >
                <option value="">{t('flight.destination.from_all')}</option>
                {departureAirports.map((a) => (
                    <option key={a} value={a}>
                        {a}
                    </option>
                ))}
            </select>
            <span className="From-To">
                {/* <FaLongArrowAltRight /> */}
                <FaArrowsAltH />
            </span>
            <select
                id="arrivalAirport"
                name="arrivalAirport"
                className="search-to-input"
                value={arr}
                onChange={(e) => {
                    setArr(e.target.value);
                    onArrAirportChange(e.target.value);
                }}
            >
                <option value="">{t('flight.destination.to_all')}</option>
                {arrivalAirports.map((a) => (
                    <option key={a} value={a}>
                        {a}
                    </option>
                ))}
            </select>
            <input
                className="flight-date"
                type="date"
                title={t('flight.filter_date')}
                onChange={(e) => {
                    onDateChange(e.target.value);
                }}
            />
            <select
                className="select-flight-status"
                value={status}
                onChange={(e) => {
                    setStatus(e.target.value);
                    onStatusChange(e.target.value);
                }}
            >
                <option value="">{t('status.all_status')}</option>
                <option value="scheduled">{t('status.scheduled')}</option>
                <option value="active">{t('status.active')}</option>
                <option value="landed">{t('status.landed')}</option>
                <option value="cancelled">{t('status.cancelled')}</option>
                <option value="delayed">{t('status.delayed')}</option>
            </select>
        </div>
    );
};

export default FlightSearchFilter;
