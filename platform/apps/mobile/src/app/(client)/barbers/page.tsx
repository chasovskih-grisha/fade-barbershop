import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, Text, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fetchBarbersByStudio, type StudioRoster } from '../../../lib/api/studio-roster';
import { styles } from '../../index.styles';
import { barberHref, homeHref, locationHref } from '../../../lib/routes';
import { BarberDirectoryError, BarberDirectorySkeleton } from './barber-directory-states';
import { BarberStudioGroups } from './barber-studio-groups';
import { BarberNameField } from './barber-name-field';
import { BarberStudioFilter } from './barber-studio-filter';
import { trackBarberEvent } from '../../../lib/analytics';

export default function BarbersDirectoryScreen() {
  const router = useRouter();
  const { studio } = useLocalSearchParams<{ studio?: string }>();
  const [studios, setStudios] = useState<StudioRoster[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  // T-4868: повтор — це новий прогін того самого завантаження, а не вихід на
  // головну: збій мережі не має відбирати в гостя довідник.
  const [attempt, setAttempt] = useState(0);
  // T-4857b: поле звужує картки, а не викидає гостя з довідника.
  const [query, setQuery] = useState('');
  // Студія звужує довідник до одного заголовка; «all» — уся мережа.
  const [studioCode, setStudioCode] = useState(studio ?? 'all');

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    setError(false);
    // T-4852b: довідник групує студії так само, як сайт (T-4852a).
    fetchBarbersByStudio()
      .then((rosters) => {
        if (mounted) setStudios(rosters);
      })
      .catch(() => {
        if (mounted) setError(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [attempt]);

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  // A stale `?studio=` link must fall back to the whole network, not an empty
  // directory: the code is only a filter, never a claim that the studio exists.
  useEffect(() => {
    if (studioCode === 'all' || studios.length === 0) return;
    if (!studios.some((item) => item.code === studioCode)) setStudioCode('all');
  }, [studioCode, studios]);

  useEffect(() => {
    if (loading || error) return;
    trackBarberEvent('barber_directory_viewed', { studio_count: studios.length });
  }, [loading, error, studios.length]);

  if (loading) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hero} testID="directory-title">
          Наші майстри
        </Text>
        <BarberDirectorySkeleton />
      </ScrollView>
    );
  }

  if (error) {
    return (
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.hero} testID="directory-title">
          Наші майстри
        </Text>
        <BarberDirectoryError onRetry={retry} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable
        accessibilityRole="button"
        style={{ marginBottom: 16 }}
        onPress={() => router.push(homeHref())}
      >
        <Text style={styles.cardMuted} testID="back-home">
          ← На головну
        </Text>
      </Pressable>

      <Text style={styles.hero} testID="directory-title">
        Наші майстри
      </Text>
      <Text style={styles.heroSub}>Оберіть барбера для запису</Text>

      <BarberNameField value={query} onChange={setQuery} />
      <BarberStudioFilter studios={studios} value={studioCode} onChange={setStudioCode} />
      <BarberStudioGroups
        studios={studios}
        query={query}
        studioCode={studioCode}
        onOpen={(id) => router.push(barberHref(id))}
        onOpenStudio={(code) => router.push(locationHref(code, 'barbers'))}
      />
    </ScrollView>
  );
}
