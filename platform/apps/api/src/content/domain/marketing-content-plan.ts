/** Social marketing content selection, caption checks and scheduling (T-5034). */

import type {
  CaptionDraft,
  ContentPlan,
  MarketingChannel,
  MarketingPost,
  PortfolioPhotoMeta,
  RejectedPhoto,
} from './marketing-content-plan.types';
import { validateCaption } from './caption-validation';

export type {
  CaptionDraft,
  ContentPlan,
  MarketingChannel,
  MarketingPost,
  PhotoRejectionReason,
  PortfolioPhotoMeta,
  RejectedPhoto,
} from './marketing-content-plan.types';

export const MIN_MARKETING_RATING = 4.5;
export const MIN_MARKETING_EDGE_PX = 1_080;

function shortEdge(photo: PortfolioPhotoMeta): number {
  return Math.min(photo.width, photo.height);
}

/**
 * Picks eligible completed-visit photos: explicit consent, a high rating,
 * marketing-grade resolution and one post per service (best rated, then newest).
 */
export function selectMarketingPhotos(
  photos: readonly PortfolioPhotoMeta[],
  limit: number
): { selected: PortfolioPhotoMeta[]; rejected: RejectedPhoto[] } {
  const rejected: RejectedPhoto[] = [];
  const eligible: PortfolioPhotoMeta[] = [];
  for (const photo of photos) {
    if (!photo.consentGranted) {
      rejected.push({ photoId: photo.id, reason: 'no_consent' });
      continue;
    }
    if (photo.ratingAvg < MIN_MARKETING_RATING) {
      rejected.push({ photoId: photo.id, reason: 'low_rating' });
      continue;
    }
    if (shortEdge(photo) < MIN_MARKETING_EDGE_PX) {
      rejected.push({ photoId: photo.id, reason: 'low_resolution' });
      continue;
    }
    eligible.push(photo);
  }

  eligible.sort(
    (left, right) =>
      right.ratingAvg - left.ratingAvg || right.takenAt.getTime() - left.takenAt.getTime()
  );

  const selected: PortfolioPhotoMeta[] = [];
  const usedServices = new Set<string>();
  for (const photo of eligible) {
    if (selected.length >= Math.max(0, limit)) break;
    if (usedServices.has(photo.serviceName)) {
      rejected.push({ photoId: photo.id, reason: 'duplicate_service' });
      continue;
    }
    usedServices.add(photo.serviceName);
    selected.push(photo);
  }
  return { selected, rejected };
}

export { validateCaption };

/**
 * Builds a multi-post plan from selected photos and generated captions.
 * Posts are staggered by `cadenceDays` and always require manager approval.
 */
export function buildContentPlan(input: {
  readonly photos: readonly PortfolioPhotoMeta[];
  readonly captions: readonly CaptionDraft[];
  readonly channel: MarketingChannel;
  readonly startAt: Date;
  readonly maxPosts?: number;
  readonly cadenceDays?: number;
}): ContentPlan {
  const { selected, rejected } = selectMarketingPhotos(input.photos, input.maxPosts ?? 5);
  const captions = new Map(input.captions.map((caption) => [caption.photoId, caption]));
  const cadenceDays = Math.max(1, input.cadenceDays ?? 2);
  const posts: MarketingPost[] = [];
  const finalRejected: RejectedPhoto[] = [...rejected];

  for (const [index, photo] of selected.entries()) {
    const caption = captions.get(photo.id);
    if (!caption || validateCaption(caption, input.channel).length > 0) {
      finalRejected.push({ photoId: photo.id, reason: 'missing_caption' });
      continue;
    }
    posts.push({
      photoId: photo.id,
      channel: input.channel,
      caption: `${caption.hook.trim()}\n\n${caption.body.trim()}`,
      hashtags: caption.hashtags,
      callToAction: caption.callToAction.trim(),
      scheduledAt: new Date(input.startAt.getTime() + index * cadenceDays * 86_400_000),
      requiresApproval: true,
    });
  }

  return { posts, rejected: finalRejected, approvalRequired: true };
}
