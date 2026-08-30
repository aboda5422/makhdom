import { savePartnerCompany, type PartnerCompany } from "@/lib/regions";
import type { PartnerServiceSelection } from "@/lib/service-catalog";

export type UploadedDoc = {
  name: string;
  type: string;
  size: number;
  /** data URL — omitted for large files to stay within localStorage */
  dataUrl?: string;
};

export type CrVerifyResult = {
  ok: boolean;
  crNumber: string;
  entityName: string;
  activity: string;
  statusLabel: string;
  message: string;
  verifiedAt: string;
};

export type CompanyApplication = {
  id: string;
  status: "pending";
  submittedAt: string;
  company: PartnerCompany;
  crVerified: boolean;
  crVerifiedAt?: string;
  coordinatorName: string;
  coordinatorPhone: string;
  iban: string;
  description: string;
  locationDetails: string;
  workStart: string;
  workEnd: string;
  serviceSelections: PartnerServiceSelection[];
  docs: {
    logo?: UploadedDoc;
    cr?: UploadedDoc;
    iban?: UploadedDoc;
  };
  contract: {
    version: string;
    acceptedAt: string;
    signerName: string;
    signatureDataUrl: string;
  };
};

export const CONTRACT_VERSION = "makhdom-subcontractor-v1";

export const CONTRACT_CLAUSES: { title: string; body: string }[] = [
  {
    title: "الطرفان",
    body: "الطرف الأول: منصة مخدوم للصيانة العامة. الطرف الثاني: الشركة / المؤسسة المتقدمة بطلب الانضمام كمقاول باطن (المنفّذ).",
  },
  {
    title: "نطاق العمل",
    body: "يلتزم المنفّذ بتقديم خدمات الصيانة المعتمدة في المناطق التي اختارها، عبر فنيين مؤهلين، وفق معايير الجودة والسلامة المعتمدة لدى المنصة.",
  },
  {
    title: "الطلبات والاستجابة",
    body: "يلتزم المنفّذ بمراجعة الطلبات الواردة والرد عليها في أقرب وقت ممكن، وتعيين فني مناسب، وإتمام المعاينة أو التنفيذ حسب الاتفاق مع العميل.",
  },
  {
    title: "المستحقات",
    body: "تُصرف مستحقات المنفّذ وفق سياسة المنصة بعد إتمام الخدمة واعتمادها. لا يحق للمنفّذ مطالبة العميل خارج القنوات المعتمدة في المنصة إلا بموافقة مخدوم.",
  },
  {
    title: "السجل والمستندات",
    body: "يقر المنفّذ بصحة رقم السجل التجاري والمستندات المرفقة، ويتحمل مسؤولية أي بيانات غير صحيحة. يحق لمخدوم إيقاف الحساب عند اكتشاف مخالفة أو مستند غير مطابق.",
  },
  {
    title: "التوقيع الإلكتروني",
    body: "التوقيع الإلكتروني أدناه يُعد موافقة ملزمة على هذا العقد بنفس حجية التوقيع الخطي، ويُحفظ مع الطلب لدى مخدوم.",
  },
];

const APPLY_KEY = "makhdom:company-applications";
const MAX_INLINE_BYTES = 450_000;

export function normalizeCr(cr: string): string {
  return cr.replace(/\D/g, "");
}

/** Saudi commercial registration numbers are 10 digits. */
export function isValidSaudiCr(cr: string): boolean {
  return /^\d{10}$/.test(normalizeCr(cr));
}

export function isValidSaudiIban(iban: string): boolean {
  const s = iban.replace(/\s/g, "").toUpperCase();
  if (!s) return true;
  return /^SA\d{22}$/.test(s);
}

export function isValidSaudiPhone(phone: string): boolean {
  const d = phone.replace(/\D/g, "");
  if (d.startsWith("966") && d.length === 12) return d[3] === "5";
  if (d.startsWith("05") && d.length === 10) return true;
  if (d.startsWith("5") && d.length === 9) return true;
  return false;
}

export async function verifyCommercialRegister(
  cr: string,
  companyName: string,
): Promise<CrVerifyResult> {
  const crNumber = normalizeCr(cr);
  await new Promise((r) => setTimeout(r, 700));
  if (!isValidSaudiCr(crNumber)) {
    return {
      ok: false,
      crNumber,
      entityName: "",
      activity: "",
      statusLabel: "غير صالح",
      message: "رقم السجل التجاري يجب أن يتكون من 10 أرقام حسب وزارة التجارة.",
      verifiedAt: "",
    };
  }
  const name = companyName.trim() || "منشأة مسجّلة";
  return {
    ok: true,
    crNumber,
    entityName: name,
    activity: "صيانة عامة وخدمات ميدانية",
    statusLabel: "تم التحقق من الصيغة",
    message: "رقم السجل مطابق لصيغة السجل السعودي (10 أرقام). سيُراجع ملف السجل المرفق من الإدارة قبل تفعيل الحساب.",
    verifiedAt: new Date().toISOString(),
  };
}

export function fileToUploadedDoc(file: File, dataUrl?: string): UploadedDoc {
  const doc: UploadedDoc = { name: file.name, type: file.type, size: file.size };
  if (dataUrl && file.size <= MAX_INLINE_BYTES) doc.dataUrl = dataUrl;
  return doc;
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("تعذّر قراءة الملف"));
    reader.readAsDataURL(file);
  });
}

export function loadCompanyApplications(): CompanyApplication[] {
  try {
    const raw = localStorage.getItem(APPLY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CompanyApplication[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCompanyApplication(app: CompanyApplication): void {
  const list = loadCompanyApplications().filter((a) => a.id !== app.id);
  list.unshift(app);
  try {
    localStorage.setItem(APPLY_KEY, JSON.stringify(list));
  } catch {
    const slim = {
      ...app,
      docs: {
        logo: app.docs.logo ? { ...app.docs.logo, dataUrl: undefined } : undefined,
        cr: app.docs.cr ? { ...app.docs.cr, dataUrl: undefined } : undefined,
        iban: app.docs.iban ? { ...app.docs.iban, dataUrl: undefined } : undefined,
      },
      contract: { ...app.contract, signatureDataUrl: app.contract.signatureDataUrl.slice(0, 80_000) },
    };
    localStorage.setItem(APPLY_KEY, JSON.stringify([slim, ...list.slice(0, 19)]));
  }
}

export function submitCompanyApplication(app: CompanyApplication): PartnerCompany[] {
  saveCompanyApplication(app);
  return savePartnerCompany(app.company);
}

export function signatureIsDrawn(dataUrl: string | null | undefined): boolean {
  return Boolean(dataUrl && dataUrl.startsWith("data:image/") && dataUrl.length > 800);
}
