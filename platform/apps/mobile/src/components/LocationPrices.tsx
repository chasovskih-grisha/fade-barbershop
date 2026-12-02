import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { fetchLocationPrices, type LocationPriceDto } from '../lib/api/catalog';
import { styles } from '../app/index.styles';

// T-4837b: ціни однієї студії на її екрані — те саме джерело, що на сайті
// (T-4837a): /public/services/active?locationId=. Головна лишається без цін
// (T-4849), а порожній або недоступний каталог не лишає заголовка.

export function LocationPrices({ locationId }: { locationId: string }) {
  const [prices, setPrices] = useState<LocationPriceDto[]>([]);

  useEffect(() => {
    let mounted = true;
    setPrices([]);
    fetchLocationPrices(locationId)
      .then((items) => {
        if (mounted) setPrices(items);
      })
      .catch(() => {
        if (mounted) setPrices([]);
      });
    return () => {
      mounted = false;
    };
  }, [locationId]);

  if (prices.length === 0) return null;

  return (
    <View style={{ marginTop: 24, gap: 8 }}>
      <Text style={styles.sectionTitle}>Послуги та ціни</Text>
      {prices.map((item) => (
        <View
          key={item.id}
          testID={`location-price-${item.id}`}
          style={[styles.row, { alignItems: 'baseline' }]}
        >
          <View style={styles.rowBody}>
            <Text style={styles.rowTitle}>{item.name}</Text>
            <Text style={styles.cardMuted}>{item.duration} хв</Text>
          </View>
          <Text style={styles.rowTitle}>
            {item.price > 0 ? `${item.price} ₴` : 'Ціна уточнюється'}
          </Text>
        </View>
      ))}
    </View>
  );
}
