import { Card, Badge } from '@fade/ui';
import {
  certificateStatus,
  formatDate,
  formatHryvnia,
  type GiftCertificate,
  type GiftStatus,
} from '@/lib/gift/certificate';

const STATUS_LABEL: Record<GiftStatus, string> = {
  active: 'Активний',
  partially_used: 'Частково використаний',
  used: 'Використаний',
  expired: 'Прострочений',
  cancelled: 'Скасований',
};

const STATUS_TONE: Record<GiftStatus, 'success' | 'warning' | 'neutral' | 'danger'> = {
  active: 'success',
  partially_used: 'warning',
  used: 'neutral',
  expired: 'neutral',
  cancelled: 'danger',
};

/**
 * «Мої сертифікати» в кабінеті (GFT-WEB-03).
 *
 * Показуємо код, залишок і строк дії — саме те, що потрібно назвати барберу на
 * місці. Залишок не перераховується з номіналу: після часткового погашення він
 * менший, і саме він є правдою (GFT-004).
 */
export function MyCertificates({
  certificates,
  now,
}: {
  certificates: GiftCertificate[];
  now?: Date;
}) {
  if (certificates.length === 0) {
    return (
      <Card>
        <h2>Мої сертифікати</h2>
        <p>У вас ще немає сертифікатів.</p>
      </Card>
    );
  }

  return (
    <Card>
      <h2>Мої сертифікати</h2>
      <ul>
        {certificates.map((cert) => {
          const status = certificateStatus(cert, now);
          return (
            <li key={cert.code}>
              <p>{cert.code}</p>
              <p>Залишок: {formatHryvnia(cert.balance)}</p>
              <p>Діє до {formatDate(cert.expiresAt)}</p>
              <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
