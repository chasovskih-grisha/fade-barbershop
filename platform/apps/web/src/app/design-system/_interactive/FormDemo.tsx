'use client';

import { useState } from 'react';
import { Button, Checkbox, OtpInput, PhoneInput, Select, TextField, Toggle } from '@fade/ui';

const SERVICES = [
  { value: 'cut', label: 'Стрижка' },
  { value: 'fade', label: 'Fade + борода' },
  { value: 'beard', label: 'Борода' },
];

type Errors = { name?: string; phone?: string; code?: string; consent?: string };

function fieldError(message?: string) {
  return message ? { error: message } : {};
}

/** Жива форма: помилки з’являються на submit, не на кожному символі. */
export function FormDemo() {
  const [name, setName] = useState('Олександр');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState('cut');
  const [comment, setComment] = useState('');
  const [code, setCode] = useState('');
  const [remind, setRemind] = useState(false);
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [note, setNote] = useState('Валідація on submit; помилка — текстом під полем.');

  function submit() {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = 'Вкажіть ім’я — щонайменше 2 літери.';
    if (!phone.startsWith('+380')) next.phone = 'Введіть номер у форматі +380.';
    if (code.length > 0 && code.length < 6) next.code = 'Введіть 6 цифр з SMS.';
    if (!consent) next.consent = 'Потрібна згода на обробку персональних даних.';
    setErrors(next);
    setNote(Object.keys(next).length === 0 ? 'Форма валідна. Запис можна продовжити.' : 'Є помилки під полями.');
  }

  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
    >
      <TextField label="Ім’я" required value={name} {...fieldError(errors.name)} onChange={(event) => setName(event.target.value)} />
      <PhoneInput label="Телефон" required value={phone} {...fieldError(errors.phone)} onValueChange={setPhone} />
      <Select label="Послуга" options={SERVICES} value={service} onChange={setService} help="Можна змінити на наступному кроці" />
      <TextField label="Коментар" value={comment} placeholder="Побажання до форми" help="Необов’язково" onChange={(event) => setComment(event.target.value)} />
      <OtpInput label="Код підтвердження" value={code} {...fieldError(errors.code)} onChange={setCode} />
      <Toggle label="Нагадати за 2 години" checked={remind} onChange={(event) => setRemind(event.target.checked)} />
      <div className="md:col-span-2">
        <Checkbox label="Даю згоду на обробку персональних даних" checked={consent} {...fieldError(errors.consent)} onChange={(event) => setConsent(event.target.checked)} />
      </div>
      <div className="flex flex-wrap items-center gap-3 md:col-span-2">
        <Button type="submit">Перевірити форму</Button>
        <p className="text-caption text-fg-muted">{note}</p>
      </div>
    </form>
  );
}
