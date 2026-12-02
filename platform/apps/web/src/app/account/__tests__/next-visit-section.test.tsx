import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { NextVisitSection } from '../NextVisitSection';

// T-4716: картка найближчого візиту стоїть над профілем, а повільний або
// невдалий запит візитів не забирає сторінку з собою.

describe('NextVisitSection', () => {
  it('shows one quiet loading row while the visit list is in flight', () => {
    render(<NextVisitSection summary={{ state: 'loading', nextVisit: null, pastCount: 0 }} />);

    expect(screen.getByTestId('next-visit-loading')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Завантаження');
  });

  it('renders nothing when the visits request fails, so the profile still shows', () => {
    const { container } = render(
      <NextVisitSection summary={{ state: 'error', nextVisit: null, pastCount: 0 }} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('shows the empty line and the booking link when no visit is upcoming', () => {
    render(<NextVisitSection summary={{ state: 'ready', nextVisit: null, pastCount: 4 }} />);

    expect(screen.getByTestId('next-visit-container')).toBeInTheDocument();
    expect(screen.getByText('Немає найближчого візиту')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Записатися' })).toHaveAttribute('href', '/booking');
  });
});
