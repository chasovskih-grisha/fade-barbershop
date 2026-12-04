import { fireEvent, render, screen } from '@testing-library/react';
import { IconButton } from './IconButton';

describe('IconButton', () => {
  it('називає кнопку і малює гліф набору', () => {
    const { container } = render(<IconButton name="menu" label="Відкрити меню" />);
    const button = screen.getByRole('button', { name: 'Відкрити меню' });
    expect(button.getAttribute('type')).toBe('button');
    expect(button.className).toContain('bg-transparent');
    expect(button.className).toContain('w-11');
    expect(container.querySelector('svg')).toBeTruthy();
  });

  it('бере варіант і розмір з того самого рецепта, що Button', () => {
    render(<IconButton name="close" label="Закрити" variant="secondary" size="sm" />);
    const button = screen.getByRole('button', { name: 'Закрити' });
    expect(button.className).toContain('bg-interactive');
    expect(button.className).toContain('h-8');
  });

  it('не викликає onClick, коли вимкнений', () => {
    const onClick = jest.fn();
    render(<IconButton name="close" label="Закрити" disabled onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).not.toHaveBeenCalled();
  });
});
