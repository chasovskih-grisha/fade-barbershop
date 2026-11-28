import { emailButton, emailTable, emailText } from './email-blocks';
import { emailLayout } from './email-layout';
import { emailLogo } from './email-logo';

// Снапшоти фіксують верстку примітива (T-4611b): дрейф padding/кольору видно в дифі.
describe('Email primitives markup (T-4611b)', () => {
  it('emailLayout snapshot', () => {
    expect(
      emailLayout({
        preheader: 'Ваш запис підтверджено',
        title: 'Запис підтверджено',
        body: '<p>Чекаємо вас.</p>',
        footer: 'FADE',
      })
    ).toMatchSnapshot();
  });

  it('emailLogo snapshot', () => {
    expect(emailLogo('milk')).toMatchSnapshot();
  });

  it('emailTable snapshot', () => {
    expect(
      emailTable([
        { label: 'Послуга', value: 'Fade & Beard' },
        { label: 'Час', value: '14:00' },
      ])
    ).toMatchSnapshot();
  });

  it('emailButton snapshot', () => {
    expect(emailButton('Мої записи', 'https://fade.com.ua/cabinet')).toMatchSnapshot();
  });

  it('emailText snapshot', () => {
    expect(emailText('Підпис', 'secondary')).toMatchSnapshot();
  });

  it('renders a letter without images so a blocked logo does not break it', () => {
    const html = emailLayout({ title: 'Запис', body: '<p>Текст</p>' });
    expect(html).not.toContain('<img');
    expect(html).not.toContain('src=');
    expect(html).toContain('<p>Текст</p>');
  });
});
