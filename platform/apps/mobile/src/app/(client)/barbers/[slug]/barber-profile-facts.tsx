import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '@fade/design-tokens';
import { styles } from '../../../index.styles';

// T-4851b продовжений на профіль: показуємо лише те, що прийшло в записі.
// Немає досвіду й спеціалізацій — немає блоку; жодних вигаданих років.
export function BarberProfileFacts({
  experience,
  specialties,
}: {
  experience?: string | undefined;
  specialties?: string[] | undefined;
}) {
  // Одна спеціалізація — один чип: пробіли й дублі не роблять другу навичку.
  const chips = [...new Set((specialties ?? []).map((item) => item.trim()).filter(Boolean))];
  if (!experience && chips.length === 0) return null;

  return (
    <View testID="barber-facts" style={facts.wrap}>
      {experience ? (
        <View>
          <Text style={styles.cardLabel}>Досвід роботи</Text>
          <Text style={styles.cardTitle} testID="barber-experience">
            {experience}
          </Text>
        </View>
      ) : null}
      {chips.length > 0 ? (
        <View>
          <Text style={styles.cardLabel}>Спеціалізації</Text>
          <View style={facts.chips}>
            {chips.map((chip) => (
              <Text key={chip} testID={`barber-specialty-${chip}`} style={facts.chip}>
                {chip}
              </Text>
            ))}
          </View>
        </View>
      ) : null}
    </View>
  );
}

const facts = StyleSheet.create({
  wrap: { marginTop: 16, gap: 12 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  chip: {
    color: tokens.color.text.secondary.value,
    fontSize: tokens.typography.fontSize.caption.value,
    backgroundColor: tokens.color.surface.raised.value,
    borderRadius: tokens.radius.card.value,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
