'use client';

import { useState } from 'react';
import { Button, Dialog } from '@fade/ui';

/** Модальне вікно з реальної Dialog: фокус, Escape, клік по фону. */
export function DialogDemo() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        Відкрити модальне
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Скасувати запис"
        description="Депозит не повернеться — вікно скасування 4 години."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Залишити
            </Button>
            <Button variant="destructive" onClick={() => setOpen(false)}>
              Скасувати запис
            </Button>
          </>
        }
      >
        <p className="text-body text-fg-secondary">Fade + борода · Олег · сьогодні, 15:00</p>
      </Dialog>
    </>
  );
}
