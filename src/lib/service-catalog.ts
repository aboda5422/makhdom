import type { Category } from "@/types/product";
import type { CategorySection } from "@/data/store-data";
import { categories as staticCategories } from "@/data/store-data";
import { localProducts } from "@/lib/local-catalog";

/** Popular storefront tiles → detailed section for level-3 picks */
export const POPULAR_TO_DETAIL_SECTION: Record<string, string> = {
  "electrical-works": "electrical",
  "plumbing-piping": "plumbing",
  "ac-install": "ac",
  "painting-decor": "finishing",
  "home-appliances": "appliances",
  "carpentry-doors": "specialty",
  "roof-insulation": "building",
};

export type CatalogCategory = {
  id: string;
  name: string;
  nameEn: string;
  section: string;
};

export type PartnerServiceSelection = {
  sectionId: string;
  sectionLabel: string;
  categoryId: string;
  categoryLabel: string;
  detailId?: string;
  detailLabel?: string;
  customDetail?: string;
};

export function normalizeCatalogCategories(rows: Category[] | undefined): CatalogCategory[] {
  const map = new Map<string, CatalogCategory>();
  const source =
    rows?.length ?
      rows.filter((c) => c.is_active !== false).map((c) => ({
        id: c.id,
        name: c.name,
        nameEn: c.name_en || c.name,
        section: c.section || "specialty",
      }))
    : staticCategories.map((c) => ({
        id: c.id,
        name: c.name,
        nameEn: c.nameEn,
        section: c.section,
      }));

  for (const c of source) {
    if (!map.has(c.id)) map.set(c.id, c);
  }
  return Array.from(map.values());
}

export function categoriesInSection(catalog: CatalogCategory[], sectionId: string): CatalogCategory[] {
  return catalog.filter((c) => c.section === sectionId);
}

export type DetailOption = { id: string; label: string; labelEn: string };

export function getDetailOptions(
  catalog: CatalogCategory[],
  sectionId: string,
  categoryId: string,
): DetailOption[] {
  if (sectionId === "popular") {
    const linked = POPULAR_TO_DETAIL_SECTION[categoryId];
    if (!linked) return [];
    return catalog
      .filter((c) => c.section === linked)
      .map((c) => ({ id: c.id, label: c.name, labelEn: c.nameEn }));
  }

  const products = localProducts(categoryId);
  const meaningful = products.filter((p) => p.id !== categoryId && p.name !== catalog.find((c) => c.id === categoryId)?.name);
  if (meaningful.length > 0) {
    return meaningful.map((p) => ({
      id: p.id,
      label: p.name,
      labelEn: p.name_en || p.name,
    }));
  }
  return [];
}

export function sectionLabel(sections: CategorySection[], sectionId: string, lang: "ar" | "en"): string {
  const s = sections.find((x) => x.id === sectionId);
  if (!s) return sectionId;
  return lang === "ar" ? s.title : s.titleEn;
}

export function selectionDisplayLabel(sel: PartnerServiceSelection, lang: "ar" | "en"): string {
  const parts = [sel.sectionLabel, sel.categoryLabel];
  if (sel.detailLabel) parts.push(sel.detailLabel);
  else if (sel.customDetail?.trim()) parts.push(sel.customDetail.trim());
  return parts.join(" › ");
}

export function selectionsToServiceIds(selections: PartnerServiceSelection[]): string[] {
  return selections.map((s) => s.detailId || s.categoryId);
}
