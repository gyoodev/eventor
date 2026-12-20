import type { Business, Category } from '../types';

export function findCategory(value: unknown, categories: Category[]): Category | undefined {
  if (typeof value !== 'string') return undefined;
  const needle = value.trim().toLowerCase();
  if (!needle) return undefined;
  return categories.find((category) =>
    [category.id, category.slug, category.name, category.nameBg, category.nameEn]
      .some((candidate) => typeof candidate === 'string' && candidate.toLowerCase() === needle));
}

function categoryAliases(value: unknown, categories: Category[]): Set<string> {
  const aliases = new Set<string>();
  const add = (candidate: unknown) => {
    if (typeof candidate !== 'string') return;
    const normalized = candidate.trim().toLowerCase();
    if (!normalized) return;
    aliases.add(normalized);
    // Some older business profiles stored the slug ("photography") or a legacy
    // ID ("photography") while events store the taxonomy ID ("cat-photography").
    if (normalized.startsWith('cat-') || normalized.startsWith('cat_')) aliases.add(normalized.slice(4));
  };
  add(value);
  const category = findCategory(value, categories);
  if (category) {
    add(category.id);
    add(category.slug);
    add(category.name);
    add(category.nameBg);
    add(category.nameEn);
  }
  return aliases;
}

export function matchesBusinessCategory(
  services: string[] | null | undefined,
  business: Pick<Business, 'categoryId' | 'categoryName'>,
  categories: Category[],
): boolean {
  const own = categoryAliases(business.categoryId, categories);
  for (const alias of categoryAliases(business.categoryName, categories)) own.add(alias);
  const selected = Array.isArray(services)
    ? services.filter((service): service is string => typeof service === 'string' && service.trim().length > 0)
    : [];
  // Events without selected services are open to every business category.
  if (!selected.length) return true;
  return selected.some((service) => {
    for (const alias of categoryAliases(service, categories)) {
      if (own.has(alias)) return true;
    }
    return false;
  });
}
