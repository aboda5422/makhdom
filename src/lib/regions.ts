import { haversineKm } from "@/lib/geo";
import type { Branch } from "@/lib/branch";
import type { PartnerServiceSelection } from "@/lib/service-catalog";

export type ServiceRegion = {
  id: string;
  slug: string;
  name: string;
  nameEn: string;
  city: string;
  lat: number;
  lng: number;
};

/** مناطق خدمة مخدوم — الشركات يمكنها العمل في أكثر من منطقة */
export const SERVICE_REGIONS: ServiceRegion[] = [
  { id: "khamis-mushait", slug: "khamis-mushait", name: "خميس مشيط", nameEn: "Khamis Mushait", city: "خميس مشيط", lat: 18.3, lng: 42.733 },
  { id: "abha", slug: "abha", name: "أبها", nameEn: "Abha", city: "أبها", lat: 18.2164, lng: 42.5053 },
  { id: "riyadh", slug: "riyadh", name: "الرياض", nameEn: "Riyadh", city: "الرياض", lat: 24.7136, lng: 46.6753 },
  { id: "jeddah", slug: "jeddah", name: "جدة", nameEn: "Jeddah", city: "جدة", lat: 21.4858, lng: 39.1925 },
  { id: "makkah", slug: "makkah", name: "مكة المكرمة", nameEn: "Makkah", city: "مكة المكرمة", lat: 21.3891, lng: 39.8579 },
  { id: "dammam", slug: "dammam", name: "الدمام", nameEn: "Dammam", city: "الدمام", lat: 26.4207, lng: 50.0888 },
  { id: "taif", slug: "taif", name: "الطائف", nameEn: "Taif", city: "الطائف", lat: 21.2703, lng: 40.4158 },
  { id: "madinah", slug: "madinah", name: "المدينة المنورة", nameEn: "Madinah", city: "المدينة المنورة", lat: 24.5247, lng: 39.5692 },
];

export function regionToBranch(r: ServiceRegion): Branch {
  return {
    id: r.id,
    name: r.name,
    nameEn: r.nameEn,
    address: r.city,
    city: r.city,
    slug: r.slug,
    lat: r.lat,
    lng: r.lng,
    phone: null,
    is_active: true,
    delivery_fee: 0,
    free_delivery_threshold: 0,
    min_order: 0,
    work_start: "07:00",
    work_end: "23:00",
  };
}

export function nearestRegion(lat: number, lng: number): ServiceRegion | null {
  let best: ServiceRegion | null = null;
  let bestKm = Infinity;
  for (const r of SERVICE_REGIONS) {
    const km = haversineKm(lat, lng, r.lat, r.lng);
    if (km < bestKm) {
      bestKm = km;
      best = r;
    }
  }
  return best;
}

export type PartnerCompany = {
  id: string;
  name: string;
  phone: string;
  email: string;
  crNumber?: string;
  regionIds: string[];
  serviceIds: string[];
  serviceSelections?: PartnerServiceSelection[];
  createdAt: string;
};

const COMPANIES_KEY = "makhdom:partner-companies";

const SEED: PartnerCompany[] = [
  {
    id: "seed-khamis",
    name: "مؤسسة مخدوم للصيانة",
    phone: "0509501019",
    email: "partners@makhdom.sa",
    crNumber: "",
    regionIds: ["khamis-mushait"],
    serviceIds: ["electrical-works", "plumbing-piping", "ac-install", "painting-decor"],
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "seed-abha",
    name: "شركة المعارض للخدمات المنزلية",
    phone: "0502001221",
    email: "abha@makhdom.sa",
    regionIds: ["khamis-mushait", "abha"],
    serviceIds: ["home-appliances", "carpentry-doors", "cleaning"],
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export function loadPartnerCompanies(): PartnerCompany[] {
  try {
    const raw = localStorage.getItem(COMPANIES_KEY);
    if (!raw) {
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(SEED));
      return SEED;
    }
    const parsed = JSON.parse(raw) as PartnerCompany[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(COMPANIES_KEY, JSON.stringify(SEED));
      return SEED;
    }
    return parsed;
  } catch {
    return SEED;
  }
}

export function savePartnerCompany(company: PartnerCompany): PartnerCompany[] {
  const list = loadPartnerCompanies().filter((c) => c.id !== company.id);
  list.unshift(company);
  localStorage.setItem(COMPANIES_KEY, JSON.stringify(list));
  return list;
}

export function companiesInRegion(regionId: string | null | undefined): PartnerCompany[] {
  const all = loadPartnerCompanies();
  if (!regionId) return all;
  return all.filter((c) => c.regionIds.includes(regionId));
}

export function getRegionById(id: string | null | undefined): ServiceRegion | undefined {
  if (!id) return undefined;
  return SERVICE_REGIONS.find((r) => r.id === id || r.slug === id);
}
