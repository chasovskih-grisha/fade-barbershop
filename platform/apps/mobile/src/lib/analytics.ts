// Події поверхонь майстра в застосунку. Провайдер (Amplitude, T-4575) ще не
// підключений, тож модуль не вигадує мережевих відправок: він приймає sink і
// мовчить, доки його немає. Імена подій збігаються з веб-воронкою (T-4576).

export type BarberAnalyticsEvent =
  | 'barber_directory_viewed'
  | 'barber_profile_viewed'
  | 'barber_shared'
  | 'barber_book_clicked';

export interface BarberAnalyticsParams {
  barber_id?: string;
  studio_count?: number;
  method?: 'share_sheet';
}

type AnalyticsSink = (event: BarberAnalyticsEvent, params: BarberAnalyticsParams) => void;

let sink: AnalyticsSink | null = null;

export function setAnalyticsSink(next: AnalyticsSink | null): void {
  sink = next;
}

export function trackBarberEvent(
  event: BarberAnalyticsEvent,
  params: BarberAnalyticsParams = {}
): void {
  sink?.(event, params);
}
