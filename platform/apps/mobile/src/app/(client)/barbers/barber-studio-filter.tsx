import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { tokens } from '@fade/design-tokens';
import type { StudioRoster } from '../../../lib/api/studio-roster';

// Одна студія з мережі або вся мережа. Фільтр лише вибирає групи; він не
// змінює payload і не ховає людей з інших студій назавжди (T-4852b).
export function BarberStudioFilter({
  studios,
  value,
  onChange,
}: {
  studios: StudioRoster[];
  value: string;
  onChange: (code: string) => void;
}) {
  if (studios.length <= 1) return null;
  const options = [{ code: 'all', name: 'Усі студії' }, ...studios.map(({ code, name }) => ({ code, name }))];

  return (
    <View style={filter.row} accessibilityRole="toolbar" accessibilityLabel="Фільтр за студією">
      {options.map((option) => {
        const selected = option.code === value;
        return (
          <Pressable
            key={option.code}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            testID={`studio-filter-${option.code}`}
            style={[filter.pill, selected && filter.pillActive]}
            onPress={() => onChange(option.code)}
          >
            <Text style={[filter.label, selected && filter.labelActive]}>{option.name}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const filter = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 16 },
  pill: {
    backgroundColor: tokens.color.surface.sunken.value,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: tokens.color.border.default.value,
    borderRadius: tokens.radius.pill.value,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  pillActive: {
    backgroundColor: tokens.color.accent.solid.value,
    borderColor: tokens.color.accent.solid.value,
  },
  label: { color: tokens.color.text.secondary.value, fontSize: tokens.typography.fontSize.caption.value },
  labelActive: { color: tokens.color.accent.onSolid.value, fontWeight: '600' },
});
