import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fetchLocations, LocationDto } from '../../../../lib/api/locations';
import { LocationChairLine } from '../../../../components/LocationChairLine';
import { LocationMapPin } from '../../../../components/LocationMapPin';
import { LocationGallery } from '../../../../components/LocationGallery';
import { LocationBarbers } from '../../../../components/LocationBarbers';
import { LocationPrices } from '../../../../components/LocationPrices';
import { LocationInactive } from '../../../../components/LocationInactive';
import { LocationLoading, LocationNotFound } from './location-screen-states';
import { ShareStudioButton } from './ShareStudioButton';
import { barberHref, barbersHref } from '../../../../lib/routes';
import { styles } from '../../../index.styles';

export default function LocationScreen() {
  const { code, from } = useLocalSearchParams<{ code: string; from?: string }>();
  const router = useRouter();
  const [location, setLocation] = useState<LocationDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let mounted = true;
    fetchLocations()
      .then((locs) => {
        if (!mounted) return;
        const found = locs.find((l) => l.code === code);
        if (found) {
          setLocation(found);
        } else {
          setError(true);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setError(true);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [code]);

  if (loading) return <LocationLoading />;

  if (error || !location) {
    return <LocationNotFound code={code ?? ''} onBack={() => router.push('/')} />;
  }

  // T-4839b: вимкнена студія не пропонує запис, навіть якщо посилання на неї
  // ще живе в пошті чи закладці.
  if (!location.active) {
    return <LocationInactive name={location.name} onBack={() => router.push('/')} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          from === 'barbers'
            ? `Назад до майстрів студії ${location.name}`
            : `Назад до списку студій, ${location.name}`
        }
        testID="studio-back"
        style={{ marginBottom: 16 }}
        onPress={() =>
          router.push(from === 'barbers' ? barbersHref({ studio: location.code }) : '/')
        }
      >
        <Text style={styles.cardMuted}>
          {from === 'barbers' ? '← До майстрів' : '← Назад до списку'}
        </Text>
      </Pressable>

      <Text style={styles.hero} testID="studio-name">
        {location.name}
      </Text>
      <Text style={styles.heroSub} testID="studio-address" selectable>
        {location.address}
      </Text>
      {location.addressParts?.city ? (
        <Text style={styles.heroSub} testID="studio-city">
          {location.addressParts.city}
        </Text>
      ) : null}
      <LocationMapPin address={location.address} lat={location.lat} lng={location.lng} />
      <LocationChairLine chairs={location.chairs} />
      <LocationGallery photos={location.photos} />
      <LocationBarbers locationId={location.id} onOpen={(id) => router.push(barberHref(id))} />
      <LocationPrices locationId={location.id} />

      <View style={{ marginTop: 24, gap: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Записатися до студії ${location.name}`}
          testID="studio-book"
          style={styles.cta}
          onPress={() =>
            router.push({ pathname: '/(client)/booking', params: { locationCode: location.code } })
          }
        >
          <Text style={styles.ctaLabel}>Записатися</Text>
        </Pressable>
        <ShareStudioButton name={location.name} code={location.code} />
      </View>
    </ScrollView>
  );
}
