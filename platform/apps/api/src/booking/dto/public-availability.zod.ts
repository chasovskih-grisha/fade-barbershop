import { z } from 'zod';

/**
 * LST-001/004: the public availability projection takes only the location, the
 * service and the day, plus an optional barber. It never takes client identity.
 */
export const publicAvailabilityQueryZodSchema = z.object({
  locationId: z.string().min(1, 'locationId is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
  serviceId: z.string().min(1, 'serviceId is required'),
  barberId: z.string().min(1).optional(),
});

export type PublicAvailabilityQuery = z.infer<typeof publicAvailabilityQueryZodSchema>;
