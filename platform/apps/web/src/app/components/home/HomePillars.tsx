import { Card } from '@fade/ui';

const PILLARS = [
  { num: '01', title: 'Приватність', desc: 'Лише два крісла в студії. Жодних черг, натовпу й зайвого шуму.' },
  { num: '02', title: 'Точність', desc: 'Форма під вашу структуру волосся, риси та звичний ритм життя.' },
  { num: '03', title: 'Ритуал', desc: 'Гарячий рушник, увага до деталей і спокійний темп сервісу.' },
  { num: '04', title: 'Поруч із домом', desc: 'Рівень центру міста у вашому районі — без зайвої дороги.' },
];

export function HomePillars() {
  return (
    <section className="flex flex-col gap-8 py-4">
      <div className="max-w-2xl space-y-3">
        <p className="text-caption font-semibold uppercase tracking-[0.2em] text-fg-muted">Чому Fade</p>
        <h2 className="font-display text-h3 font-semibold tracking-[-0.02em] text-fg sm:text-h2">
          Преміальний сервіс, який відчувається спокоєм.
        </h2>
        <p className="text-bodyLg leading-8 text-fg-secondary">
          Ми прибрали зайве й залишили головне: точну роботу майстра, приватну атмосферу та повагу до вашого часу.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {PILLARS.map((p) => (
          <Card key={p.num} className="flex flex-col gap-5 border-line/70 bg-surface-raised/90 p-6">
            <span className="text-caption font-semibold uppercase tracking-[0.18em] text-fg-muted">{p.num}</span>
            <div className="space-y-2">
              <h3 className="text-h4 font-display font-semibold text-fg">{p.title}</h3>
              <p className="text-body leading-7 text-fg-secondary">{p.desc}</p>
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
