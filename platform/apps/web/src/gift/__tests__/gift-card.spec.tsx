// T-211: поверхні сертифікатів. Публічна /gift купує без логіну (GFT-WEB-01/02),
// кабінет показує код, залишок і строк (GFT-WEB-03), а списання не торкається
// ціни: сертифікат лише оплачує `FinalPrice` (GFT-002), і не списується, коли
// візит безкоштовний (GFT-006).
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { GiftNominalPicker } from '../GiftNominalPicker';
import { MyCertificates } from '../MyCertificates';
import {
  canPayWithCertificate,
  certificateStatus,
  expiryFrom,
  formatDate,
  formatHryvnia,
  isNominalValid,
  isRedeemable,
  splitPayment,
  type GiftCertificate,
} from '@/lib/gift/certificate';

const cert = (overrides: Partial<GiftCertificate> = {}): GiftCertificate => ({
  code: 'GFT-2026-0001',
  nominal: 1000,
  balance: 1000,
  purchasedAt: '2026-01-15T10:00:00.000Z',
  expiresAt: '2027-01-15T10:00:00.000Z',
  ...overrides,
});

const now = new Date('2026-06-01T00:00:00.000Z');

describe('GiftNominalPicker (GFT-WEB-01/02)', () => {
  it('показує три кроки і вимкнений CTA, доки немає номіналу й телефону', () => {
    render(<GiftNominalPicker />);

    expect(screen.getByText('Обери номінал сертифіката')).toBeInTheDocument();
    expect(screen.getByText('Оплати карткою — логін не потрібен')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Купити' })).toBeDisabled();
  });

  it('номінал без телефону не активує оплату', () => {
    render(<GiftNominalPicker />);

    // Доступна назва нормалізується без NBSP (getByLabelText згортає його в
    // звичайний пробіл), тому запит будуємо з ASCII-пробілом.
    fireEvent.click(screen.getByLabelText(formatHryvnia(1000).replace(/\u00A0/g, ' ')));

    expect(screen.getByRole('button', { name: 'Купити' })).toBeDisabled();
  });

  it('номінал і телефон купують без жодного запиту до логіну', () => {
    const onPurchase = jest.fn();
    const fetchMock = jest.fn();
    global.fetch = fetchMock as never;
    render(<GiftNominalPicker onPurchase={onPurchase} />);

    fireEvent.click(screen.getByLabelText(formatHryvnia(500)));
    fireEvent.change(screen.getByLabelText('Телефон покупця'), {
      target: { value: ' +380671112233 ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Купити' }));

    expect(onPurchase).toHaveBeenCalledWith({ nominal: 500, phone: '+380671112233' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('номінал поза набором адмінки не купується', () => {
    render(<GiftNominalPicker nominals={[500, 1000]} />);

    expect(screen.queryByLabelText(formatHryvnia(2000))).not.toBeInTheDocument();
  });
});

describe('MyCertificates (GFT-WEB-03)', () => {
  it('порожній кабінет показує запрошення, а не вигаданий сертифікат', () => {
    render(<MyCertificates certificates={[]} now={now} />);

    expect(screen.getByText('У вас ще немає сертифікатів.')).toBeInTheDocument();
  });

  it('показує код, залишок і строк дії', () => {
    render(
      <MyCertificates
        certificates={[cert({ balance: 700 })]}
        now={now}
      />
    );

    expect(screen.getByText('GFT-2026-0001')).toBeInTheDocument();
    expect(screen.getByText(`Залишок: ${formatHryvnia(700)}`)).toBeInTheDocument();
    expect(screen.getByText(`Діє до ${formatDate('2027-01-15T10:00:00.000Z')}`)).toBeInTheDocument();
    expect(screen.getByText('Частково використаний')).toBeInTheDocument();
  });

  it('прострочений сертифікат позначений, навіть якщо баланс ще є', () => {
    render(
      <MyCertificates
        certificates={[cert({ expiresAt: '2026-05-01T00:00:00.000Z', balance: 400 })]}
        now={now}
      />
    );

    expect(screen.getByText('Прострочений')).toBeInTheDocument();
  });
});

describe('certificate rules', () => {
  it('строк сильніший за залишок, скасування — за обидва', () => {
    const expired = cert({ expiresAt: '2026-05-01T00:00:00.000Z', balance: 400 });
    expect(certificateStatus(expired, now)).toBe('expired');
    expect(isRedeemable(expired, now)).toBe(false);

    const cancelled = cert({ cancelledAt: '2026-05-20T00:00:00.000Z' });
    expect(certificateStatus(cancelled, now)).toBe('cancelled');
    expect(isRedeemable(cancelled, now)).toBe(false);
  });

  it('часткове погашення зберігає решту балансу', () => {
    expect(certificateStatus(cert({ balance: 0 }), now)).toBe('used');
    expect(certificateStatus(cert({ balance: 700 }), now)).toBe('partially_used');
    expect(certificateStatus(cert(), now)).toBe('active');
  });

  it('ділить суму між сертифікатом і рештою (GFT-003)', () => {
    expect(splitPayment(cert({ balance: 700 }), 500, now)).toEqual({
      fromCertificate: 500,
      remainingDue: 0,
    });
    expect(splitPayment(cert({ balance: 700 }), 900, now)).toEqual({
      fromCertificate: 700,
      remainingDue: 200,
    });
  });

  it('безкоштовний візит не списує сертифікат (GFT-006)', () => {
    expect(canPayWithCertificate(0)).toBe(false);
    expect(splitPayment(cert(), 0, now)).toEqual({ fromCertificate: 0, remainingDue: 0 });
  });

  it('строк дії — 12 місяців з продажу (GFT-005)', () => {
    expect(expiryFrom('2026-01-15T00:00:00.000Z')).toBe('2027-01-15T00:00:00.000Z');
    expect(expiryFrom('2026-08-31T00:00:00.000Z')).toBe('2027-08-31T00:00:00.000Z');
  });

  it('номінал перевіряється проти набору адмінки (GFT-ADM-03)', () => {
    expect(isNominalValid(1000)).toBe(true);
    expect(isNominalValid(777)).toBe(false);
    expect(isNominalValid(0)).toBe(false);
  });

  it('гроші форматуються однаково незалежно від локалі', () => {
    expect(formatHryvnia(2000)).toBe('2\u00A0000 ₴');
    expect(formatHryvnia(500)).toBe('500 ₴');
  });
});
