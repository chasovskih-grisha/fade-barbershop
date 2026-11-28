// T-4712b: пін візиту в діалогах кабінету. «Зараз» — факти візиту; «Новий час»
// з'являється лише коли введений початок уміщується в той самий день.
import * as mockReact from 'react';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { RescheduleForm } from './RescheduleForm';
import { ReferenceEditForm } from './ReferenceEditForm';
import { VisitPin } from './VisitPin';
import { bookedWhenLabel, dayWord } from './visit-pin';
import { makeVisit } from './test-fixtures';

jest.mock(
  '@fade/ui',
  () => {
    const el = mockReact.createElement;
    const Box = ({ children }: { children?: ReactNode }) => el('div', null, children);
    const Field = ({ id, label, children }: { id: string; label: string; children?: ReactNode }) =>
      el('div', null, el('label', { htmlFor: id }, label), children);
    const AlertBanner = ({ title }: { title: string }) => el('div', { role: 'alert' }, title);
    const Checkbox = () => el('input', { type: 'checkbox' });
    return { Button: Box, Field, AlertBanner, Checkbox };
  },
  { virtual: true }
);

jest.mock('../../booking/steps/UploadReferencePanel', () => ({
  UploadReferencePanel: () => <div data-testid="upload-panel" />,
}));

const now = new Date('2026-12-04T09:00:00Z');

describe('visit pin facts', () => {
  it('names today and tomorrow in the barbershop zone', () => {
    expect(dayWord('2026-12-04', now)).toBe('сьогодні');
    expect(dayWord('2026-12-05', now)).toBe('завтра');
    expect(dayWord('2026-12-18', now)).toBe('пт 18.12');
  });

  it('reads the booked time from the visit', () => {
    const visit = makeVisit({ date: '2026-12-04', startTime: '14:00', endTime: '14:30' });
    expect(bookedWhenLabel(visit, now)).toBe('сьогодні 14:00–14:30');
  });
});

describe('VisitPin', () => {
  it('shows location, service, barber and the current time', () => {
    render(<VisitPin visit={makeVisit({ locationName: 'Поділ' })} now={now} />);
    expect(screen.getByRole('region', { name: 'Цей візит' })).toBeInTheDocument();
    expect(screen.getByText('Поділ · Стрижка · Олександр')).toBeInTheDocument();
    expect(screen.getByText('Зараз · сьогодні 14:00–15:00')).toBeInTheDocument();
    expect(screen.queryByText(/Новий час/)).not.toBeInTheDocument();
  });

  it('names the deposit only while the visit waits on it', () => {
    const waiting = makeVisit({
      deposit: { amount: 180, freeCancelUntil: null, holdStatus: 'active' },
    });
    const { rerender } = render(<VisitPin visit={waiting} now={now} />);
    expect(screen.getByText('Депозит переноситься')).toBeInTheDocument();

    rerender(<VisitPin visit={makeVisit()} now={now} />);
    expect(screen.queryByText('Депозит переноситься')).not.toBeInTheDocument();
  });
});

describe('RescheduleForm', () => {
  const renderForm = () =>
    render(
      <RescheduleForm
        visit={makeVisit()}
        busy={false}
        error={null}
        onClose={jest.fn()}
        onConfirm={jest.fn()}
      />
    );

  it('shows the pin above the fields before any edit', () => {
    renderForm();
    expect(screen.getByText(/Зараз · .*14:00–15:00/)).toBeInTheDocument();
    expect(screen.queryByText(/Новий час/)).not.toBeInTheDocument();
  });

  it('adds the new time for a valid start and removes it for a broken one', () => {
    renderForm();
    const start = screen.getByLabelText('Початок');

    fireEvent.change(start, { target: { value: '16:00' } });
    expect(screen.getByText(/Новий час · .*16:00–17:00/)).toBeInTheDocument();

    fireEvent.change(start, { target: { value: '23:30' } });
    expect(screen.queryByText(/Новий час/)).not.toBeInTheDocument();
  });
});

describe('ReferenceEditForm', () => {
  it('shows the pin without a new time', () => {
    render(
      <ReferenceEditForm
        visit={makeVisit()}
        busy={false}
        error={null}
        onClose={jest.fn()}
        onConfirm={jest.fn()}
      />
    );
    expect(screen.getByText(/Зараз · .*14:00–15:00/)).toBeInTheDocument();
    expect(screen.queryByText(/Новий час/)).not.toBeInTheDocument();
  });
});
