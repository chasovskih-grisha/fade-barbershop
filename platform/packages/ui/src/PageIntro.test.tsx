import { render, screen } from '@testing-library/react';
import { PageIntro } from './PageIntro';

describe('PageIntro', () => {
  it('рендерить один h1, надзаголовок і лід', () => {
    render(<PageIntro eyebrow="Послуги" title="Прайс" lede="Фіксовані ціни" />);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Прайс');
    expect(screen.getByText('Послуги')).toBeTruthy();
    expect(screen.getByText('Фіксовані ціни')).toBeTruthy();
  });

  it('без надзаголовка й ліда лишає тільки заголовок', () => {
    render(<PageIntro title="Блог" />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Блог');
    expect(screen.queryByText('Послуги')).toBeNull();
  });

  it('вкладає додатковий вміст у шапку', () => {
    render(
      <PageIntro title="Барбери">
        <input aria-label="Пошук" />
      </PageIntro>
    );
    expect(screen.getByLabelText('Пошук')).toBeTruthy();
  });
});
