import React from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { styles } from './index.styles';
import { LocationDto } from '../lib/api/locations';
import { ServiceDto } from '../lib/api/catalog';
import type { StartupSection } from '../lib/use-startup-data';
import { ServicesSection } from './home-sections';
import { LocationSearchSection } from './location-search-section';

export function IndexHome({
  stale,
  locations,
  services,
  pushError = null,
  onEnablePush,
  onRetryLocations,
  onRetryServices,
}: {
  stale: boolean;
  locations: StartupSection<LocationDto[]>;
  services: StartupSection<ServiceDto[]>;
  pushError?: string | null;
  onEnablePush?: () => void;
  onRetryLocations?: () => void;
  onRetryServices?: () => void;
}) {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <View accessibilityLabel="FADE" testID="brand-lockup" style={{ gap: 8 }}>
        <Text style={styles.brand}>FADE / KYIV</Text>
        <Text style={styles.hero} testID="home-hero">Чоловіча стрижка без зайвого шуму.</Text>
        <Text style={styles.heroSub}>Приватні студії на два крісла. Оберіть локацію й запишіться за хвилину.</Text>
      </View>

      <Pressable accessibilityRole="button" style={styles.cta} onPress={() => router.push('/(client)/account/appointments')}>
        <Text style={styles.ctaLabel}>Мої записи / увійти</Text>
      </Pressable>

      {stale ? (
        <View testID="offline-banner" style={styles.offlineBanner}>
          <Text style={styles.offlineText}>Офлайн: показано збережені дані. Вони оновляться, коли зʼявиться мережа.</Text>
        </View>
      ) : null}

      {pushError ? (
        <View testID="push-permission-notice" style={styles.offlineBanner}>
          <Text style={styles.offlineText}>{pushError}</Text>
          {onEnablePush ? (
            <Pressable accessibilityRole="button" onPress={onEnablePush}>
              <Text style={[styles.navItemActive, { textDecorationLine: 'underline' }]}>Увімкнути сповіщення</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      <View style={{ gap: 12 }}>
        <Text style={styles.sectionTitle}>Студії</Text>
        <LocationSearchSection section={locations} onRetry={onRetryLocations} />
      </View>

      <View style={{ gap: 12 }}>
        <Text style={styles.sectionTitle}>Послуги</Text>
        <ServicesSection section={services} onRetry={onRetryServices} />
      </View>

      <View style={styles.navAnchor}>
        <Text style={styles.sectionTitle}>Акаунт</Text>
        <Pressable accessibilityRole="button" style={[styles.cta, styles.navCta]} onPress={() => router.push('/(client)/account/devices')}>
          <Text style={[styles.ctaLabel, { color: '#F4F4F6' }]}>Пристрої та сповіщення</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
