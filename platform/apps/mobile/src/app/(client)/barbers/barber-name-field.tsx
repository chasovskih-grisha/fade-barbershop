import React from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { tokens } from '@fade/design-tokens';

const styles = StyleSheet.create({
  row: { marginBottom: 12 },
  input: {
    backgroundColor: tokens.color.surface.raised.value,
    borderRadius: tokens.radius.card.value,
    color: tokens.color.text.primary.value,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});

/** T-4857b: один рядок над списком; список скролиться під ним. */
export function BarberNameField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.row}>
      <TextInput
        testID="barber-name-field"
        accessibilityLabel="Знайти майстра за імʼям"
        placeholder="Імʼя майстра"
        placeholderTextColor={tokens.color.text.muted.value}
        value={value}
        onChangeText={onChange}
        style={styles.input}
      />
    </View>
  );
}
