/**
 * أداة مساعدة لدمج أسماء الفئات CSS
 * Utility for combining CSS class names
 */

export const cn = (...classes: (string | undefined | null | false)[]): string => {
  return classes
    .filter(Boolean)
    .join(' ')
    .trim();
};