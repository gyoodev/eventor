import type { Business, Category } from '../types';

export function findCategory(value: string | undefined, categories: Category[]): Category | undefined {
  const needle = value?.trim().toLowerCase();
  if (!needle) return undefined;
  return categories.find((category) =>
    [category.id, category.slug, category.name, category.nameBg, category.nameEn]
      .some((candidate) => candidate && candidate.toLowerCase() === needle));
}

function categoryAliases(value: string | undefined, categories: Category[]): Set<string> {
  const aliases = new Set<string>();
  const add = (candidate: string | undefined) => {
    if (!candidate) return;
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
  services: string[],
  business: Pick<Business, 'categoryId' | 'categoryName'>,
  categories: Category[],
): boolean {
  if (!services.length) return true;
  const own = categoryAliases(business.categoryId, categories);
  for (const alias of categoryAliases(business.categoryName, categories)) own.add(alias);
  return services.some((service) => {
    for (const alias of categoryAliases(service, categories)) {
      if (own.has(alias)) return true;
    }
    return false;
  });
}
