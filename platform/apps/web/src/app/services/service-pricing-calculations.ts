export interface ServiceItem {
  id: string;
  name: string;
  price: number;
  duration: number;
}

export const BEARD_ADDON = /beard|бород/i;
export const RITUAL_ADDON = /spa|shampoo|миття/i;

/** Add-on rows must be catalog services. A missing name is not a made-up price. */
export function catalogAddon(services: ServiceItem[], pattern: RegExp): ServiceItem | undefined {
  return services.find((service) => pattern.test(service.name));
}

export interface BundleInput {
  services: ServiceItem[];
  selectedIds: string[];
  includeBeardCare: boolean;
  includeShampoo: boolean;
}

export interface BundleTotals {
  selectedServices: ServiceItem[];
  baseTotal: number;
  hasBundle: boolean;
  discount: number;
  finalTotal: number;
  totalDuration: number;
}

/** Computes bundle pricing: 12% off when two or more items are selected. */
export function calculateBundleTotals({
  services,
  selectedIds,
  includeBeardCare,
  includeShampoo,
}: BundleInput): BundleTotals {
  const chosen = services.filter((service) => selectedIds.includes(service.id));
  const extras = [
    includeBeardCare ? catalogAddon(services, BEARD_ADDON) : undefined,
    includeShampoo ? catalogAddon(services, RITUAL_ADDON) : undefined,
  ].filter(
    (service): service is ServiceItem =>
      service !== undefined && !chosen.some((item) => item.id === service.id)
  );
  const selectedServices = [...chosen, ...extras];
  const baseTotal = selectedServices.reduce((sum, service) => sum + service.price, 0);
  const hasBundle = selectedServices.length >= 2;
  const discount = hasBundle ? Math.round(baseTotal * 0.12) : 0;
  const totalDuration = selectedServices.reduce((sum, service) => sum + service.duration, 0);

  return {
    selectedServices,
    baseTotal,
    hasBundle,
    discount,
    finalTotal: baseTotal - discount,
    totalDuration,
  };
}
