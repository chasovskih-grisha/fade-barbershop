import React from 'react';
import { Pressable, ScrollView, Text } from 'react-native';
import { styles } from '../app/index.styles';

// T-4839b: вимкнена студія за прямим посиланням — не порожнеча й не 404.
// Екран називає студію, каже, що запис тут недоступний, і веде на список;
// контролу запису немає, як і на сайті (T-4839a).

export function LocationInactive({ name, onBack }: { name: string; onBack: () => void }) {
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.hero} testID="studio-name">
        {name}
      </Text>
      <Text style={styles.heroSub} testID="inactive-studio-title">
        Ця локація тимчасово не приймає записів
      </Text>
      <Text style={styles.cardMuted} testID="inactive-studio-copy">
        Адміністратор вимкнув її, тож вікна запису тут не показуються. Скористайтеся іншою
        локацією — вони працюють як завжди.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Обрати іншу локацію"
        testID="inactive-studio-back"
        style={[styles.cta, { marginTop: 24 }]}
        onPress={onBack}
      >
        <Text style={styles.ctaLabel}>Обрати іншу локацію</Text>
      </Pressable>
    </ScrollView>
  );
}
