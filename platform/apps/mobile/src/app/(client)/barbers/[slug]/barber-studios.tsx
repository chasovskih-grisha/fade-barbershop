import React from 'react';
import { Pressable, Text, View } from 'react-native';
import type { StudioRoster } from '../../../../lib/api/studio-roster';
import { styles } from '../../../index.styles';

/**
 * Студії, де працює майстер (T-4861b). Рядок відкриває наявний екран студії
 * за кодом локації; без призначення секції немає (T-4861).
 */
export function BarberStudios({
  studios,
  onOpen,
}: {
  studios: StudioRoster[];
  onOpen: (code: string) => void;
}) {
  if (studios.length === 0) return null;

  return (
    <View style={{ marginTop: 24, gap: 8 }}>
      <Text style={styles.sectionTitle}>Студії</Text>
      {studios.map((studio) => (
        <Pressable
          key={studio.code}
          accessibilityRole="button"
          accessibilityLabel={`Студія ${studio.name}`}
          testID={`barber-studio-${studio.code}`}
          style={styles.card}
          onPress={() => onOpen(studio.code)}
        >
          <Text style={styles.cardTitle}>{studio.name}</Text>
          {studio.city ? <Text style={styles.cardMuted}>{studio.city}</Text> : null}
        </Pressable>
      ))}
    </View>
  );
}
