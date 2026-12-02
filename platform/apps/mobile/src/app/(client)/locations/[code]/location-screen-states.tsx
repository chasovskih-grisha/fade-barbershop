import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { styles } from '../../../index.styles';

// T-4844: стани шкаралупи екрана студії окремо від вмісту, щоб маршрут
// лишався в межах 100 рядків (ADR 0019).

export function LocationLoading() {
  return (
    <View style={[styles.content, { justifyContent: 'center', alignItems: 'center' }]}>
      <Text testID="loading-skeleton" style={styles.cardMuted}>
        Завантаження...
      </Text>
    </View>
  );
}

export function LocationNotFound({ code, onBack }: { code: string; onBack: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.hero}>Студію не знайдено</Text>
      <Text style={styles.cardMuted}>Локацію з кодом {code} не знайдено в системі.</Text>
      <Pressable accessibilityRole="button" style={styles.cta} onPress={onBack}>
        <Text style={styles.ctaLabel}>До списку локацій</Text>
      </Pressable>
    </ScrollView>
  );
}
