import { FaMapMarkedAlt, useTranslation } from '@/deps';

export default function MapPlaceholder() {
    const { t } = useTranslation();
    return (
        <div className="map-placeholder">
            <FaMapMarkedAlt className="map-wrapper" /> {t('live_map_comming_soon')}
        </div>
    );
}
