'use client';

import { useState } from 'react';
import { Select } from '@fade/ui';

const MASTERS = [
  { value: 'any', label: 'Будь-який майстер' },
  { value: 'oleg', label: 'Олег' },
  { value: 'ivan', label: 'Іван' },
];

/** Живий Select: listbox, клавіатура, клік поза списком закриває. */
export function DropdownDemo() {
  const [master, setMaster] = useState('any');
  return (
    <Select
      label="Дропдаун · Select"
      options={MASTERS}
      value={master}
      onChange={setMaster}
      help="Клавіатура: ↑ ↓ Home End, Enter"
    />
  );
}
