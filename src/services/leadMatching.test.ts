import { describe, expect, it } from 'vitest';
import { CATEGORIES } from './mockData';
import { matchesBusinessCategory } from './leadMatching';

describe('business lead category matching', () => {
  it('matches event taxonomy IDs to photography businesses regardless of stored label', () => {
    expect(matchesBusinessCategory(['cat-photography', 'cat-venues'], {
      categoryId: 'cat-photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(true);
    expect(matchesBusinessCategory(['cat-photography'], {
      categoryId: 'cat-photography',
      categoryName: 'Photography',
    }, CATEGORIES)).toBe(true);
  });

  it('supports legacy slug or translated category labels', () => {
    expect(matchesBusinessCategory(['cat-photography'], {
      categoryId: 'photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(true);
    expect(matchesBusinessCategory(['Photography'], {
      categoryId: 'cat-photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(true);
    expect(matchesBusinessCategory(['cat-catering'], {
      categoryId: 'cat-photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(false);
  });

  it('treats events without selected services as open to every business', () => {
    expect(matchesBusinessCategory([], {
      categoryId: 'cat-photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(true);
    expect(matchesBusinessCategory(undefined, {
      categoryId: 'cat-photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(true);
    expect(matchesBusinessCategory(['', 42 as unknown as string], {
      categoryId: 'cat-photography',
      categoryName: 'Фотография',
    }, CATEGORIES)).toBe(true);
  });
});
