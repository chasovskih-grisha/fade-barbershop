import {
  ANALYTICS_EVENTS,
  ANALYTICS_EVENTS_BY_NAME,
  ANALYTICS_SCHEMA_VERSION,
  EVENT_PREFIXES,
  GA4_TO_AMPLITUDE,
  MAX_PROPERTIES_PER_EVENT,
  RESERVED_PROPERTIES,
  assertTaxonomy,
  envelope,
  eventDefinitionProblems,
  eventNameProblems,
  isSnakeCase,
  taxonomyProblems,
  type AnalyticsEventDef,
} from '../events';

describe('amplitude event taxonomy', () => {
  it('ships a taxonomy with no rule violations', () => {
    expect(taxonomyProblems()).toEqual([]);
    expect(() => assertTaxonomy()).not.toThrow();
  });

  it('indexes every event by name exactly once', () => {
    expect(Object.keys(ANALYTICS_EVENTS_BY_NAME)).toHaveLength(ANALYTICS_EVENTS.length);
    for (const def of ANALYTICS_EVENTS) {
      expect(ANALYTICS_EVENTS_BY_NAME[def.name]).toBe(def);
    }
  });

  it('uses snake_case names with a known domain prefix', () => {
    for (const def of ANALYTICS_EVENTS) {
      expect(isSnakeCase(def.name)).toBe(true);
      expect(EVENT_PREFIXES).toContain(def.name.split('_')[0]);
    }
  });

  it('keeps every event under the property ceiling', () => {
    for (const def of ANALYTICS_EVENTS) {
      expect(def.properties.length).toBeLessThanOrEqual(MAX_PROPERTIES_PER_EVENT);
    }
  });

  it('never sends properties Amplitude reserves', () => {
    for (const def of ANALYTICS_EVENTS) {
      for (const property of def.properties) {
        expect(RESERVED_PROPERTIES).not.toContain(property.name);
      }
    }
  });

  it('maps every documented GA4 event onto an existing amplitude event', () => {
    expect(Object.keys(GA4_TO_AMPLITUDE).length).toBeGreaterThan(0);
    for (const amplitudeName of Object.values(GA4_TO_AMPLITUDE)) {
      expect(ANALYTICS_EVENTS_BY_NAME[amplitudeName]).toBeDefined();
    }
  });

  it('rejects a name outside the naming convention', () => {
    expect(eventNameProblems('BookingStarted').length).toBeGreaterThan(0);
    expect(eventNameProblems('unknown_prefix_click').length).toBeGreaterThan(0);
    expect(eventNameProblems('booking_started')).toEqual([]);
  });

  it('rejects a versioned name without a live base event', () => {
    expect(eventNameProblems('booking_ghost_v2').length).toBeGreaterThan(0);
    expect(eventNameProblems('booking_confirmed_v2')).toEqual([]);
  });

  it('rejects duplicate names and reserved properties', () => {
    const duplicate: AnalyticsEventDef = ANALYTICS_EVENTS[0]! as AnalyticsEventDef;
    expect(taxonomyProblems([duplicate, duplicate])).toContain(
      `${duplicate.name}: duplicate event name`
    );

    const withReserved: AnalyticsEventDef = {
      ...duplicate,
      name: 'booking_reserved_probe',
      properties: [{ name: 'device_id', type: 'string' }],
    };
    expect(eventDefinitionProblems(withReserved)).toContain(
      'booking_reserved_probe.device_id: reserved by Amplitude'
    );
  });

  it('rejects an enum without values and a property explosion', () => {
    const base = ANALYTICS_EVENTS[0]! as AnalyticsEventDef;
    expect(
      eventDefinitionProblems({ ...base, properties: [{ name: 'booking_mode', type: 'enum' }] })
    ).toContain('page_view.booking_mode: enum without values');

    const many = Array.from({ length: MAX_PROPERTIES_PER_EVENT + 1 }, (_, i) => ({
      name: `booking_prop_${i}`,
      type: 'string' as const,
    }));
    expect(eventDefinitionProblems({ ...base, properties: many })).toContain(
      `page_view: ${MAX_PROPERTIES_PER_EVENT + 1} properties exceed ${MAX_PROPERTIES_PER_EVENT}`
    );
  });

  it('stamps the schema version and prefers user_id over device_id', () => {
    const known = envelope('booking_confirmed', { userId: 'u1', deviceId: 'd1' }, {
      appointment_id: 'a1',
      booking_total: undefined,
    });
    expect(known._schema_version).toBe(ANALYTICS_SCHEMA_VERSION);
    expect(known.user_id).toBe('u1');
    expect(known.device_id).toBeUndefined();
    expect(known).not.toHaveProperty('booking_total');

    const anonymous = envelope('page_view', { deviceId: 'd1' });
    expect(anonymous.device_id).toBe('d1');
    expect(anonymous.user_id).toBeUndefined();
  });
});
