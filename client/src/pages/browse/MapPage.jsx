import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { CircleMarker, MapContainer, TileLayer, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useCurrentUser } from '../../api/auth.js';
import { useSearchListings } from '../../api/browse.js';
import { useErrorMessage } from '../../lib/errors.js';
import ResultRow from '../../components/ResultRow/ResultRow.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './browse.module.css';
import mapStyles from './MapPage.module.css';

const FILTERS = {
  all: () => true,
  items: (l) => l.type !== 'sublet',
  rooms: (l) => l.type === 'sublet',
};
const toLatLng = (point) => [point.coordinates[1], point.coordinates[0]];

export default function MapPage() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data, error } = useSearchListings({ sort: 'distance' });
  const [filter, setFilter] = useState('all');
  const [selectedSpotId, setSelectedSpotId] = useState(null);

  const campus =
    user.university.campuses.find((item) => item.id === user.campusId) ??
    user.university.campuses[0];
  const listings = (data?.pages[0].listings ?? []).filter(FILTERS[filter]);
  const countAt = (spotId) => listings.filter((listing) => listing.pickupSpotId === spotId).length;
  const selected = listings.filter((listing) => listing.pickupSpotId === selectedSpotId);

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('mapPage.title')}</h1>
        <Link to="/search">{t('mapPage.list')}</Link>
      </header>

      <div className={styles.chips}>
        {Object.keys(FILTERS).map((key) => (
          <button
            key={key}
            type="button"
            className={styles.chip}
            aria-pressed={filter === key}
            onClick={() => setFilter(key)}
          >
            {t(`mapPage.filters.${key}`)}
          </button>
        ))}
      </div>

      {error && <Alert>{errorMessage(error)}</Alert>}

      <div className={mapStyles.map}>
        <MapContainer center={toLatLng(campus.location)} zoom={17} scrollWheelZoom={false}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <CircleMarker
            center={toLatLng(campus.location)}
            radius={6}
            pathOptions={{ className: mapStyles.campus }}
          >
            <Tooltip>{campus.name}</Tooltip>
          </CircleMarker>
          {campus.pickupSpots.map((spot, index) => (
            <CircleMarker
              key={spot.id}
              center={toLatLng(spot.location)}
              radius={14}
              pathOptions={{
                className: spot.id === selectedSpotId ? mapStyles.spotActive : mapStyles.spot,
              }}
              eventHandlers={{ click: () => setSelectedSpotId(spot.id) }}
            >
              <Tooltip permanent direction="center" className={mapStyles.label}>
                {countAt(spot.id) || index + 1}
              </Tooltip>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <p className={styles.muted}>{t('mapPage.safeNote')}</p>

      <ul className={mapStyles.spots}>
        {campus.pickupSpots.map((spot) => (
          <li key={spot.id}>
            <button
              type="button"
              className={styles.chip}
              aria-pressed={spot.id === selectedSpotId}
              onClick={() => setSelectedSpotId(spot.id)}
            >
              {spot.name} · {t('mapPage.spotCount', { count: countAt(spot.id) })}
            </button>
          </li>
        ))}
      </ul>

      {selectedSpotId ? (
        <ul className={styles.list}>
          {selected.map((listing) => (
            <ResultRow key={listing.id} listing={listing} />
          ))}
        </ul>
      ) : (
        <p className={styles.muted}>{t('mapPage.choose')}</p>
      )}
    </>
  );
}
