import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { MyReviewsBody } from '../MyReviewsBody';
import type { MyReview } from '@/lib/api/reviews';

const REVIEW: MyReview = {
  id: 'r1',
  appointmentId: 'a1',
  rating: 4,
  text: 'Гарна стрижка',
  photosCount: 0,
  submittedAt: '2026-11-01T10:00:00.000Z',
  appointmentServiceName: 'Стрижка',
  editable: false,
};

describe('MyReviewsBody (T-151)', () => {
  it('renders each review with the visit service and the rating', () => {
    render(<MyReviewsBody state="ready" reviews={[REVIEW]} />);

    expect(screen.getByText('Гарна стрижка')).toBeInTheDocument();
    expect(screen.getByText('Стрижка')).toBeInTheDocument();
    expect(screen.getByText('Оцінка 4 з 5')).toBeInTheDocument();
  });

  it('renders nothing while loading or when the client has no reviews', () => {
    const { container: loading } = render(<MyReviewsBody state="loading" reviews={[]} />);
    const { container: empty } = render(<MyReviewsBody state="ready" reviews={[]} />);

    expect(loading).toBeEmptyDOMElement();
    expect(empty).toBeEmptyDOMElement();
  });

  it('shows an alert when the reviews cannot be loaded', () => {
    render(<MyReviewsBody state="error" reviews={[]} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Не вдалося завантажити відгуки');
  });
});
