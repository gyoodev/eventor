import { BulgarianProvince, BulgarianCity } from './bulgariaLocations';

// Cache for lazy-loaded data
let cachedProvinces: BulgarianProvince[] | null = null;
let cachedCities: BulgarianCity[] | null = null;

/**
 * Lazily load Bulgarian provinces data.
 * Uses dynamic import to avoid loading the 58KB data on initial page load.
 */
export async function getBulgarianProvinces(): Promise<BulgarianProvince[]> {
  if (cachedProvinces) {
    return cachedProvinces;
  }

  // Dynamic import to avoid bundle size impact on initial load
  const module = await import('./bulgariaLocations');
  cachedProvinces = module.BULGARIAN_PROVINCES;
  return cachedProvinces;
}

/**
 * Lazily load Bulgarian cities data.
 */
export async function getBulgarianCities(): Promise<BulgarianCity[]> {
  if (cachedCities) {
    return cachedCities;
  }

  const module = await import('./bulgariaLocations');
  cachedCities = module.BULGARIAN_CITIES;
  return cachedCities;
}

/**
 * Get cities filtered by province ID.
 */
export async function getCitiesByProvince(provinceId: string): Promise<BulgarianCity[]> {
  const cities = await getBulgarianCities();
  return cities.filter((c) => c.provinceId.toLowerCase() === provinceId.toLowerCase());
}

/**
 * Search cities by query.
 */
export async function searchBulgarianCities(
  query: string,
  lang: string = 'bg',
  limit = 20
): Promise<BulgarianCity[]> {
  const cities = await getBulgarianCities();
  if (!query || query.trim() === '') return cities.slice(0, limit);

  const q = query.trim().toLowerCase();
  return cities.filter(
    (c) =>
      c.nameBg.toLowerCase().includes(q) || c.nameEn.toLowerCase().includes(q)
  ).slice(0, limit);
}

/**
 * Get display name for city in either BG or EN.
 */
export async function getCityDisplayName(
  cityIdOrName: string | undefined,
  lang: string = 'bg'
): Promise<string> {
  if (!cityIdOrName) return '';

  const trimmed = cityIdOrName.trim();
  const cities = await getBulgarianCities();
  const city = cities.find(
    (c) => c.id === trimmed || c.nameBg === trimmed || c.nameEn === trimmed
  );

  if (!city) return '';

  return lang === 'bg' ? city.nameBg : city.nameEn;
}

/**
 * Get province display name.
 */
export async function getProvinceDisplayName(
  provinceId: string | undefined,
  lang: string = 'bg'
): Promise<string> {
  if (!provinceId) return '';

  const provinces = await getBulgarianProvinces();
  const province = provinces.find(
    (p) => p.id.toLowerCase() === provinceId.toLowerCase()
  );

  if (!province) return '';

  return lang === 'bg' ? province.nameBg : province.nameEn;
}