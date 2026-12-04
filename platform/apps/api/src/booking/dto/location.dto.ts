// Публічний DTO локації флоу запису. Структура має збігатися з тим, що
// реально повертає locations API (toLocationDto): chairs — масив крісел,
// тому поле тут не декларується як число.
export interface LocationDto {
  id: string;
  code: string;
  name: string;
  address: string;
  active: boolean;
  addressParts?: { city?: string | null } | null;
}
