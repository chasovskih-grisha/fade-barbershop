'use client';

// Матриця цін «локація × ціна/активність» (admin-screens §3.3, T-4526a):
// режим читання на картці послуги; редагування лишається в списку.
import { Badge, Table, TBody, TD, TH, THead, TR, formatMoney } from '@fade/ui';
import type { CatalogService, ServiceLocation } from './service-types';

export function ServicePriceMatrix({
  service,
  locations,
}: {
  service: CatalogService;
  locations: ServiceLocation[];
}) {
  return (
    <Table>
      <THead>
        <TR>
          <TH>Локація</TH>
          <TH>Ціна</TH>
          <TH>Стан</TH>
        </TR>
      </THead>
      <TBody>
        {locations.map((location) => {
          const price = service.prices.find((item) => item.locationId === location.id);
          return (
            <TR key={location.id}>
              <TD>{location.name}</TD>
              <TD>{price ? formatMoney(price.amount) : '—'}</TD>
              <TD>
                {price?.active ? (
                  <Badge tone="success">Активна</Badge>
                ) : (
                  <Badge tone="neutral">Немає ціни</Badge>
                )}
              </TD>
            </TR>
          );
        })}
      </TBody>
    </Table>
  );
}
