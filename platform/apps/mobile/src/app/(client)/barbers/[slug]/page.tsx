import React, { useEffect } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { BarberPortrait } from '../../../../components/BarberPortrait';
import {
  BarberInactiveState,
  BarberLoadErrorState,
  BarberLoadingState,
  BarberNotFoundState,
} from './barber-screen-states';
import { BarberStudios } from './barber-studios';
import { useBarberScreen } from './use-barber-screen';
import { BarberProfileFacts } from './barber-profile-facts';
import { BarberServices } from './barber-services';
import { useBarberServices } from './use-barber-services';
import { styles } from '../../../index.styles';
import { barbersHref, bookingHref, locationHref } from '../../../../lib/routes';
import { shareBarberProfile } from '../../../../lib/share';
import { trackBarberEvent } from '../../../../lib/analytics';

export default function BarberScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { barber, studios, loading, error, retry } = useBarberScreen(slug || '');
  const services = useBarberServices();

  useEffect(() => {
    if (barber) trackBarberEvent('barber_profile_viewed', { barber_id: barber.id });
  }, [barber]);

  if (loading) return <BarberLoadingState />;

  const backToDirectory = () => router.push(barbersHref());

  // Мережа впала — це не «майстра не існує»: екран дає повтор (T-4868).
  if (error) return <BarberLoadErrorState onRetry={retry} onBack={backToDirectory} />;

  if (!barber) return <BarberNotFoundState slug={slug || ''} onBack={backToDirectory} />;

  if (barber.active === false) {
    return <BarberInactiveState name={barber.name} onBack={backToDirectory} />;
  }

  const share = async () => {
    try {
      await shareBarberProfile(barber.name, slug || barber.id);
      trackBarberEvent('barber_shared', {
        barber_id: barber.id,
        method: 'share_sheet',
      });
    } catch {
      // Гість закрив системне вікно — це не подія поширення.
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable accessibilityRole="button" style={styles.back} onPress={backToDirectory}>
        <Text style={styles.cardMuted} testID="back-button">
          ← Назад до майстрів
        </Text>
      </Pressable>

      <BarberPortrait name={barber.name} photo={barber.photo} variant="screen" />

      <Text style={styles.hero} testID="barber-name">
        {barber.name}
      </Text>
      {barber.locationName ? (
        <Text style={styles.heroSub} testID="barber-location">
          {barber.locationName}
        </Text>
      ) : null}

      <BarberProfileFacts
        experience={barber.experience}
        specialties={barber.specialties}
      />

      <BarberStudios studios={studios} onOpen={(code) => router.push(locationHref(code))} />

      <BarberServices
        services={services.services}
        loading={services.loading}
        failed={services.failed}
      />

      <View style={{ marginTop: 24, gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Записатися до ${barber.name}`}
          style={styles.cta}
          onPress={() => {
            trackBarberEvent('barber_book_clicked', { barber_id: barber.id });
            router.push(bookingHref(barber.id));
          }}
        >
          <Text style={styles.ctaLabel}>Записатися</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Поділитися профілем ${barber.name}`}
          testID="share-barber"
          style={styles.cta}
          onPress={share}
        >
          <Text style={styles.ctaLabel}>Поділитися</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
