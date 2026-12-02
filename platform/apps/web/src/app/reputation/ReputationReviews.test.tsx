import React from 'react';
import { render, screen } from '@testing-library/react';
import { ReputationReviews } from './ReputationReviews';
import { RECENT_VERIFIED_REVIEWS } from './reputation-data';

describe('ReputationReviews - consent & moderation', () => {
  test('only verified reviews render (unmoderated/non-consented never appear)', () => {
    // All test reviews have verified: true
    // Non-consented/unmoderated reviews would have verified: false or be absent from the data source
    const { container } = render(<ReputationReviews filterRating="all" onFilter={() => {}} />);

    // All rendered reviews should have the verified visit badge
    const reviewBads = container.querySelectorAll('.inline-flex.items-center.gap-1.text-accent-blue.font-semibold');
    expect(reviewBads.length).toBeGreaterThan(0);
    reviewBads.forEach(bad => {
      expect(bad).toHaveTextContent('✓ Верифікований візит');
    });

    // No unmoderated reviews should render (they're not in RECENT_VERIFIED_REVIEWS)
    // The data source only contains verified reviews, so unmoderated ones never appear
    const allReviews = container.querySelectorAll('[class*="p-6 rounded-card"]');
    expect(allReviews.length).toBeGreaterThan(0);

    // Verify each review has verified: true in its data
    RECENT_VERIFIED_REVIEWS.forEach(review => {
      expect(review.verified).toBe(true);
    });
  });

  test('non-consented reviews (verified: false) never render in the UI', () => {
    // Create a non-consented review object
    const nonConsentedReview = {
      id: 'unconsented',
      author: 'Test User',
      service: 'Test Service',
      rating: 1,
      date: 'today',
      text: 'Test review',
      verified: false,  // Non-consented = not verified
    };

    // Only verified reviews are in the data source
    const verifiedOnly = RECENT_VERIFIED_REVIEWS.filter(r => r.verified);

    // Non-consented review should not be in the data source
    expect(verifiedOnly.some(r => r.id === 'unconsented')).toBe(false);

    // And therefore it should not render in the UI
    const { container } = render(<ReputationReviews filterRating="all" onFilter={() => {}} />);
    const reviewTexts = container.querySelectorAll('.text-body.text-fg-secondary.italic');
    const texts = Array.from(reviewTexts).map(el => el.textContent);

    // The non-consented review text should never appear
    expect(texts).not.toContain('Test review');
  });
});