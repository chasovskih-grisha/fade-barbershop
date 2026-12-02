import { act, fireEvent, render, screen } from '@testing-library/react';
import { BarbersClient } from '../BarbersClient';
import type { StudioRoster } from '@/lib/api/studio-directory';

// Filters live in the URL so a filtered view can be shared and survives
// back/forward; every filter change is announced through a polite status region.

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: jest.fn(), push: mockPush, refresh: jest.fn() }),
}));

const barber = (id: string, name: string, specialties: string[]) => ({
  id,
  userId: `user-${id}`,
  slug: id,
  name,
  role: 'Барбер',
  active: true,
  photoUrl: null,
  specialties,
});

const studios: StudioRoster[] = [
  { code: 'KYI-01', name: 'Fade Kyiv', city: 'Київ', barbers: [barber('alex', 'Олександр', ['Fade'])] },
  { code: 'LVI-01', name: 'Fade Lviv', city: 'Львів', barbers: [barber('ivan', 'Іван', ['Борода'])] },
];

/** The last URL the component pushed into history. */
const lastUrl = () => {
  const calls = mockPush.mock.calls;
  return calls.length ? (calls[calls.length - 1]?.[0] as string) : undefined;
};

const paramsOf = (url: string | undefined): URLSearchParams =>
  new URL(url ?? '/barbers', 'http://localhost').searchParams;

describe('BarbersClient — filters in the address', () => {
  beforeEach(() => {
    mockPush.mockClear();
    window.history.replaceState(null, '', '/barbers');
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const settle = () => act(() => {
    jest.advanceTimersByTime(200);
  });

  it('writes the chosen category to the URL', () => {
    render(<BarbersClient studios={studios} />);

    fireEvent.click(screen.getByRole('button', { name: 'Борода' }));
    settle();

    expect(paramsOf(lastUrl()).get('filter')).toBe('Борода');
  });

  it('writes the search term to the URL', () => {
    render(<BarbersClient studios={studios} />);

    fireEvent.change(screen.getByRole('searchbox', { name: 'Знайти майстра' }), {
      target: { value: 'Іван' },
    });
    settle();

    expect(paramsOf(lastUrl()).get('q')).toBe('Іван');
  });

  it('writes the chosen studio to the URL', () => {
    render(<BarbersClient studios={studios} />);

    fireEvent.click(screen.getByRole('button', { name: 'Fade Lviv' }));
    settle();

    expect(paramsOf(lastUrl()).get('studio')).toBe('LVI-01');
  });

  it('adopts filters passed in the address on first paint without adding an entry', () => {
    window.history.replaceState(null, '', '/barbers?filter=Борода&studio=LVI-01');
    render(
      <BarbersClient
        studios={studios}
        initialFilter="Борода"
        initialStudio="LVI-01"
      />
    );
    settle();

    expect(screen.getByRole('link', { name: 'Іван' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Олександр' })).toBeNull();
    // The first frame already matches the address, so history is untouched.
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('restores the previous filter when the browser goes back', () => {
    render(<BarbersClient studios={studios} />);

    act(() => {
      window.history.pushState(null, '', '/barbers?filter=Борода');
      window.dispatchEvent(new Event('popstate'));
    });

    expect(screen.getByRole('link', { name: 'Іван' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Олександр' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Борода' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });

  it('announces what each filter change leaves on screen', () => {
    render(<BarbersClient studios={studios} />);

    expect(screen.getByRole('status')).toHaveTextContent('Показано майстрів: 2');

    fireEvent.click(screen.getByRole('button', { name: 'Борода' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Фільтри: категорія «Борода». Показано майстрів: 1'
    );

    fireEvent.change(screen.getByRole('searchbox', { name: 'Знайти майстра' }), {
      target: { value: 'zzz' },
    });
    expect(screen.getByRole('status')).toHaveTextContent('майстрів не знайдено');
  });
});
