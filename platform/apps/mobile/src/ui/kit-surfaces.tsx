import React from 'react';
import { View, Text } from 'react-native';
import { styles } from './kit-styles';

export function MobileCard({ children }: { children: React.ReactNode }) {
  return <View style={styles.card}>{children}</View>;
}

export function MobileSkeleton({ testID }: { testID?: string }) {
  return (
    <View testID={testID || 'loading-skeleton'} style={styles.skeleton}>
      <Text style={styles.skeletonText}>Завантаження...</Text>
    </View>
  );
}

export function MobileEmptyState({ message }: { message: string }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

export function MobileToast({ message }: { message: string }) {
  return (
    <View testID="mobile-toast" style={styles.toast}>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}
