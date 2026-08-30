import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link, useSearchParams, useLocation } from "react-router-dom";
import { MapPin, Clock, Loader2, ClipboardList, AlertTriangle, Pencil } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useServiceRequest } from "@/contexts/CartContext";
import { useBranch } from "@/contexts/BranchContext";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import SavedAddresses from "@/components/address/SavedAddresses";
import AddressMapPicker from "@/components/address/AddressMapPicker";
import { AuthPanel } from "@/components/auth/AuthPanel";
import {
  addressHasCoords,
  asOrderBranchId,
  formatAddressLabel,
  notifyAddressesChanged,
  type CustomerAddressPayload,
} from "@/lib/branch";
import { useLanguage } from "@/contexts/LanguageContext";
import { isAnonymousUser } from "@/lib/guest";
import {
  ProblemMediaAttachments,
  type ProblemAttachment,
} from "@/components/service/ProblemMediaAttachments";
import { uploadOrderAttachments } from "@/lib/order-attachments";
import {
  useActiveDeliveryZones,
  isLocationCovered,
  SERVICE_OUT_OF_COVERAGE_MESSAGE,
} from "@/hooks/useDeliveryZones";

const timeSlots = [
  "في أقرب وقت",
  "8:00 - 12:00 صباحاً",
  "12:00 - 4:00 عصراً",
  "4:00 - 8:00 مساءً",
];

const ServiceCheckoutPage = () => {
  const { items, removeService, draft, clearDraft } = useServiceRequest();
  const { selectedBranch } = useBranch();
  const { active: activeZones } = useActiveDeliveryZones(selectedBranch?.id);
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const { t, lang } = useLanguage();
  const serviceId = searchParams.get("service");
  const checkoutItems =
    serviceId
      ? items.filter((i) => i.service.id === serviceId)
      : items.length === 1
        ? items
        : [];
  const returnPath = `${location.pathname}${location.search}`;

  const [user, setUser] = useState<any>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [savedPhone, setSavedPhone] = useState("");
  const [editingPhone, setEditingPhone] = useState(false);
  const [editingAddress, setEditingAddress] = useState(false);
  const [problemDescription, setProblemDescription] = useState(draft.description);
  const [attachments, setAttachments] = useState<ProblemAttachment[]>(draft.attachments);
  const [selectedTime, setSelectedTime] = useState(timeSlots[0]);
  const [selectedAddress, setSelectedAddress] = useState<CustomerAddressPayload | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  const applySession = useCallback(async (sessionUser: any | null) => {
    setUser(sessionUser);
    if (!sessionUser) {
      setIsGuest(true);
      return;
    }
    let guest = isAnonymousUser(sessionUser);
    const { data } = await supabase
      .from("profiles")
      .select("full_name, phone, is_guest")
      .eq("user_id", sessionUser.id)
      .maybeSingle();
    if (data?.is_guest) guest = true;
    setIsGuest(guest);
    if (!guest && data?.full_name) setName((prev) => prev || data.full_name || "");
    if (data?.phone) {
      setSavedPhone(data.phone);
      setPhone((prev) => prev || data.phone);
    }
    const { data: defaultAddr } = await supabase
      .from("user_addresses")
      .select("id, label, address, lat, lng, national_address")
      .eq("user_id", sessionUser.id)
      .order("is_default", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (defaultAddr) {
      setSelectedAddress((prev) => prev ?? (defaultAddr as CustomerAddressPayload));
    }
  }, []);

  useEffect(() => {
    if (submitted) return;
    if (!checkoutItems.length) {
      navigate("/cart", { replace: true });
      return;
    }
    let cancelled = false;
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (cancelled) return;
      await applySession(session?.user ?? null);
      if (!cancelled) setSessionChecked(true);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      applySession(session?.user ?? null);
    });
    return () => {
      cancelled = true;
      subscription.unsubscribe();
    };
  }, [applySession, checkoutItems.length, navigate, submitted]);

  const serviceNames = checkoutItems
    .map((i) => (lang === "ar" ? i.service.name : i.service.nameEn))
    .join(" · ");

  const addressOutsideCoverage =
    selectedAddress &&
    addressHasCoords(selectedAddress) &&
    activeZones.length > 0 &&
    !isLocationCovered(selectedAddress.lat!, selectedAddress.lng!, activeZones);

  const persistPhone = async (uid: string, value: string) => {
    const next = value.trim();
    if (!next) return;
    if (next === savedPhone) {
      setEditingPhone(false);
      return;
    }
    const { error } = await supabase.from("profiles").update({ phone: next }).eq("user_id", uid);
    if (error) return;
    setSavedPhone(next);
    setEditingPhone(false);
  };

  const persistDefaultAddress = async (uid: string, addr: CustomerAddressPayload) => {
    await supabase.from("user_addresses").update({ is_default: false }).eq("user_id", uid);
    if (addr.id) {
      await supabase
        .from("user_addresses")
        .update({
          label: addr.label,
          address: addr.address,
          lat: addr.lat,
          lng: addr.lng,
          national_address: addr.national_address || null,
          is_default: true,
        })
        .eq("id", addr.id);
    } else {
      const { data } = await supabase
        .from("user_addresses")
        .insert({
          user_id: uid,
          label: addr.label,
          address: addr.address,
          lat: addr.lat,
          lng: addr.lng,
          national_address: addr.national_address || null,
          is_default: true,
        })
        .select("id")
        .single();
      if (data?.id) setSelectedAddress({ ...addr, id: data.id });
    }
    await supabase.from("profiles").update({ address: addr.address }).eq("user_id", uid);
    notifyAddressesChanged();
    setEditingAddress(false);
  };

  const handleAddressPicked = async (addr: CustomerAddressPayload) => {
    setSelectedAddress(addr);
    setShowMapPicker(false);
    setEditingAddress(false);
    if (user?.id && !isGuest) {
      await persistDefaultAddress(user.id, addr);
    }
  };

  const placeRequest = async () => {
    if (!name.trim() || !phone.trim()) {
      toast({ title: t("بيانات ناقصة", "Missing info"), description: t("أدخل الاسم ورقم الجوال", "Enter name and phone"), variant: "destructive" });
      return;
    }
    if (!selectedAddress) {
      toast({ title: t("حدد الموقع", "Select location"), description: t("اختر عنوان تنفيذ الخدمة", "Choose service address"), variant: "destructive" });
      return;
    }
    if (addressOutsideCoverage) {
      toast({
        title: t("خارج نطاق التغطية", "Outside coverage area"),
        description: t(SERVICE_OUT_OF_COVERAGE_MESSAGE, SERVICE_OUT_OF_COVERAGE_MESSAGE),
        variant: "destructive",
      });
      return;
    }

    if (!user?.id || isGuest) {
      toast({
        title: t("يلزم تسجيل الدخول", "Sign in required"),
        description: t("سجّل دخولك أو أنشئ حساباً لإكمال طلب الخدمة", "Sign in or create an account to complete the request"),
        variant: "destructive",
      });
      return;
    }

    setProcessing(true);
    const uid = user.id;
    await persistPhone(uid, phone);
    await persistDefaultAddress(uid, selectedAddress);

    const notesParts = [
      `الخدمات: ${serviceNames}`,
      problemDescription.trim() ? `الوصف: ${problemDescription.trim()}` : "",
      `الوقت المفضل: ${selectedTime}`,
      selectedBranch ? `المنطقة: ${selectedBranch.name}` : "",
    ].filter(Boolean);

    let branchId = asOrderBranchId(selectedBranch?.id);
    if (!branchId && selectedBranch?.slug) {
      const { data: dbBranch } = await supabase
        .from("branches")
        .select("id")
        .eq("slug", selectedBranch.slug)
        .maybeSingle();
      branchId = asOrderBranchId(dbBranch?.id);
    }

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        user_id: uid,
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        delivery_address: selectedAddress.address || formatAddressLabel(selectedAddress.label),
        delivery_lat: addressHasCoords(selectedAddress) ? selectedAddress.lat : null,
        delivery_lng: addressHasCoords(selectedAddress) ? selectedAddress.lng : null,
        subtotal: 0,
        delivery_fee: 0,
        discount_amount: 0,
        total: 0,
        status: "pending",
        payment_method: "cash",
        branch_id: branchId,
        national_address: selectedAddress.national_address || null,
        notes: notesParts.join(" | "),
      } as any)
      .select()
      .single();

    if (error || !order) {
      setProcessing(false);
      toast({ title: t("حدث خطأ", "Error"), description: error?.message, variant: "destructive" });
      return;
    }

    if (attachments.length > 0) {
      try {
        const mediaUrls = await uploadOrderAttachments(uid, order.id, attachments);
        if (mediaUrls.length) {
          const notesWithMedia = [...notesParts, `مرفقات: ${mediaUrls.join(" ")}`].join(" | ");
          await supabase.from("orders").update({ notes: notesWithMedia }).eq("id", order.id);
        }
      } catch (uploadErr: any) {
        setProcessing(false);
        toast({
          title: t("تعذّر رفع المرفقات", "Upload failed"),
          description: uploadErr?.message || t("حاول مرة أخرى", "Try again"),
          variant: "destructive",
        });
        return;
      }
    }

    const orderItems = checkoutItems.map(({ service }) => ({
      order_id: order.id,
      product_name: lang === "ar" ? service.name : service.nameEn,
      product_image: null,
      unit_price: 0,
      quantity: 1,
      total_price: 0,
    }));

    await supabase.from("order_items").insert(orderItems);
    checkoutItems.forEach(({ service }) => removeService(service.id));
    clearDraft();
    setOrderId(order.id);
    setSubmitted(true);
    setProcessing(false);
  };

  if (submitted && orderId) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 container py-16 text-center max-w-md mx-auto">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4">
            <ClipboardList className="h-8 w-8" />
          </div>
          <h2 className="font-heading text-2xl font-bold mb-2">{t("تم إرسال طلبك", "Request submitted")}</h2>
          <p className="text-muted-foreground mb-6">
            {t(
              "سيتم إشعارك عند قبول الطلب وتعيين الفني. يمكنك متابعة الحالة من صفحة الطلبات.",
              "You'll be notified when accepted and a technician is assigned. Track status from your orders."
            )}
          </p>
          <div className="flex flex-col gap-2">
            <Button asChild>
              <Link to={`/order/${orderId}`}>{t("تتبّع الطلب", "Track request")}</Link>
            </Button>
            {items.length > 0 && (
              <Button variant="outline" asChild>
                <Link to="/cart">{t("إكمال طلب آخر", "Complete another request")}</Link>
              </Button>
            )}
            <Button variant="outline" asChild>
              <Link to="/">{t("العودة للرئيسية", "Back home")}</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!sessionChecked) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  const needsAuth = !user || isGuest;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-6 pb-24 md:pb-8 max-w-2xl">
        <h1 className="font-heading font-bold text-2xl mb-6">{t("إكمال طلب الخدمة", "Complete service request")}</h1>

        <div className="bg-muted/30 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium mb-2">{t("الخدمات المطلوبة:", "Requested services:")}</p>
          <ul className="space-y-1">
            {checkoutItems.map(({ service }) => (
              <li key={service.id} className="text-sm flex items-center gap-2">
                <span>{service.icon}</span>
                {lang === "ar" ? service.name : service.nameEn}
              </li>
            ))}
          </ul>
        </div>

        {needsAuth ? (
          <AuthPanel
            nextPath={returnPath}
            allowGuest={false}
            description={t(
              "لإكمال طلب الخدمة سجّل دخولك أو أنشئ حساباً جديداً. وضع الضيف غير متاح هنا.",
              "Sign in or create an account to complete the service request. Guest mode is not available here."
            )}
            onAuthenticated={() => {
              supabase.auth.getSession().then(({ data: { session } }) => {
                applySession(session?.user ?? null);
              });
            }}
          />
        ) : (
        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>{t("الاسم", "Name")}</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <Label className="flex items-center justify-between gap-2">
                <span>{t("رقم الجوال", "Phone")}</span>
                {savedPhone && !editingPhone && (
                  <button
                    type="button"
                    onClick={() => setEditingPhone(true)}
                    className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10"
                    aria-label={t("تعديل رقم الجوال", "Edit phone")}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                )}
              </Label>
              {savedPhone && !editingPhone ? (
                <p className="mt-1 h-10 flex items-center rounded-md border bg-muted/30 px-3 text-sm font-medium" dir="ltr">
                  {phone}
                </p>
              ) : (
                <Input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  onBlur={() => {
                    if (user?.id && !isGuest && phone.trim()) persistPhone(user.id, phone);
                  }}
                  dir="ltr"
                  className="mt-1"
                  placeholder="05XXXXXXXX"
                  required
                />
              )}
            </div>
          </div>

          <div>
            <Label>{t("وصف المشكلة أو الاحتياج", "Describe the issue")}</Label>
            <Textarea
              value={problemDescription}
              onChange={(e) => setProblemDescription(e.target.value)}
              placeholder={t("مثال: تسريب في الحمام، مكيف لا يبرد...", "e.g. bathroom leak, AC not cooling...")}
              className="mt-1 min-h-[100px]"
            />
            <ProblemMediaAttachments
              attachments={attachments}
              onChange={setAttachments}
              disabled={processing}
            />
          </div>

          <div>
            <Label className="flex items-center gap-2 mb-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="flex-1">{t("موقع تنفيذ الخدمة", "Service location")}</span>
              {selectedAddress && !editingAddress && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingAddress(true);
                    setShowMapPicker(false);
                  }}
                  className="p-1 rounded-md text-muted-foreground hover:text-primary hover:bg-primary/10"
                  aria-label={t("تعديل العنوان", "Edit address")}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
            </Label>
            {selectedAddress && !editingAddress ? (
              <div className="space-y-3">
                <div className="rounded-xl border bg-muted/30 p-4">
                  <p className="font-medium">{formatAddressLabel(selectedAddress.label)}</p>
                  <p className="text-sm text-muted-foreground mt-1">{selectedAddress.address}</p>
                  {selectedAddress.national_address && (
                    <p className="text-xs font-mono mt-1" dir="ltr">{selectedAddress.national_address}</p>
                  )}
                </div>
                {addressOutsideCoverage && (
                  <div className="flex items-start gap-2 text-sm bg-destructive/10 text-destructive border border-destructive/30 rounded-lg p-3">
                    <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{t(SERVICE_OUT_OF_COVERAGE_MESSAGE, SERVICE_OUT_OF_COVERAGE_MESSAGE)}</span>
                  </div>
                )}
              </div>
            ) : showMapPicker ? (
              <AddressMapPicker onAddressSelected={handleAddressPicked} />
            ) : (
              <div className="space-y-3">
                {user && !isAnonymousUser(user) && (
                  <SavedAddresses
                    onSelect={(addr) =>
                      handleAddressPicked({
                        id: addr.id,
                        label: addr.label,
                        address: addr.address,
                        lat: addr.lat,
                        lng: addr.lng,
                        national_address: addr.national_address,
                      })
                    }
                    onAddNew={() => setShowMapPicker(true)}
                    selectedId={selectedAddress?.id}
                  />
                )}
                <Button type="button" variant="outline" className="w-full" onClick={() => setShowMapPicker(true)}>
                  {t("تحديد الموقع على الخريطة", "Pick location on map")}
                </Button>
              </div>
            )}
          </div>

          <div>
            <Label className="flex items-center gap-2 mb-2">
              <Clock className="h-4 w-4 text-primary" />
              {t("الوقت المفضل", "Preferred time")}
            </Label>
            <div className="grid grid-cols-2 gap-2">
              {timeSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedTime(slot)}
                  className={`text-xs rounded-lg border px-3 py-2 transition-colors ${
                    selectedTime === slot ? "border-primary bg-primary/10 text-primary font-semibold" : "hover:bg-muted"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <Button
            className="w-full h-12 text-base"
            onClick={placeRequest}
            disabled={processing || !!addressOutsideCoverage}
          >
            {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : t("إرسال طلب الخدمة", "Submit service request")}
          </Button>
        </div>
        )}
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default ServiceCheckoutPage;
