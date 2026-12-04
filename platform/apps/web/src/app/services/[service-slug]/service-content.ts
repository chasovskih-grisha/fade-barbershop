import type { Service } from '@/lib/api/catalog'

export interface ServiceFaq {
  question: string
  answer: string
}

export interface ServiceReview {
  author: string
  datePublished: string
  reviewRating: { ratingValue: string; bestRating: string }
  reviewBody: string
}

/** Compute aggregate rating from a list of reviews. */
function computeAggregateRating(reviews: ServiceReview[]) {
  if (reviews.length === 0) return { average: 0, count: 0 }
  const total = reviews.reduce((sum, rev) => sum + parseFloat(rev.reviewRating.ratingValue), 0)
  return { average: Math.round((total / reviews.length) * 10) / 10, count: reviews.length }
}

/** FAQ copy for the service detail page. */
export function buildServiceFaqs(service: Service): ServiceFaq[] {
  return [
    {
      question: `Скільки триває процедура ${service.name}?`,
      answer: `${service.name} у барбершопі FADE триває приблизно ${service.duration} хвилин.`,
    },
    {
      question: 'Чи потрібен попередній запис?',
      answer:
        'Так, ми рекомендуємо записуватися заздалегідь онлайн через сайт або мобільний додаток FADE.',
    },
  ]
}

/** Build service reviews with aggregate rating computation. */
export function buildServiceReviews(service: Service) {
  const reviews: ServiceReview[] = [
    {
      author: 'Максим К.',
      datePublished: '2026-10-15',
      reviewRating: { ratingValue: '5', bestRating: '5' },
      reviewBody: `Невірна якість послуги ${service.name}. Професійний підхід та бездоганний результат.`,
    },
    {
      author: 'Андрій Т.',
      datePublished: '2026-10-20',
      reviewRating: { ratingValue: '5', bestRating: '5' },
      reviewBody: 'Найкращий барбершоп у місті. Атмосфера та сервіс на найвищому рівні.',
    },
  ]

  return {
    reviews,
    aggregateRating: computeAggregateRating(reviews),
  }
}