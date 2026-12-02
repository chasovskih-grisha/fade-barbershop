import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { tokens } from '@fade/design-tokens';
import { styles } from '../../../index.styles';
import type { ServiceDto } from '../../../../lib/api/catalog';

// Ті самі правила, що на сайті (T-4477a): ціна з каталогу, нуль — «уточнюється»,
// збій каталогу — чесний рядок, а не порожній список.
export function BarberServices({
  services,
  loading,
  failed,
}: {
  services: ServiceDto[];
  loading: boolean;
  failed: boolean;
}) {
  return (
    <View testID="barber-services" style={servicesStyle.wrap}>
      <Text style={styles.sectionTitle}>Послуги та ціни</Text>
      {loading ? <Text style={styles.cardMuted}>Завантаження послуг…</Text> : null}
      {!loading && failed ? (
        <Text style={styles.cardMuted}>Послуги тимчасово недоступні.</Text>
      ) : null}
      {!loading && !failed && services.length === 0 ? (
        <Text style={styles.cardMuted}>
          Перелік послуг з&apos;явиться, щойно студія його опублікує.
        </Text>
      ) : null}
      {!loading && !failed
        ? services.map((service) => (
            <View key={service.id} style={servicesStyle.row}>
              <Text style={servicesStyle.name}>{service.name}</Text>
              <Text style={servicesStyle.price}>
                {service.price > 0 ? `${service.price} ₴` : 'Ціна уточнюється'}
              </Text>
            </View>
          ))
        : null}
    </View>
  );
}

const servicesStyle = StyleSheet.create({
  wrap: { marginTop: 24, gap: 8 },
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: tokens.color.border.default.value,
    paddingBottom: 8,
  },
  name: { flex: 1, color: tokens.color.text.primary.value, fontSize: tokens.typography.fontSize.body.value },
  price: { color: tokens.color.text.primary.value, fontSize: tokens.typography.fontSize.body.value, fontWeight: '600' },
});
