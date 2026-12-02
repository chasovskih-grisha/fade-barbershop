import React from 'react';
import { Pressable, Text } from 'react-native';
import { styles } from '../../../index.styles';
import { shareLocation } from '../../../../lib/share';

export function ShareStudioButton({ name, code }: { name: string; code: string }) {
  const share = async () => {
    try {
      await shareLocation(name, code);
    } catch {
      // Гість закрив системне вікно — це не подія поширення.
    }
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Поділитися студією ${name}`}
      testID="share-location"
      style={styles.cta}
      onPress={share}
    >
      <Text style={styles.ctaLabel}>Поділитися</Text>
    </Pressable>
  );
}
