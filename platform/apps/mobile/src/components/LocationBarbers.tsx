import React, { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { fetchBarbers, listedBarbers, type BarberDto } from '../lib/api/barbers';
import { BarberPortrait } from './BarberPortrait';
import { styles } from '../app/index.styles';

// T-4836b: майстри однієї студії на екрані студії — те саме дзеркало, що на
// сайті (T-4836a). Список приходить із locationId студії, а не з першої
// локації; вимкнений майстер не показується, порожній список не лишає
// заголовка без людей.

export function LocationBarbers({
  locationId,
  onOpen,
}: {
  locationId: string;
  onOpen: (id: string) => void;
}) {
  const [barbers, setBarbers] = useState<BarberDto[]>([]);

  useEffect(() => {
    let mounted = true;
    setBarbers([]);
    fetchBarbers(locationId)
      .then((people) => {
        if (mounted) setBarbers(listedBarbers(people));
      })
      .catch(() => {
        if (mounted) setBarbers([]);
      });
    return () => {
      mounted = false;
    };
  }, [locationId]);

  if (barbers.length === 0) return null;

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
