import { useMemo, useState, type ReactNode } from "react";
import {
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  FileText,
  Loader2,
  MapPin,
  PenLine,
  ShieldCheck,
  Store,
  UserCog,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { DocUploader } from "@/components/subcontractor/DocUploader";
import { SignaturePad } from "@/components/subcontractor/SignaturePad";
import { SERVICE_REGIONS, type PartnerCompany } from "@/lib/regions";
import { categories } from "@/data/store-data";
import { BRAND } from "@/lib/brand";
import { cn } from "@/lib/utils";
import {
  CONTRACT_CLAUSES,
  CONTRACT_VERSION,
  isValidSaudiCr,
  isValidSaudiIban,
  isValidSaudiPhone,
  normalizeCr,
  signatureIsDrawn,
  submitCompanyApplication,
  verifyCommercialRegister,
  type CompanyApplication,
  type CrVerifyResult,
  type UploadedDoc,
} from "@/lib/company-apply";

const STEPS = [
  { id: 1, title: "بيانات الشركة" },
  { id: 2, title: "السجل والمستندات" },
  { id: 3, title: "المناطق والخدمات" },
  { id: 4, title: "العقد والتوقيع" },
] as const;

type FormState = {
  name: string;
  phone: string;
  email: string;
  coordinatorName: string;
  coordinatorPhone: string;
  iban: string;
  description: string;
  locationDetails: string;
  crNumber: string;
  regionIds: string[];
  serviceIds: string[];
  workStart: string;
  workEnd: string;
  logoDoc: UploadedDoc | null;
  crDoc: UploadedDoc | null;
  ibanDoc: UploadedDoc | null;
  signerName: string;
  signature: string | null;
  accepted: boolean;
};

const emptyForm = (): FormState => ({
  name: "",
  phone: "",
  email: "",
  coordinatorName: "",
  coordinatorPhone: "",
  iban: "",
  description: "",
  locationDetails: "",
  crNumber: "",
  regionIds: ["khamis-mushait"],
  serviceIds: [],
  workStart: "08:00",
  workEnd: "22:00",
  logoDoc: null,
  crDoc: null,
  ibanDoc: null,
  signerName: "",
  signature: null,
  accepted: false,
});

function FormSection({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof Building2;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-3 pt-1 border-t border-border/60 first:border-t-0 first:pt-0">
      <div className="flex items-center gap-2 text-sm font-bold text-[#0F2744]">
        <Icon className="h-4 w-4 text-primary shrink-0" strokeWidth={2} />
        <span>{title}</span>
      </div>
      {children}
    </div>
  );
}

type Props = {
  onSubmitted: (companyName: string) => void;
  onError: (message: string) => void;
};

export function CompanyApplyForm({ onSubmitted, onError }: Props) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [crResult, setCrResult] = useState<CrVerifyResult | null>(null);

  const set = <K extends keyof FormState>(key: K, val: FormState[K]) =>
    setForm((v) => ({ ...v, [key]: val }));

  const toggle = (list: string[], id: string, key: "regionIds" | "serviceIds") => {
    setForm((v) => ({
      ...v,
      [key]: list.includes(id) ? list.filter((x) => x !== id) : [...list, id],
    }));
  };

  const popular = useMemo(() => categories.filter((c) => c.section === "popular"), []);
  const more = useMemo(() => categories.filter((c) => c.section !== "popular"), []);

  const validateStep = (n: number): string | null => {
    if (n === 1) {
      if (!form.name.trim()) return "اسم الشركة مطلوب";
      if (!isValidSaudiPhone(form.phone)) return "أدخل جوالاً سعودياً صحيحاً";
      if (!form.coordinatorName.trim()) return "اسم المنسق مطلوب";
      if (!isValidSaudiPhone(form.coordinatorPhone)) return "أدخل جوال المنسق بشكل صحيح";
      if (form.iban.trim() && !isValidSaudiIban(form.iban)) return "الآيبان يجب أن يبدأ بـ SA ويتبعه 22 رقماً";
    }
    if (n === 2) {
      if (!isValidSaudiCr(form.crNumber)) return "رقم السجل التجاري يجب أن يتكون من 10 أرقام";
      if (!crResult?.ok || crResult.crNumber !== normalizeCr(form.crNumber)) {
        return "اضغط «تحقق من السجل» بعد إدخال الرقم";
      }
      if (!form.crDoc) return "ارفق ملف السجل التجاري";
    }
    if (n === 3) {
      if (form.regionIds.length === 0) return "اختر منطقة عمل واحدة على الأقل";
      if (form.serviceIds.length === 0) return "اختر خدمة واحدة على الأقل";
    }
    if (n === 4) {
      if (!form.accepted) return "يجب الموافقة على العقد قبل الإرسال";
      if (!form.signerName.trim()) return "اكتب اسم الموقّع كما في السجل";
      if (!signatureIsDrawn(form.signature)) return "التوقيع الإلكتروني مطلوب";
    }
    return null;
  };

  const goNext = () => {
    const err = validateStep(step);
    if (err) {
      onError(err);
      return;
    }
    setStep((s) => Math.min(s + 1, 4));
  };

  const handleVerifyCr = async () => {
    if (!isValidSaudiCr(form.crNumber)) {
      onError("رقم السجل التجاري يجب أن يتكون من 10 أرقام");
      return;
    }
    setVerifying(true);
    const result = await verifyCommercialRegister(form.crNumber, form.name);
    setCrResult(result);
    setVerifying(false);
    if (!result.ok) onError(result.message);
  };

  const handleSubmit = () => {
    const err = validateStep(4);
    if (err) {
      onError(err);
      return;
    }
    setSaving(true);
    const company: PartnerCompany = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      crNumber: normalizeCr(form.crNumber),
      regionIds: form.regionIds,
      serviceIds: form.serviceIds,
      createdAt: new Date().toISOString(),
    };
    const app: CompanyApplication = {
      id: company.id,
      status: "pending",
      submittedAt: company.createdAt,
      company,
      crVerified: true,
      crVerifiedAt: crResult?.verifiedAt,
      coordinatorName: form.coordinatorName.trim(),
      coordinatorPhone: form.coordinatorPhone.trim(),
      iban: form.iban.replace(/\s/g, "").toUpperCase(),
      description: form.description.trim(),
      locationDetails: form.locationDetails.trim(),
      workStart: form.workStart,
      workEnd: form.workEnd,
      docs: {
        logo: form.logoDoc || undefined,
        cr: form.crDoc || undefined,
        iban: form.ibanDoc || undefined,
      },
      contract: {
        version: CONTRACT_VERSION,
        acceptedAt: new Date().toISOString(),
        signerName: form.signerName.trim(),
        signatureDataUrl: form.signature!,
      },
    };
    submitCompanyApplication(app);
    onSubmitted(company.name);
    setSaving(false);
  };

  const crLocked = crResult?.ok && crResult.crNumber === normalizeCr(form.crNumber);

  return (
    <div className="space-y-5">
      <ol className="grid grid-cols-4 gap-1.5">
        {STEPS.map((s) => {
          const done = step > s.id;
          const current = step === s.id;
          return (
            <li key={s.id} className="flex flex-col items-center gap-1 text-center">
              <span
                className={cn(
                  "h-8 w-8 rounded-full text-xs font-bold flex items-center justify-center border",
                  done && "bg-primary text-[#0F2744] border-primary",
                  current && "bg-[#0F2744] text-white border-[#0F2744]",
                  !done && !current && "bg-muted text-muted-foreground border-transparent",
                )}
              >
                {done ? <Check className="h-4 w-4" /> : s.id}
              </span>
              <span className={cn("text-[10px] leading-tight", current ? "font-bold text-[#0F2744]" : "text-muted-foreground")}>
                {s.title}
              </span>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div className="space-y-4">
          <FormSection icon={Building2} title="بيانات المنشأة">
            <div className="space-y-2">
              <Label htmlFor="company-name">اسم الشركة / المؤسسة *</Label>
              <Input
                id="company-name"
                required
                value={form.name}
                onChange={(e) => {
                  set("name", e.target.value);
                  if (crResult) setCrResult(null);
                }}
                placeholder="مثال: مؤسسة المعارض للصيانة"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="company-phone">جوال التواصل *</Label>
                <Input
                  id="company-phone"
                  dir="ltr"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => set("phone", e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company-email">البريد الإلكتروني</Label>
                <Input
                  id="company-email"
                  dir="ltr"
                  type="email"
                  value={form.email}
                  onChange={(e) => set("email", e.target.value)}
                  placeholder="company@example.com"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="iban">الآيبان</Label>
              <Input
                id="iban"
                dir="ltr"
                value={form.iban}
                onChange={(e) => set("iban", e.target.value.toUpperCase())}
                placeholder="SAxxxxxxxxxxxxxxxxxxxxxx"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location-details">عنوان المقر / تفاصيل الموقع</Label>
              <Input
                id="location-details"
                value={form.locationDetails}
                onChange={(e) => set("locationDetails", e.target.value)}
                placeholder="المدينة، الحي، رقم المكتب…"
              />
            </div>
          </FormSection>

          <FormSection icon={UserCog} title="المنسق المسؤول">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="coord-name">الاسم *</Label>
                <Input
                  id="coord-name"
                  value={form.coordinatorName}
                  onChange={(e) => set("coordinatorName", e.target.value)}
                  placeholder="اسم المنسق"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="coord-phone">الجوال *</Label>
                <Input
                  id="coord-phone"
                  dir="ltr"
                  type="tel"
                  value={form.coordinatorPhone}
                  onChange={(e) => set("coordinatorPhone", e.target.value)}
                  placeholder="05xxxxxxxx"
                />
              </div>
            </div>
          </FormSection>

          <div className="space-y-2">
            <Label htmlFor="desc">نبذة عن الشركة</Label>
            <Textarea
              id="desc"
              rows={3}
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="نوع الأعمال، عدد الفنيين، سنوات الخبرة…"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <FormSection icon={ShieldCheck} title="التحقق من السجل التجاري">
            <div className="space-y-2">
              <Label htmlFor="cr">رقم السجل التجاري *</Label>
              <div className="flex gap-2">
                <Input
                  id="cr"
                  dir="ltr"
                  inputMode="numeric"
                  maxLength={10}
                  value={form.crNumber}
                  onChange={(e) => {
                    set("crNumber", e.target.value.replace(/\D/g, "").slice(0, 10));
                    setCrResult(null);
                  }}
                  placeholder="10 أرقام"
                />
                <Button
                  type="button"
                  variant={crLocked ? "secondary" : "default"}
                  className="shrink-0"
                  disabled={verifying}
                  onClick={() => void handleVerifyCr()}
                >
                  {verifying ? <Loader2 className="h-4 w-4 animate-spin" /> : crLocked ? "تم التحقق" : "تحقق من السجل"}
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">السجل السعودي يتكون من 10 أرقام صادرة عن وزارة التجارة.</p>
            </div>
            {crResult && (
              <div
                className={cn(
                  "rounded-xl border p-3 text-sm space-y-1",
                  crResult.ok ? "border-emerald-200 bg-emerald-50" : "border-destructive/30 bg-destructive/5",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-[#0F2744]">{crResult.entityName || "السجل"}</p>
                  <Badge variant={crResult.ok ? "default" : "destructive"}>{crResult.statusLabel}</Badge>
                </div>
                {crResult.ok && (
                  <>
                    <p className="text-xs text-muted-foreground" dir="ltr">
                      CR {crResult.crNumber}
                    </p>
                    <p className="text-xs">{crResult.activity}</p>
                  </>
                )}
                <p className="text-xs leading-relaxed">{crResult.message}</p>
              </div>
            )}
          </FormSection>

          <FormSection icon={FileText} title="المستندات (للإدارة فقط)">
            <DocUploader
              value={form.logoDoc}
              onChange={(v) => set("logoDoc", v)}
              label="شعار الشركة"
              accept="image/*"
              icon={<Store className="h-4 w-4 text-primary shrink-0" />}
            />
            <DocUploader
              value={form.crDoc}
              onChange={(v) => set("crDoc", v)}
              label="ملف السجل التجاري (PDF أو صورة)"
              required
              icon={<FileText className="h-4 w-4 text-primary shrink-0" />}
            />
            <DocUploader
              value={form.ibanDoc}
              onChange={(v) => set("ibanDoc", v)}
              label="شهادة الآيبان (PDF أو صورة)"
              icon={<CreditCard className="h-4 w-4 text-primary shrink-0" />}
            />
          </FormSection>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <FormSection icon={MapPin} title="مناطق العمل (يمكن اختيار أكثر من منطقة)">
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_REGIONS.map((r) => {
                const on = form.regionIds.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => toggle(form.regionIds, r.id, "regionIds")}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-sm text-right flex items-center justify-between gap-2",
                      on ? "border-primary bg-primary/10 font-semibold" : "hover:bg-muted",
                    )}
                  >
                    {r.name}
                    {on && <Check className="h-4 w-4 text-primary shrink-0" />}
                  </button>
                );
              })}
            </div>
          </FormSection>

          <div className="space-y-2">
            <Label>الخدمات المقدّمة *</Label>
            <p className="text-[11px] text-muted-foreground">الأكثر طلباً</p>
            <div className="grid grid-cols-2 gap-2">
              {popular.map((c) => {
                const on = form.serviceIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle(form.serviceIds, c.id, "serviceIds")}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs text-right",
                      on ? "border-primary bg-primary/10 font-semibold" : "hover:bg-muted",
                    )}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
            <p className="text-[11px] text-muted-foreground pt-1">خدمات إضافية</p>
            <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pe-1">
              {more.map((c) => {
                const on = form.serviceIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggle(form.serviceIds, c.id, "serviceIds")}
                    className={cn(
                      "rounded-xl border px-3 py-2 text-xs text-right",
                      on ? "border-primary bg-primary/10 font-semibold" : "hover:bg-muted",
                    )}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="work-start">بداية الدوام</Label>
              <Input id="work-start" type="time" value={form.workStart} onChange={(e) => set("workStart", e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="work-end">نهاية الدوام</Label>
              <Input id="work-end" type="time" value={form.workEnd} onChange={(e) => set("workEnd", e.target.value)} />
            </div>
          </div>
        </div>
      )}

      {step === 4 && (
        <div className="space-y-4">
          <FormSection icon={FileText} title={`عقد انضمام مقاول باطن — ${BRAND.nameAr}`}>
            <div className="max-h-56 overflow-y-auto rounded-xl border bg-muted/30 p-3 space-y-3 text-xs leading-relaxed">
              {CONTRACT_CLAUSES.map((c) => (
                <div key={c.title}>
                  <p className="font-bold text-[#0F2744] mb-0.5">{c.title}</p>
                  <p className="text-muted-foreground">{c.body}</p>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-2">
              <Checkbox
                id="accept-contract"
                checked={form.accepted}
                onCheckedChange={(v) => set("accepted", !!v)}
                className="mt-0.5"
              />
              <Label htmlFor="accept-contract" className="text-sm font-normal cursor-pointer leading-relaxed">
                قرأت العقد وأوافق على الالتزام ببنوده كمقاول باطن لدى {BRAND.nameAr}.
              </Label>
            </div>
          </FormSection>

          <FormSection icon={PenLine} title="التوقيع الإلكتروني">
            <div className="space-y-2">
              <Label htmlFor="signer">اسم الموقّع (المفوّض بالتوقيع) *</Label>
              <Input
                id="signer"
                value={form.signerName}
                onChange={(e) => set("signerName", e.target.value)}
                placeholder="كما في السجل أو تفويض المنشأة"
              />
            </div>
            <SignaturePad value={form.signature} onChange={(v) => set("signature", v)} />
            {form.signature && (
              <p className="text-[11px] text-emerald-700">تم حفظ التوقيع — يمكنك مسحه وإعادة التوقيع قبل الإرسال.</p>
            )}
          </FormSection>
        </div>
      )}

      <div className="flex gap-2 pt-1">
        {step > 1 && (
          <Button type="button" variant="outline" className="flex-1" onClick={() => setStep((s) => s - 1)}>
            <ChevronRight className="h-4 w-4 ml-1" />
            السابق
          </Button>
        )}
        {step < 4 ? (
          <Button type="button" className="flex-1" onClick={goNext}>
            التالي
            <ChevronLeft className="h-4 w-4 mr-1" />
          </Button>
        ) : (
          <Button type="button" className="flex-1 font-bold" disabled={saving} onClick={handleSubmit}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "إرسال طلب التسجيل"}
          </Button>
        )}
      </div>
    </div>
  );
}
