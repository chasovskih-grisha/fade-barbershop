// T-4576 · Amplitude event taxonomy as shared types.
//
// The document `docs/amplitude-event-taxonomy.md` is the human source of truth;
// this module is the machine-checkable half of it, imported by web, mobile and
// the api so a typo in an event name cannot reach production. Naming rules:
// snake_case, domain prefix on both event and property names, at most 15
// properties per event, breaking changes ship as `_v2` next to the old name.

export const ANALYTICS_SCHEMA_VERSION = 1 as const;

/** Domain prefixes an event name may start with. */
export const EVENT_PREFIXES = [
  'page',
  'cta',
  'location',
  'service',
  'barber',
  'auth',
  'booking',
  'client',
  'admin',
  'loyalty',
  'referral',
  'ai',
  'gift',
  'waitlist',
  'walkin',
] as const;

export type EventPrefix = (typeof EVENT_PREFIXES)[number];

/** Prefixes required on property names, checked for the documented ones only. */
export const PROPERTY_PREFIXES = [
  'booking',
  'appointment',
  'client',
  'service',
  'barber',
  'location',
  'payment',
  'discount',
] as const;

/** Amplitude fills these; never send them by hand. */
export const RESERVED_PROPERTIES = [
  'user_id',
  'device_id',
  'session_id',
  'event_id',
  'insert_id',
  'timestamp',
  'platform',
  'os_name',
  'os_version',
  'device_model',
  'language',
  'country',
  'city',
  'ip_address',
] as const;

export type ReservedProperty = (typeof RESERVED_PROPERTIES)[number];

export type PropertyType = 'string' | 'number' | 'boolean' | 'timestamp' | 'enum';

export interface AnalyticsPropertyDef {
  readonly name: string;
  readonly type: PropertyType;
  readonly required?: boolean;
  readonly enumValues?: readonly string[];
}

export interface AnalyticsUserIdentifiers {
  readonly userId: boolean;
  readonly deviceId: boolean;
}

export type EmissionSurface = 'client' | 'server' | 'both';

export interface AnalyticsEventDef {
  readonly name: string;
  readonly prefix: EventPrefix;
  readonly category: AnalyticsCategory;
  readonly trigger: string;
  readonly properties: readonly AnalyticsPropertyDef[];
  readonly identifiers: AnalyticsUserIdentifiers;
  readonly implementationLocation: string;
  readonly dependencies: readonly string[];
  readonly acceptanceCriteria: readonly string[];
  readonly surfaces: EmissionSurface;
  /** GA4 event this replaces, for the T-4403 migration table. */
  readonly ga4?: string;
}

export type AnalyticsCategory =
  | 'acquisition'
  | 'authentication'
  | 'booking'
  | 'client-cabinet'
  | 'barber-app'
  | 'admin'
  | 'loyalty'
  | 'ai-haircut'
  | 'gift'
  | 'waitlist'
  | 'walkin';

/** Maximum properties per event (Risks: property explosion). */
export const MAX_PROPERTIES_PER_EVENT = 15;

const ANON: AnalyticsUserIdentifiers = { userId: false, deviceId: true };
const KNOWN: AnalyticsUserIdentifiers = { userId: true, deviceId: false };
const BOTH: AnalyticsUserIdentifiers = { userId: true, deviceId: true };

function prop(
  name: string,
  type: PropertyType,
  required = false,
  enumValues?: readonly string[]
): AnalyticsPropertyDef {
  return enumValues ? { name, type, required, enumValues } : { name, type, required };
}

function event(
  name: string,
  category: AnalyticsCategory,
  prefix: EventPrefix,
  trigger: string,
  properties: readonly AnalyticsPropertyDef[],
  identifiers: AnalyticsUserIdentifiers,
  surfaces: EmissionSurface,
  implementationLocation: string,
  dependencies: readonly string[] = [],
  ga4?: string
): AnalyticsEventDef {
  const def: AnalyticsEventDef = {
    name,
    prefix,
    category,
    trigger,
    properties,
    identifiers,
    surfaces,
    implementationLocation,
    dependencies,
    acceptanceCriteria: [
      `emitted exactly once per ${trigger}`,
      'carries no reserved property and no personal data beyond ids',
      `property names follow ${'`snake_case`'} with a documented prefix`,
    ],
  };
  return ga4 ? { ...def, ga4 } : def;
}

export const ANALYTICS_EVENTS: readonly AnalyticsEventDef[] = [
  // 1. Acquisition
  event('page_view', 'acquisition', 'page', 'route render', [
    prop('page_path', 'string', true),
    prop('page_referrer', 'string'),
    prop('page_locale', 'string'),
  ], ANON, 'client', 'apps/web/src/app/layout.tsx', [], 'page_view'),
  event('cta_booking_click', 'acquisition', 'cta', 'booking CTA press', [
    prop('cta_location', 'string', true),
    prop('page_path', 'string', true),
  ], ANON, 'client', 'apps/web/src/app/page.tsx', [], 'book_now_click'),
  event('location_select', 'acquisition', 'location', 'studio card chosen', [
    prop('location_code', 'string', true),
    prop('location_city', 'string'),
  ], ANON, 'client', 'apps/web/src/app/locations/page.tsx', [], 'select_location'),
  event('service_view', 'acquisition', 'service', 'service page render', [
    prop('service_id', 'string', true),
    prop('service_category', 'string'),
  ], ANON, 'client', 'apps/web/src/app/services', [], 'view_item'),
  event('barber_view', 'acquisition', 'barber', 'barber page render', [
    prop('barber_id', 'string', true),
    prop('location_code', 'string'),
  ], ANON, 'client', 'apps/web/src/app/barbers', [], 'view_item'),

  // 2. Authentication
  event('auth_phone_submitted', 'authentication', 'auth', 'phone form submit', [
    prop('auth_method', 'enum', true, ['phone']),
    prop('auth_platform', 'enum', true, ['web', 'mobile']),
  ], ANON, 'client', 'apps/web/src/app/auth', [], 'login_start'),
  event('auth_otp_submitted', 'authentication', 'auth', 'otp code submit', [
    prop('auth_attempt', 'number', true),
  ], ANON, 'client', 'apps/web/src/app/auth', ['auth_phone_submitted']),
  event('auth_otp_verified', 'authentication', 'auth', 'otp verify success', [
    prop('auth_platform', 'enum', true, ['web', 'mobile']),
  ], BOTH, 'both', 'apps/api/src/auth/application/verify-otp.use-case.ts', ['auth_otp_submitted']),
  event('auth_otp_failed', 'authentication', 'auth', 'otp verify failure', [
    prop('auth_failure_reason', 'enum', true, ['expired', 'mismatch', 'attempts']),
  ], BOTH, 'both', 'apps/api/src/auth/application/verify-otp.use-case.ts', ['auth_otp_submitted']),
  event('auth_otp_resent', 'authentication', 'auth', 'resend otp press', [
    prop('auth_resend_count', 'number', true),
  ], ANON, 'client', 'apps/web/src/app/auth', ['auth_phone_submitted']),

  // 3. Booking funnel
  event('booking_started', 'booking', 'booking', 'booking flow first step', [
    prop('booking_entry', 'enum', true, ['home', 'location', 'barber', 'service']),
  ], ANON, 'client', 'apps/web/src/app/booking', [], 'begin_checkout'),
  event('booking_location_selected', 'booking', 'booking', 'studio step completed', [
    prop('location_code', 'string', true),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/LocationStep.tsx', ['booking_started']),
  event('booking_service_selected', 'booking', 'booking', 'service step completed', [
    prop('service_id', 'string', true),
    prop('booking_duration_min', 'number'),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/ServiceStep.tsx', ['booking_started']),
  event('booking_party_mode_selected', 'booking', 'booking', 'party mode toggled', [
    prop('booking_party_size', 'number', true),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/PartyStep.tsx', ['booking_started']),
  event('booking_barber_selected', 'booking', 'booking', 'barber step completed', [
    prop('barber_id', 'string'),
    prop('booking_barber_preference', 'enum', true, ['specific', 'any']),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/BarberStep.tsx', ['booking_started']),
  event('booking_slot_selected', 'booking', 'booking', 'slot chosen', [
    prop('booking_slot_start', 'timestamp', true),
    prop('barber_id', 'string'),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/SlotStep.tsx', ['booking_started']),
  event('booking_reference_selected', 'booking', 'booking', 'reference photo chosen', [
    prop('booking_has_reference', 'boolean', true),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/ReferenceStep.tsx', ['booking_started']),
  event('booking_comment_added', 'booking', 'booking', 'comment saved', [
    prop('booking_comment_length', 'number', true),
  ], ANON, 'client', 'apps/web/src/app/booking/steps/CommentStep.tsx', ['booking_started']),
  event('booking_promo_applied', 'booking', 'booking', 'promo code accepted', [
    prop('discount_code', 'string', true),
    prop('booking_total_after', 'number', true),
  ], KNOWN, 'both', 'apps/api/src/booking/application/apply-promo.use-case.ts', ['booking_started']),
  event('booking_confirmed', 'booking', 'booking', 'appointment created', [
    prop('appointment_id', 'string', true),
    prop('location_code', 'string', true),
    prop('service_id', 'string', true),
    prop('booking_total', 'number', true),
    prop('booking_deposit', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/booking/application/book-appointment.use-case.ts', ['booking_started'], 'purchase'),
  event('booking_payment_initiated', 'booking', 'booking', 'acquiring redirect started', [
    prop('payment_provider', 'enum', true, ['stripe', 'monobank']),
    prop('booking_total', 'number', true),
  ], KNOWN, 'both', 'apps/api/src/payment/application/initiate-payment.use-case.ts', ['booking_confirmed']),
  event('booking_payment_succeeded', 'booking', 'booking', 'acquiring webhook success', [
    prop('payment_provider', 'enum', true, ['stripe', 'monobank']),
    prop('payment_amount', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/payment/application/confirm-payment.use-case.ts', ['booking_payment_initiated']),
  event('booking_payment_failed', 'booking', 'booking', 'acquiring webhook failure', [
    prop('payment_provider', 'enum', true, ['stripe', 'monobank']),
    prop('payment_failure_reason', 'string'),
  ], KNOWN, 'server', 'apps/api/src/payment/application/confirm-payment.use-case.ts', ['booking_payment_initiated']),

  // 4. Client cabinet
  event('client_profile_viewed', 'client-cabinet', 'client', 'profile screen render', [], KNOWN, 'both', 'apps/web/src/app/cabinet/profile'),
  event('client_profile_updated', 'client-cabinet', 'client', 'profile saved', [
    prop('client_updated_fields', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/client/application/update-profile.use-case.ts'),
  event('client_appointments_viewed', 'client-cabinet', 'client', 'appointments list render', [
    prop('client_appointments_count', 'number', true),
  ], KNOWN, 'both', 'apps/web/src/app/cabinet'),
  event('client_appointment_detail_viewed', 'client-cabinet', 'client', 'appointment detail render', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/cabinet'),
  event('client_deposit_paid', 'client-cabinet', 'client', 'deposit paid on visit', [
    prop('payment_amount', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/payment/application/confirm-payment.use-case.ts'),
  event('client_balance_paid', 'client-cabinet', 'client', 'remaining balance paid', [
    prop('payment_amount', 'number', true),
  ], KNOWN, 'both', 'apps/api/src/payment/application/confirm-payment.use-case.ts'),
  event('client_appointment_rescheduled', 'client-cabinet', 'client', 'reschedule accepted', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/api/src/scheduling/application/reschedule-appointment.use-case.ts'),
  event('client_appointment_cancelled', 'client-cabinet', 'client', 'cancel accepted', [
    prop('appointment_id', 'string', true),
    prop('client_cancel_reason', 'string'),
  ], KNOWN, 'both', 'apps/api/src/scheduling/application/cancel-appointment.use-case.ts'),
  event('client_review_submitted', 'client-cabinet', 'client', 'review sent', [
    prop('barber_id', 'string', true),
    prop('client_review_rating', 'number', true),
  ], KNOWN, 'both', 'apps/api/src/review/application/submit-review.use-case.ts'),

  // 5. Barber app
  event('barber_calendar_viewed', 'barber-app', 'barber', 'calendar screen render', [
    prop('barber_calendar_day', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/CalendarScreen.tsx'),
  event('barber_walkin_created', 'barber-app', 'barber', 'walk-in added', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/walkin/application/create-walkin.use-case.ts'),
  event('barber_walkin_started', 'barber-app', 'barber', 'walk-in started', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/WalkinScreen.tsx'),
  event('barber_walkin_completed', 'barber-app', 'barber', 'walk-in completed', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/WalkinScreen.tsx'),
  event('barber_walkin_paid', 'barber-app', 'barber', 'walk-in paid on site', [
    prop('payment_amount', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/payment/application/confirm-payment.use-case.ts'),
  event('barber_appointment_confirmed', 'barber-app', 'barber', 'barber confirms booking', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/AppointmentScreen.tsx'),
  event('barber_appointment_started', 'barber-app', 'barber', 'visit started', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/AppointmentScreen.tsx'),
  event('barber_appointment_completed', 'barber-app', 'barber', 'visit completed', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/AppointmentScreen.tsx'),
  event('barber_appointment_no_show', 'barber-app', 'barber', 'no-show marked', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/scheduling/application/mark-no-show.use-case.ts'),
  event('barber_client_card_viewed', 'barber-app', 'barber', 'client card opened', [
    prop('client_id', 'string', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/ClientCardScreen.tsx'),
  event('barber_note_added', 'barber-app', 'barber', 'note saved on client', [
    prop('client_id', 'string', true),
    prop('client_note_length', 'number', true),
  ], KNOWN, 'both', 'apps/mobile/src/screens/ClientCardScreen.tsx'),

  // 6. Admin
  event('admin_dashboard_viewed', 'admin', 'admin', 'dashboard render', [], KNOWN, 'both', 'apps/web/src/app/admin'),
  event('admin_analytics_viewed', 'admin', 'admin', 'analytics tab render', [
    prop('admin_range', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/admin/analytics'),
  event('admin_location_created', 'admin', 'admin', 'studio created', [
    prop('location_code', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/location/application/create-location.use-case.ts'),
  event('admin_service_created', 'admin', 'admin', 'service created', [
    prop('service_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/catalog/application/create-service.use-case.ts'),
  event('admin_barber_created', 'admin', 'admin', 'barber created', [
    prop('barber_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/barber/application/create-barber.use-case.ts'),

  // 7. Loyalty and referral
  event('loyalty_progress_viewed', 'loyalty', 'loyalty', 'loyalty screen render', [
    prop('loyalty_visits_count', 'number', true),
  ], KNOWN, 'both', 'apps/web/src/app/cabinet/loyalty'),
  event('loyalty_free_visit_granted', 'loyalty', 'loyalty', 'free visit granted', [
    prop('client_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/loyalty/application/grant-free-visit.use-case.ts'),
  event('loyalty_free_visit_used', 'loyalty', 'loyalty', 'free visit applied', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/loyalty/application/apply-free-visit.use-case.ts'),
  event('referral_code_shared', 'loyalty', 'referral', 'referral link shared', [
    prop('referral_channel', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/cabinet/referral'),
  event('referral_signup', 'loyalty', 'referral', 'invitee registered', [
    prop('referral_code', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/referral/application/register-referral.use-case.ts'),
  event('referral_reward_earned', 'loyalty', 'referral', 'reward granted', [
    prop('referral_code', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/referral/application/grant-reward.use-case.ts'),

  // 8. AI haircut
  event('ai_haircut_upload', 'ai-haircut', 'ai', 'photo uploaded', [
    prop('ai_upload_bytes', 'number', true),
  ], KNOWN, 'both', 'apps/web/src/app/ai'),
  event('ai_haircut_consent', 'ai-haircut', 'ai', 'consent accepted', [
    prop('ai_consent_version', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/ai'),
  event('ai_generation_requested', 'ai-haircut', 'ai', 'generation queued', [
    prop('ai_variant_count', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/ai/application/request-generation.use-case.ts'),
  event('ai_generation_completed', 'ai-haircut', 'ai', 'generation finished', [
    prop('ai_generation_ms', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/ai/application/complete-generation.use-case.ts'),
  event('ai_variant_selected', 'ai-haircut', 'ai', 'variant chosen', [
    prop('ai_variant_id', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/ai'),
  event('ai_variant_attached', 'ai-haircut', 'ai', 'variant attached to booking', [
    prop('appointment_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/booking/application/book-appointment.use-case.ts'),

  // 9. Gift certificates
  event('gift_certificate_purchased', 'gift', 'gift', 'certificate paid', [
    prop('gift_amount', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/gift/application/purchase-certificate.use-case.ts'),
  event('gift_certificate_redeemed', 'gift', 'gift', 'certificate redeemed', [
    prop('gift_amount', 'number', true),
  ], KNOWN, 'server', 'apps/api/src/gift/application/redeem-certificate.use-case.ts'),
  event('gift_certificate_balance_viewed', 'gift', 'gift', 'balance screen render', [], KNOWN, 'both', 'apps/web/src/app/gift'),

  // 10. Waitlist
  event('waitlist_joined', 'waitlist', 'waitlist', 'client joins waitlist', [
    prop('location_code', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/waitlist'),
  event('waitlist_offer_received', 'waitlist', 'waitlist', 'offer pushed', [
    prop('waitlist_offer_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/waitlist/application/offer-slot.use-case.ts'),
  event('waitlist_offer_accepted', 'waitlist', 'waitlist', 'offer accepted', [
    prop('waitlist_offer_id', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/waitlist'),
  event('waitlist_offer_declined', 'waitlist', 'waitlist', 'offer declined', [
    prop('waitlist_offer_id', 'string', true),
  ], KNOWN, 'both', 'apps/web/src/app/waitlist'),
  event('waitlist_offer_expired', 'waitlist', 'waitlist', 'offer expired', [
    prop('waitlist_offer_id', 'string', true),
  ], KNOWN, 'server', 'apps/api/src/waitlist/application/expire-offers.job.ts'),

  // 11. Walk-in (public surface)
  event('walkin_created', 'walkin', 'walkin', 'walk-in queued', [
    prop('appointment_id', 'string', true),
  ], ANON, 'both', 'apps/web/src/app/walkin'),
  event('walkin_started', 'walkin', 'walkin', 'walk-in service started', [
    prop('appointment_id', 'string', true),
  ], ANON, 'both', 'apps/web/src/app/walkin'),
  event('walkin_completed', 'walkin', 'walkin', 'walk-in service finished', [
    prop('appointment_id', 'string', true),
  ], ANON, 'both', 'apps/web/src/app/walkin'),
  event('walkin_paid_on_site', 'walkin', 'walkin', 'walk-in paid at the desk', [
    prop('payment_amount', 'number', true),
  ], ANON, 'server', 'apps/api/src/payment/application/confirm-payment.use-case.ts'),
];

export const ANALYTICS_EVENTS_BY_NAME: Readonly<Record<string, AnalyticsEventDef>> =
  Object.freeze(
    Object.fromEntries(ANALYTICS_EVENTS.map((def) => [def.name, def]))
  );

/** GA4 → Amplitude migration table (T-4403). */
export const GA4_TO_AMPLITUDE: Readonly<Record<string, string>> = Object.freeze(
  Object.fromEntries(
    ANALYTICS_EVENTS.filter((def) => def.ga4).map((def) => [def.ga4 as string, def.name])
  )
);

const SNAKE_CASE = /^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$/;

export function isSnakeCase(name: string): boolean {
  return SNAKE_CASE.test(name);
}

/** Problems with one event name; empty when it is acceptable. */
export function eventNameProblems(name: string): string[] {
  const problems: string[] = [];
  if (!isSnakeCase(name)) {
    problems.push(`${name}: not snake_case`);
  }
  const prefix = name.split('_')[0] ?? '';
  if (!(EVENT_PREFIXES as readonly string[]).includes(prefix)) {
    problems.push(`${name}: unknown domain prefix "${prefix}"`);
  }
  if (/_v\d+$/.test(name)) {
    const base = name.replace(/_v\d+$/, '');
    if (!ANALYTICS_EVENTS_BY_NAME[base]) {
      problems.push(`${name}: versioned copy without a live base event "${base}"`);
    }
  }
  return problems;
}

/** Problems with one event definition; empty when it is acceptable. */
export function eventDefinitionProblems(def: AnalyticsEventDef): string[] {
  const problems = eventNameProblems(def.name);
  if (def.prefix !== def.name.split('_')[0]) {
    problems.push(`${def.name}: declared prefix "${def.prefix}" differs from the name`);
  }
  if (def.properties.length > MAX_PROPERTIES_PER_EVENT) {
    problems.push(
      `${def.name}: ${def.properties.length} properties exceed ${MAX_PROPERTIES_PER_EVENT}`
    );
  }
  for (const property of def.properties) {
    if (!isSnakeCase(property.name)) {
      problems.push(`${def.name}.${property.name}: not snake_case`);
    }
    if ((RESERVED_PROPERTIES as readonly string[]).includes(property.name)) {
      problems.push(`${def.name}.${property.name}: reserved by Amplitude`);
    }
    if (property.type === 'enum' && !property.enumValues?.length) {
      problems.push(`${def.name}.${property.name}: enum without values`);
    }
  }
  return problems;
}

/** Every problem in the taxonomy; used by the CI schema gate. */
export function taxonomyProblems(
  events: readonly AnalyticsEventDef[] = ANALYTICS_EVENTS
): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const def of events) {
    if (seen.has(def.name)) {
      problems.push(`${def.name}: duplicate event name`);
    }
    seen.add(def.name);
    problems.push(...eventDefinitionProblems(def));
  }
  return problems;
}

/** Throws when the taxonomy drifted from the rules. */
export function assertTaxonomy(events: readonly AnalyticsEventDef[] = ANALYTICS_EVENTS): void {
  const problems = taxonomyProblems(events);
  if (problems.length) {
    throw new Error(`amplitude taxonomy: ${problems.join('; ')}`);
  }
}

export interface AnalyticsEnvelope {
  readonly name: string;
  readonly user_id?: string;
  readonly device_id?: string;
  readonly _schema_version: typeof ANALYTICS_SCHEMA_VERSION;
  readonly [property: string]: unknown;
}

/** Drops undefined values and stamps the schema version. */
export function envelope(
  name: string,
  identifiers: { userId?: string; deviceId?: string },
  properties: Record<string, unknown> = {}
): AnalyticsEnvelope {
  const out: Record<string, unknown> = { name, _schema_version: ANALYTICS_SCHEMA_VERSION };
  if (identifiers.userId) out.user_id = identifiers.userId;
  if (!identifiers.userId && identifiers.deviceId) out.device_id = identifiers.deviceId;
  for (const [key, value] of Object.entries(properties)) {
    if (value !== undefined) out[key] = value;
  }
  return out as AnalyticsEnvelope;
}
