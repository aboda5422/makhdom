import { categories, categorySections } from "@/data/store-data";
import type { Category, Product } from "@/types/product";

export function localCategories(): Category[] {
  return categories.map((c, i) => ({
    id: c.id,
    name: c.name,
    name_en: c.nameEn,
    image: c.image,
    slug: c.id,
    section: c.section,
    is_active: true,
    sort_order: i + 1,
  }));
}

export function localProducts(categoryId?: string): Product[] {
  const rows = categories.map((c, i) => ({
    id: c.id,
    name: c.name,
    name_en: c.nameEn,
    price: 0,
    original_price: null,
    image: c.image,
    category_id: c.id,
    unit: "خدمة",
    description: c.name,
    is_active: true,
    is_featured: c.section === "popular",
    sort_order: i + 1,
    stock_quantity: 0,
    cost_price: null,
    barcode: null,
    extra_label: null,
  })) satisfies Product[];
  if (!categoryId) return rows;
  return rows.filter((p) => p.category_id === categoryId);
}

export { categorySections as localCategorySections };
