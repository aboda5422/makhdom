// بيانات خدمات مخدوم — صيانة عامة

export interface Category {
  id: string;
  name: string;
  nameEn: string;
  icon: string;
  image: string;
  color: string;
  section: string;
}

export interface CategorySection {
  id: string;
  title: string;
  titleEn: string;
  image?: string;
  sortOrder?: number;
}

export const categorySections: CategorySection[] = [
  { id: "popular", title: "الخدمات الأكثر طلباً", titleEn: "Most Requested", sortOrder: 1 },
  { id: "electrical", title: "كهرباء وإنارة", titleEn: "Electrical & Lighting", sortOrder: 2 },
  { id: "plumbing", title: "سباكة وتمديدات", titleEn: "Plumbing & Piping", sortOrder: 3 },
  { id: "ac", title: "مكيفات وتبريد", titleEn: "AC & Cooling", sortOrder: 4 },
  { id: "finishing", title: "دهانات وديكور", titleEn: "Painting & Decor", sortOrder: 5 },
  { id: "appliances", title: "أجهزة منزلية", titleEn: "Home Appliances", sortOrder: 6 },
  { id: "building", title: "بناء وترميم", titleEn: "Building & Restoration", sortOrder: 7 },
  { id: "specialty", title: "خدمات متخصصة", titleEn: "Specialty Services", sortOrder: 8 },
];

/** بلاطة خدمة مولّدة بالذكاء الاصطناعي — نمط بطاقات سنام */
const tile = (id: string) => `/category-tiles/${id}.webp`;

export const categories: Category[] = [
  // ── الأكثر طلباً ──
  { id: "electrical-works", name: "أعمال الكهرباء", nameEn: "Electrical Works", icon: "💡", image: tile("electrical-works"), color: "from-amber-600/85", section: "popular" },
  { id: "plumbing-piping", name: "السباكة والتمديدات", nameEn: "Plumbing & Piping", icon: "🚿", image: tile("plumbing-piping"), color: "from-blue-700/85", section: "popular" },
  { id: "ac-install", name: "تركيب وصيانة المكيفات", nameEn: "AC Installation & Maintenance", icon: "❄️", image: tile("ac-install"), color: "from-cyan-700/85", section: "popular" },
  { id: "painting-decor", name: "الدهانات والديكورات", nameEn: "Painting & Decorations", icon: "🎨", image: tile("painting-decor"), color: "from-violet-700/85", section: "popular" },
  { id: "home-appliances", name: "صيانة الأجهزة المنزلية", nameEn: "Home Appliance Repair", icon: "🔧", image: tile("home-appliances"), color: "from-slate-800/85", section: "popular" },
  { id: "carpentry-doors", name: "النجارة والأبواب", nameEn: "Carpentry & Doors", icon: "🚪", image: tile("carpentry-doors"), color: "from-orange-800/85", section: "popular" },
  { id: "roof-insulation", name: "عزل الأسطح والخزانات", nameEn: "Roof & Tank Insulation", icon: "🏠", image: tile("roof-insulation"), color: "from-teal-800/85", section: "popular" },

  // ── كهرباء ──
  { id: "lighting", name: "إنارة ولوحات كهربائية", nameEn: "Lighting & Panels", icon: "💡", image: tile("lighting"), color: "from-yellow-600/85", section: "electrical" },
  { id: "wiring", name: "تمديدات كهربائية", nameEn: "Electrical Wiring", icon: "⚡", image: tile("wiring"), color: "from-amber-700/85", section: "electrical" },
  { id: "generators", name: "تركيب المولدات", nameEn: "Generator Installation", icon: "🔌", image: tile("generators"), color: "from-zinc-800/85", section: "electrical" },
  { id: "cameras", name: "كاميرات واتصال داخلي", nameEn: "Cameras & Intercom", icon: "📹", image: tile("cameras"), color: "from-indigo-800/85", section: "electrical" },

  // ── سباكة ──
  { id: "plumbing-general", name: "سباكة عامة", nameEn: "General Plumbing", icon: "🔧", image: tile("plumbing-general"), color: "from-blue-800/85", section: "plumbing" },
  { id: "leak-detection", name: "كشف تسربات المياه", nameEn: "Leak Detection", icon: "💧", image: tile("leak-detection"), color: "from-sky-700/85", section: "plumbing" },
  { id: "sewage", name: "تسليك مجاري", nameEn: "Sewage Clearing", icon: "🚰", image: tile("sewage"), color: "from-cyan-900/85", section: "plumbing" },
  { id: "tank-cleaning", name: "تنظيف الخزانات", nameEn: "Tank Cleaning", icon: "🪣", image: tile("tank-cleaning"), color: "from-teal-900/85", section: "plumbing" },

  // ── مكيفات ──
  { id: "ac-split", name: "صيانة مكيفات سبليت", nameEn: "Split AC Maintenance", icon: "❄️", image: tile("ac-split"), color: "from-cyan-800/85", section: "ac" },
  { id: "ac-central", name: "صيانة مكيفات مركزية", nameEn: "Central AC Maintenance", icon: "🏢", image: tile("ac-central"), color: "from-blue-900/85", section: "ac" },
  { id: "ac-install-new", name: "تركيب مكيفات جديدة", nameEn: "New AC Installation", icon: "📦", image: tile("ac-install-new"), color: "from-sky-800/85", section: "ac" },

  // ── دهانات ──
  { id: "interior-paint", name: "دهانات داخلية", nameEn: "Interior Painting", icon: "🖌️", image: tile("interior-paint"), color: "from-pink-700/85", section: "finishing" },
  { id: "exterior-paint", name: "دهانات خارجية", nameEn: "Exterior Painting", icon: "🏡", image: tile("exterior-paint"), color: "from-rose-700/85", section: "finishing" },
  { id: "gypsum", name: "جبس بورد وديكور", nameEn: "Gypsum & Decor", icon: "✨", image: tile("gypsum"), color: "from-violet-800/85", section: "finishing" },
  { id: "flooring", name: "بلاط وبورسلان", nameEn: "Tile & Porcelain", icon: "🧱", image: tile("flooring"), color: "from-stone-800/85", section: "finishing" },

  // ── أجهزة ──
  { id: "washing-machine", name: "صيانة غسالات", nameEn: "Washing Machine Repair", icon: "🫧", image: tile("washing-machine"), color: "from-slate-700/85", section: "appliances" },
  { id: "refrigerator", name: "صيانة ثلاجات", nameEn: "Refrigerator Repair", icon: "🧊", image: tile("refrigerator"), color: "from-blue-800/85", section: "appliances" },
  { id: "oven-stove", name: "صيانة أفران ومواقد", nameEn: "Oven & Stove Repair", icon: "🔥", image: tile("oven-stove"), color: "from-orange-800/85", section: "appliances" },

  // ── بناء ──
  { id: "restoration", name: "ترميم وإصلاح مباني", nameEn: "Building Restoration", icon: "🏗️", image: tile("restoration"), color: "from-stone-900/85", section: "building" },
  { id: "demolition", name: "هدم وأعمال بناء", nameEn: "Demolition & Construction", icon: "⛏️", image: tile("demolition"), color: "from-gray-900/85", section: "building" },
  { id: "excavation", name: "حفر وأساسات", nameEn: "Excavation & Foundations", icon: "🚜", image: tile("excavation"), color: "from-amber-900/85", section: "building" },
  { id: "paving", name: "إنترلوك وتبليط", nameEn: "Paving & Interlock", icon: "🛤️", image: tile("paving"), color: "from-neutral-800/85", section: "building" },

  // ── متخصصة ──
  { id: "cleaning", name: "تنظيف منازل ومباني", nameEn: "House & Building Cleaning", icon: "🧹", image: tile("cleaning"), color: "from-emerald-700/85", section: "specialty" },
  { id: "pest-control", name: "مكافحة حشرات", nameEn: "Pest Control", icon: "🐛", image: tile("pest-control"), color: "from-lime-800/85", section: "specialty" },
  { id: "moving", name: "نقل وتركيب أثاث", nameEn: "Moving & Furniture Assembly", icon: "📦", image: tile("moving"), color: "from-orange-700/85", section: "specialty" },
  { id: "landscaping", name: "تنسيق حدائق", nameEn: "Landscaping", icon: "🌿", image: tile("landscaping"), color: "from-green-700/85", section: "specialty" },
  { id: "pool", name: "صيانة مسابح", nameEn: "Pool Maintenance", icon: "🏊", image: tile("pool"), color: "from-cyan-700/85", section: "specialty" },
  { id: "elevator", name: "صيانة مصاعد", nameEn: "Elevator Maintenance", icon: "🛗", image: tile("elevator"), color: "from-indigo-900/85", section: "specialty" },
];
