// Специфікація PUB-006 / PUB-ADM-03: агрегат рейтингу показується лише від
// порогу опублікованих відгуків і лише коли увімкнено публічний перемикач.
import { PUBLIC_AGGREGATE_MIN_DEFAULT, publicAggregate } from './review-revaluation.policy';
import {
  InMemoryReviewRevaluationRepository,
  ReviewRevaluationService,
} from './review-revaluation.service';

const NOW = new Date('2026-11-19T12:00:00Z');
const GOOD_TEXT = 'Чудовий майстер, стрижка саме та, що просив, повернусь знову';

describe('publicAggregate (PUB-006)', () => {
  it('hides the aggregate while published reviews are below the default threshold', () => {
    expect(publicAggregate([5, 5, 4, 5])).toEqual({
      visible: false,
      average: null,
      count: 4,
      reason: `Need at least ${PUBLIC_AGGREGATE_MIN_DEFAULT} published reviews`,
    });
  });

  it('shows the average once the threshold is reached', () => {
    expect(publicAggregate([5, 5, 4, 5, 4])).toEqual({
      visible: true,
      average: 4.6,
      count: 5,
      reason: 'Aggregate meets the publication threshold',
    });
  });

  it('honours a configured threshold', () => {
    const result = publicAggregate([5, 4, 5], { threshold: 3 });
    expect(result.visible).toBe(true);
    expect(result.average).toBe(4.7);
  });

  it('hides the aggregate when the public switch is off', () => {
    expect(publicAggregate([5, 5, 5, 5, 5], { enabled: false })).toMatchObject({
      visible: false,
      average: null,
      count: 5,
    });
  });
});

describe('ReviewRevaluationService.aggregate (PUB-006)', () => {
  it('counts only publicly eligible reviews toward the aggregate', async () => {
    const repository = new InMemoryReviewRevaluationRepository();
    const service = new ReviewRevaluationService(repository);
    const base = { text: GOOD_TEXT, at: NOW };

    await repository.save({
      ...makeState('a', 5, base),
      showcase: 'approved',
      consentGiven: true,
    });
    await repository.save({
      ...makeState('b', 5, base),
      showcase: 'approved',
      consentGiven: true,
    });
    await repository.save({ ...makeState('c', 5, base), showcase: 'pending', consentGiven: true });
    await repository.save({ ...makeState('d', 5, base), showcase: 'rejected', consentGiven: true });
    await repository.save({
      ...makeState('e', 5, base),
      showcase: 'approved',
      consentGiven: false,
    });

    expect(await service.aggregate({ threshold: 2 })).toMatchObject({
      visible: true,
      average: 5,
      count: 2,
    });
    expect((await service.aggregate()).visible).toBe(false);
  });
});

function makeState(reviewId: string, rating: number, base: { text: string; at: Date }) {
  return {
    reviewId,
    originalRating: rating,
    currentRating: rating,
    text: base.text,
    history: [{ at: base.at, rating, source: 'initial' as const }],
    prompts: [],
    showcase: 'pending' as const,
  };
}
