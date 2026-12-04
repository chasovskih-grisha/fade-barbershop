import React from 'react';
import { Text, View } from 'react-native';
import type { StudioRoster } from '../../../lib/api/studio-roster';
import { BarberCard } from '../../../components/BarberCard';
import { styles } from '../../index.styles';
import { BarberDirectoryEmpty, BarberDirectoryNoMatch } from './barber-directory-states';
import { filterRostersByNames } from './filter-rosters-by-name';
import { listedBarbers } from '../../../lib/api/barbers';

/** Групи довідника: заголовок студії, під ним її люди (T-4852b). */
export function BarberStudioGroups({
  studios,
  query = '',
  studioCode = 'all',
  onOpen,
  onOpenStudio,
}: {
  studios: StudioRoster[];
  query?: string;
  /** Код обраної студії або «all» для всієї мережі. */
  studioCode?: string;
  onOpen: (id: string) => void;
  onOpenStudio: (code: string) => void;
}) {
  if (studios.length === 0) return <BarberDirectoryEmpty />;
  const inStudio =
    studioCode === 'all' ? studios : studios.filter((studio) => studio.code === studioCode);
  if (inStudio.length === 0) return <BarberDirectoryEmpty />;
  const filtered = filterRostersByNames(inStudio, query);
  // T-4857b: промах за імʼям — речення, а не порожній екран і не «майстрів немає».
  if (filtered.length === 0) return <BarberDirectoryNoMatch query={query} />;

  return (
    <View style={{ marginTop: 16, gap: 16 }}>
      {filtered.map((studio) => (
        <View key={studio.code}>
          <Text style={styles.sectionTitle} testID={`studio-${studio.code}`}>
            {studio.name}
          </Text>
          {listedBarbers(studio.barbers).map((barber) => (
            <BarberCard
              key={barber.id}
              barber={barber}
              studioCode={studio.code}
              onOpenStudio={onOpenStudio}
              onPress={() => onOpen(barber.id)}
            />
          ))}
        </View>
      ))}
    </View>
  );
}
