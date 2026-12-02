import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { AccountNotificationsCard } from './AccountNotificationsCard';
import { AccountPreferencesCard } from './AccountPreferencesCard';
import { NOTIFICATION_DEFAULTS } from './notification-preferences';

// T-4727b: кожна картка профілю показує власний результат збереження, і збій
// однієї секції не переписує підпис іншої.

describe('profile section save results', () => {
  const preferencesCard = (saveStatus: 'idle' | 'success' | 'error') => (
    <AccountPreferencesCard
      preferences="Без бороди"
      savedPreferences={['Без бороди']}
      saving={false}
      saveStatus={saveStatus}
      onChange={jest.fn()}
      onSave={jest.fn()}
    />
  );

  const notificationsCard = (saveStatus: 'idle' | 'success' | 'error') => (
    <AccountNotificationsCard
      preferences={NOTIFICATION_DEFAULTS}
      saving={false}
      loaded
      canSave
      saveStatus={saveStatus}
      onChange={jest.fn()}
      onSave={jest.fn()}
    />
  );

  it('names the preferences section on success and on failure', () => {
    const { unmount } = render(preferencesCard('success'));
    expect(screen.getByText('Вподобання збережено')).toBeInTheDocument();
    unmount();

    render(preferencesCard('error'));
    expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося зберегти вподобання');
  });

  it('names the notifications section on success and on failure', () => {
    const { unmount } = render(notificationsCard('success'));
    expect(screen.getByText('Сповіщення збережено')).toBeInTheDocument();
    unmount();

    render(notificationsCard('error'));
    expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося зберегти сповіщення');
  });

  it('does not repeat the name result inside another section', () => {
    render(preferencesCard('error'));
    expect(screen.queryByText('Ім’я збережено')).toBeNull();
    expect(screen.queryByText('Сповіщення збережено')).toBeNull();
  });
});
