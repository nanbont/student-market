import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import L from 'leaflet';
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useCurrentUser } from '../../api/auth.js';
import { useSearchListings } from '../../api/browse.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney } from '../../lib/money.js';
import ResultRow from '../../components/ResultRow/ResultRow.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { CheckIcon, MapPillIcon } from '../../components/Icons/Icons.jsx';
import styles from './browse.module.css';
import mapStyles from './MapPage.module.css';

const FILTERS = {
  all: () => true,
  items: (l) => l.type !== 'sublet',
  rooms: (l) => l.type === 'sublet',
};
const PRICE_FIELD = {
  sell: 'priceCents',
  rent: 'pricePerDayCents',
  sublet: 'rentPerMonthCents',
};
const SPREAD_PX = 46;
const toLatLng = (point) => [point.coordinates[1], point.coordinates[0]];

function offset(index, total) {
  if (total === 1) return [0, 0];
  const angle = (2 * Math.PI * index) / total - Math.PI / 2;
  const radius = SPREAD_PX * Math.max(1, total / 6);
  return [Math.round(radius * Math.cos(angle)), Math.round(radius * Math.sin(angle))];
}

function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function MapPage() {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data, error } = useSearchListings({ sort: 'distance' });
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const language = i18n.resolvedLanguage;

  const campus =
    user.university.campuses.find((item) => item.id === user.campusId) ??
    user.university.campuses[0];
  const listings = (data?.pages[0].listings ?? []).filter(FILTERS[filter]);
  const selected = listings.find((listing) => listing.id === selectedId) ?? listings[0];

  const spots = new Map(campus.pickupSpots.map((spot) => [spot.id, spot]));
  const pins = [];
  for (const spot of campus.pickupSpots) {
    const here = listings.filter((listing) => listing.pickupSpotId === spot.id);
    here.forEach((listing, index) => {
      pins.push({ listing, position: toLatLng(spot.location), shift: offset(index, here.length) });
    });
  }
  for (const listing of listings) {
    if (!spots.has(listing.pickupSpotId) && listing.location) {
      pins.push({ listing, position: toLatLng(listing.location), shift: [0, 0] });
    }
  }

  const priceText = (listing) => {
    const cents = listing[PRICE_FIELD[listing.type]];
    return cents > 0 ? formatMoney(cents, language) : t('listing.free');
  };

  const icon = (listing, [x, y]) =>
    L.divIcon({
      className: '',
      html: `<span class="${mapStyles.pin} ${listing.id === selected?.id ? mapStyles.pinActive : ''}" style="--x:${x}px;--y:${y}px">${priceText(listing)}</span>`,
      iconSize: null,
    });

  return (
    <>
      <header className={styles.header}>
        <h1 className={mapStyles.title}>{t('mapPage.title')}</h1>
        <div className={mapStyles.segmented}>
          <span className={mapStyles.segmentActive} aria-current="page">
            <MapPillIcon />
            {t('search.map')}
          </span>
          <Link to="/search" className={mapStyles.segment}>
            <ListIcon />
            {t('mapPage.list')}
          </Link>
        </div>
      </header>

      <div className={styles.chips}>
        {Object.keys(FILTERS).map((key) => (
          <button
            key={key}
            type="button"
            className={styles.chip}
            aria-pressed={filter === key}
            onClick={() => {
              setFilter(key);
              setSelectedId(null);
            }}
          >
            {filter === key && <CheckIcon />}
            {t(`mapPage.filters.${key}`)}
          </button>
        ))}
      </div>

      {error && <Alert>{errorMessage(error)}</Alert>}

      <div className={mapStyles.map}>
        <MapContainer center={toLatLng(campus.location)} zoom={16} scrollWheelZoom={false}>
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          <CircleMarker
            center={toLatLng(campus.location)}
            radius={9}
            pathOptions={{ className: mapStyles.campus }}
          >
            <Tooltip>{campus.name}</Tooltip>
          </CircleMarker>
          {pins.map(({ listing, position, shift }) => (
            <Marker
              key={listing.id}
              position={position}
              icon={icon(listing, shift)}
              title={listing.title}
              eventHandlers={{ click: () => setSelectedId(listing.id) }}
            />
          ))}
        </MapContainer>
      </div>

      {selected && (
        <ul className={`${styles.list} ${mapStyles.selected}`}>
          <ResultRow listing={selected} />
        </ul>
      )}
    </>
  );
}
