import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from './index.styles';
import type { LocationDto } from '../lib/api/locations';
import type { StartupSection } from '../lib/use-startup-data';
import { LocationsSection } from './home-sections';
import { LocationCityGroups } from './location-city-groups';
import { LocationNameField } from './location-name-field';
import { filterLocationsByNameOrStreet } from './location-name-filter';
import { sortByDistance, type Coordinates } from '../lib/distance';

// T-4828b: пошук живе всередині секції локацій, тож «Послуги» він не чіпає.
// Промах — речення й контроль «Показати всі студії», а не порожній каталог
// («Студій поки немає») і не порожній екран.
//
// The phone is the on-the-go surface: when the runtime exposes geolocation
// (Expo web / PWA), the section can sort by distance. Native builds without a
// geolocation module simply do not show the control — no fake "near me".

type Geo = { getCurrentPosition: (ok: (pos: { coords: Coordinates }) => void, fail?: () => void) => void };

function geolocation(): Geo | null {
  const runtime = globalThis as unknown as { navigator?: { geolocation?: Geo } };
  return runtime.navigator?.geolocation ?? null;
}

function LocationNoMatch({ query, onClear }: { query: string; onClear: () => void }) {
  return (
    <View testID="location-no-match">
      <Text style={styles.cardMuted}>За запитом «{query.trim()}» студій не знайдено.</Text>
      <Pressable accessibilityRole="button" testID="location-clear-search" onPress={onClear}>
        <Text style={styles.ctaLabel}>Показати всі студії</Text>
      </Pressable>
    </View>
  );
}

function cityOf(location: LocationDto): string | null {
  return location.addressParts?.city?.trim() || null;
}

function CityPills({
  cities,
  value,
  onChange,
}: {
  cities: string[];
  value: string;
  onChange: (city: string) => void;
}) {
  if (cities.length <= 1) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
      {['all', ...cities].map((city) => (
        <Pressable
          key={city}
          accessibilityRole="button"
          accessibilityState={{ selected: value === city }}
          testID={`location-city-${city}`}
          onPress={() => onChange(city)}
        >
          <Text style={value === city ? styles.ctaLabel : styles.cardMuted}>
            {city === 'all' ? 'Усі міста' : city}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function FilteredCards({
  locations,
  query,
  onClear,
  coords,
}: {
  locations: LocationDto[];
  query: string;
  onClear: () => void;
  coords: Coordinates | null;
}) {
  const visible = filterLocationsByNameOrStreet(locations, query);
  if (query.trim() && visible.length === 0)
    return <LocationNoMatch query={query} onClear={onClear} />;
  return <LocationCityGroups locations={coords ? sortByDistance(visible, coords) : visible} />;
}

export function LocationSearchSection({
  section,
  onRetry,
}: {
  section: StartupSection<LocationDto[]>;
  onRetry?: (() => void) | undefined;
}) {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('all');
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [geo, setGeo] = useState<'idle' | 'loading' | 'error'>('idle');
  const loaded = section.status === 'ready' && section.data.length > 0;
  const cities = loaded
    ? [...new Set(section.data.map(cityOf).filter((name): name is string => Boolean(name)))]
    : [];
  const inCity =
    loaded && city !== 'all' ? section.data.filter((location) => cityOf(location) === city) : section.data;
  const locate = geolocation();

  const findMe = () => {
    if (!locate) return;
    setGeo('loading');
    locate.getCurrentPosition(
      (position) => {
        setCoords(position.coords);
        setGeo('idle');
      },
      () => setGeo('error')
    );
  };

  return (
    <>
      <LocationNameField value={query} onChange={setQuery} />
      {loaded ? (
        <>
          <CityPills cities={cities} value={city} onChange={setCity} />
          {locate ? (
            <Pressable accessibilityRole="button" testID="location-near-me" onPress={findMe}>
              <Text style={styles.ctaLabel}>
                {geo === 'loading' ? 'Шукаємо найближчі…' : 'Біля мене'}
              </Text>
            </Pressable>
          ) : null}
          {geo === 'error' ? (
            <Text style={styles.cardMuted} testID="location-near-me-error">
              Не вдалося визначити місце. Показуємо всі студії.
            </Text>
          ) : null}
          <FilteredCards
            locations={inCity}
            query={query}
            onClear={() => setQuery('')}
            coords={coords}
          />
        </>
      ) : (
        <LocationsSection section={section} onRetry={onRetry} />
      )}
    </>
  );
}
