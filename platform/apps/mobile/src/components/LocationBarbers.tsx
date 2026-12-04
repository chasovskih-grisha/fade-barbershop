import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fetchBarbers, listedBarbers, type BarberDto } from '../lib/api/barbers';
import { BarberPortrait } from './BarberPortrait';
import { styles } from '../app/index.styles';

// T-4836b: майстри однієї студії на екрані студії — те саме дзеркало, що на
// сайті (T-4836a). Список приходить із locationId студії, а не з першої
// локації; вимкнений майстер не показується, порожній список не лишає
// заголовка без людей.
//
// A failed request is not an empty studio: the section says so and offers a
// retry, so support can tell "no assignments" from "the roster is down".

export function LocationBarbers({
  locationId,
  onOpen,
}: {
  locationId: string;
  onOpen: (id: string) => void;
}) {
  const [barbers, setBarbers] = useState<BarberDto[]>([]);
  const [state, setState] = useState<'loading' | 'ok' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let mounted = true;
    setState('loading');
    setBarbers([]);
    fetchBarbers(locationId)
      .then((people) => {
        if (!mounted) return;
        setBarbers(listedBarbers(people));
        setState('ok');
      })
      .catch(() => {
        if (mounted) setState('error');
      });
    return () => {
      mounted = false;
    };
  }, [locationId, attempt]);

  if (state === 'error') {
    return (
      <View style={{ marginTop: 24, gap: 8 }} testID="location-barbers-error">
        <Text style={styles.sectionTitle}>Майстри</Text>
        <Text style={styles.cardMuted}>Не вдалося завантажити майстрів студії.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Спробувати завантажити майстрів ще раз"
          testID="location-barbers-retry"
          style={styles.cta}
          onPress={() => setAttempt((value) => value + 1)}
        >
          <Text style={styles.ctaLabel}>Спробувати ще раз</Text>
        </Pressable>
      </View>
    );
  }

  if (state === 'loading' || barbers.length === 0) return null;

  return (
    <View style={{ marginTop: 24, gap: 8 }}>
      <Text style={styles.sectionTitle}>Майстри</Text>
      {barbers.map((barber) => (
        <Pressable
          key={barber.id}
          accessibilityRole="button"
          accessibilityLabel={barber.name}
          testID={`location-barber-${barber.id}`}
          style={[styles.card, { flexDirection: 'row', alignItems: 'center', gap: 12 }]}
          onPress={() => onOpen(barber.id)}
        >
          <BarberPortrait name={barber.name} photo={barber.photo} />
          <Text style={styles.cardTitle}>{barber.name}</Text>
        </Pressable>
      ))}
    </View>
  );
}
