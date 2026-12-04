/** API address often already ends with the city. Don't print the city twice. */
export function formatStudioAddress(address: string, city: string | undefined): string {
  const place = city?.trim();
  if (!place) return address;
  if (address.toLocaleLowerCase('uk').includes(place.toLocaleLowerCase('uk'))) return address;
  return `${address}, ${place}`;
}
