import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { styles } from './index.styles';
import type { LocationDto } from '../lib/api/locations';
import type { StartupSection } from '../lib/use-startup-data';
import { LocationsSection } from './home-sections';
import { LocationCityGroups } from './location-city-groups';
import { LocationNameField } from './location-name-field';
import { filterLocationsByNameOrStreet } from './location-name-filter';

// T-4828b: пошук живе всередині секції локацій, тож «Послуги» він не чіпає.
// Промах — речення й контроль «Показати всі студії», а не порожній каталог
// («Студій поки немає») і не порожній екран.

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

function FilteredCards({
  locations,
  query,
  onClear,
}: {
  locations: LocationDto[];
  query: string;
  onClear: () => void;
}) {
  const visible = filterLocationsByNameOrStreet(locations, query);
  if (query.trim() && visible.length === 0)
    return <LocationNoMatch query={query} onClear={onClear} />;
  return <LocationCityGroups locations={visible} />;
}

export function LocationSearchSection({
  section,
  onRetry,
}: {
  section: StartupSection<LocationDto[]>;
  onRetry?: (() => void) | undefined;
}) {
  const [query, setQuery] = useState('');
  const loaded = section.status === 'ready' && section.data.length > 0;

  return (
    <>
      <LocationNameField value={query} onChange={setQuery} />
      {loaded ? (
        <FilteredCards locations={section.data} query={query} onClear={() => setQuery('')} />
      ) : (
        <LocationsSection section={section} onRetry={onRetry} />
      )}
    </>
  );
}
