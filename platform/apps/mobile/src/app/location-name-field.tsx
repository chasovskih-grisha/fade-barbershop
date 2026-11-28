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

/** T-4828b: один рядок над картками; список скролиться під ним. */
export function LocationNameField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.row}>
      <TextInput
        testID="location-name-field"
        accessibilityLabel="Знайти студію"
        placeholder="Назва або вулиця"
        placeholderTextColor={tokens.color.text.muted.value}
        value={value}
        onChangeText={onChange}
        style={styles.input}
      />
    </View>
  );
}
