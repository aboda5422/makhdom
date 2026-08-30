import { categories, categorySections, type Category, type CategorySection } from "@/data/store-data";

export type ServiceSuggestion = {
  category: Category;
  section: CategorySection;
};

const KEYWORDS: Record<string, string[]> = {
  "plumbing-piping": ["سباك", "سباكة", "تمديد", "ماسورة", "مواسير", "حنفية", "صنبور", "مغسلة", "بانيو", "دورة مياه", "حمام", "تسريب", "تسرب", "موية", "مياه", "leak", "pipe", "plumb", "tap", "faucet"],
  "leak-detection": ["كشف تسرب", "كشف تسريب", "رطوبة", "جدار رطب", "بلاط يرشح"],
  "sewage": ["تسليك", "مجاري", "انسداد", "صرف", "ريحة", "بالوعة", "clog", "sewage", "drain"],
  "tank-cleaning": ["خزان", "تنظيف خزان", "خزانات"],
  "electrical-works": ["كهرباء", "كهربائي", "كهربا", "فيش", "مفتاح كهرب", "شورت", "قصر", "شرارة", "electric", "outlet", "power"],
  "lighting": ["إنارة", "انارة", "لمبة", "إضاءة", "اضاءة", "سبوت", "ثريا", "light", "lamp"],
  "wiring": ["تمديدات كهرب", "أسلاك", "اسلاك", "تأسيس كهرب"],
  "generators": ["مولد", "generator"],
  "cameras": ["كاميرا", "كاميرات", "انتركم", "اتصال داخلي", "camera", "cctv"],
  "ac-install": ["مكيف", "تكييف", "تبريد", "ما يبرد", "فلتر مكيف", "ac", "air condition", "hvac"],
  "ac-split": ["سبليت", "سبلت", "split"],
  "ac-central": ["مركزي", "دولاب", "central"],
  "ac-install-new": ["تركيب مكيف", "مكيف جديد"],
  "painting-decor": ["دهان", "بويه", "بوية", "طلاء", "ديكور", "paint", "decor"],
  "interior-paint": ["دهان داخلي", "غرفة", "صالة"],
  "exterior-paint": ["دهان خارجي", "واجهة"],
  "gypsum": ["جبس", "جبسم بورد", "جبس بورد", "gypsum"],
  "flooring": ["بلاط", "بورسلان", "سيراميك", "tile"],
  "home-appliances": ["جهاز", "أجهزة", "appliance"],
  "washing-machine": ["غسالة", "washer"],
  "refrigerator": ["ثلاجة", "فريزر", "fridge", "refrigerator"],
  "oven-stove": ["فرن", "موقد", "غاز", "oven", "stove"],
  "carpentry-doors": ["نجار", "باب", "خشب", "دولاب", "carpentry", "door"],
  "roof-insulation": ["عزل", "سطح", "سطح يرشح", "insulation", "roof"],
  "restoration": ["ترميم", "تشقق", "جدار", "إصلاح مبنى"],
  "demolition": ["هدم", "كسر", "بناء"],
  "excavation": ["حفر", "أساس", "أساسات"],
  "paving": ["إنترلوك", "انترلوك", "تبليط خارجي"],
  "cleaning": ["تنظيف", "نظافة", "غسيل منزل", "clean"],
  "pest-control": ["حشرات", "صراصير", "نمل", "بق", "مبيد", "pest"],
  "moving": ["نقل عفش", "تركيب أثاث", "فك أثاث", "moving"],
  "landscaping": ["حديقة", "عشب", "تنسيق حدائق"],
  "pool": ["مسبح", "مسابح", "pool"],
  "elevator": ["مصعد", "مصاعد", "elevator"],
};

function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function getServicePath(category: Category): ServiceSuggestion | null {
  const section = categorySections.find((s) => s.id === category.section);
  if (!section) return null;
  return { category, section };
}

export function suggestServicesLocal(query: string, limit = 3): ServiceSuggestion[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  const tokens = q.split(" ").filter((w) => w.length >= 3);

  const scores = new Map<string, number>();

  for (const cat of categories) {
    let score = 0;
    const nameAr = normalize(cat.name);
    const nameEn = normalize(cat.nameEn);
    if (q.includes(nameAr) || nameAr.includes(q)) score += 8;
    if (nameEn && (q.includes(nameEn) || nameEn.includes(q))) score += 6;

    const section = categorySections.find((s) => s.id === cat.section);
    if (section) {
      const st = normalize(section.title);
      if (q.includes(st)) score += 2;
    }

    for (const kw of KEYWORDS[cat.id] || []) {
      const n = normalize(kw);
      if (!n) continue;
      if (q.includes(n) || q.includes(n.replace(/^ال/, ""))) {
        score += n.length >= 4 ? 5 : 3;
        continue;
      }
      if (tokens.some((t) => n.includes(t) || t.includes(n.replace(/^ال/, "")))) {
        score += 2;
      }
    }

    if (cat.section === "popular" && score > 0) score += 1.5;
    if (score > 0) scores.set(cat.id, score);
  }

  return [...scores.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([id]) => {
      const category = categories.find((c) => c.id === id);
      if (!category) return null;
      return getServicePath(category);
    })
    .filter((x): x is ServiceSuggestion => Boolean(x));
}

export function catalogForAi() {
  return categories.map((c) => {
    const section = categorySections.find((s) => s.id === c.section);
    return {
      id: c.id,
      name: c.name,
      nameEn: c.nameEn,
      sectionId: c.section,
      sectionTitle: section?.title ?? "",
    };
  });
}

export async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function suggestionsFromIds(ids: string[]): ServiceSuggestion[] {
  const seen = new Set<string>();
  const out: ServiceSuggestion[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const category = categories.find((c) => c.id === id);
    if (!category) continue;
    const path = getServicePath(category);
    if (!path) continue;
    seen.add(id);
    out.push(path);
  }
  return out;
}
