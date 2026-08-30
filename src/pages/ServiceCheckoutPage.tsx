import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { MapPin, Clock, Loader2, ClipboardList, AlertTriangle } from "lucide-react";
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
import {
  addressHasCoords,
  formatAddressLabel,
  type CustomerAddressPayload,
} from "@/lib/branch";
import { useLanguage } from "@/contexts/LanguageContext";
import { startGuestSession, isAnonymousUser } from "@/lib/guest";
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
  "8:00 - 10:00 صباحاً",
  "10:00 - 12:00 ظهراً",
  "12:00 - 2:00 ظهراً",
  "2:00 - 4:00 عصراً",
  "4:00 - 6:00 مساءً",
  "6:00 - 8:00 مساءً",
];

const ServiceCheckoutPage = () => {
  const { items, clearRequest } = useServiceRequest();
  const { selectedBranch } = useBranch();
  const { active: activeZones } = useActiveDeliveryZones(selectedBranch?.id);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { t, lang } = useLanguage();

  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [problemDescription, setProblemDescription] = useState("");
  const [attachments, setAttachments] = useState<ProblemAttachment[]>([]);
  const [selectedTime, setSelectedTime] = useState(timeSlots[0]);
  const [selectedAddress, setSelectedAddress] = useState<CustomerAddressPayload | null>(null);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    if (!items.length) {
      navigate("/cart", { replace: true });
      return;
    }
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        supabase
          .from("profiles")
          .select("full_name, phone")
          .eq("user_id", session.user.id)
          .maybeSingle()
          .then(({ data }) => {
            if (data?.full_name) setName(data.full_name);
            if (data?.phone) setPhone(data.phone);
          });
      }
    });
  }, [items.length, navigate]);

  const serviceNames = items
    .map((i) => (lang === "ar" ? i.service.name : i.service.nameEn))
    .join(" · ");

  const addressOutsideCoverage =
    selectedAddress &&
    addressHasCoords(selectedAddress) &&
    activeZones.length > 0 &&
    !isLocationCovered(selectedAddress.lat!, selectedAddress.lng!, activeZones);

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

    setProcessing(true);
    let uid = user?.id;
    if (!uid) {
      try {
        const guest = await startGuestSession();
        uid = guest.user.id;
        setUser(guest.user);
      } catch {
        setProcessing(false);
        toast({ title: t("خطأ", "Error"), description: t("تعذر إنشاء الجلسة", "Could not start session"), variant: "destructive" });
        return;
      }
    }

    const notesParts = [
      `الخدمات: ${serviceNames}`,
      problemDescription.trim() ? `الوصف: ${problemDescription.trim()}` : "",
      `الوقت المفضل: ${selectedTime}`,
      selectedBranch ? `المنطقة: ${selectedBranch.name}` : "",
    ].filter(Boolean);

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
        branch_id: selectedBranch?.id || null,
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

    const orderItems = items.map(({ service }) => ({
      order_id: order.id,
      product_name: lang === "ar" ? service.name : service.nameEn,
      product_image: null,
      unit_price: 0,
      quantity: 1,
      total_price: 0,
    }));

    await supabase.from("order_items").insert(orderItems);
    clearRequest();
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
            <Button variant="outline" asChild>
              <Link to="/">{t("العودة للرئيسية", "Back home")}</Link>
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container py-6 pb-24 md:pb-8 max-w-2xl">
        <h1 className="font-heading font-bold text-2xl mb-6">{t("إكمال طلب الخدمة", "Complete service request")}</h1>

        <div className="bg-muted/30 rounded-xl p-4 mb-6">
          <p className="text-sm font-medium mb-2">{t("الخدمات المطلوبة:", "Requested services:")}</p>
          <ul className="space-y-1">
            {items.map(({ service }) => (
              <li key={service.id} className="text-sm flex items-center gap-2">
                <span>{service.icon}</span>
                {lang === "ar" ? service.name : service.nameEn}
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label>{t("الاسم", "Name")}</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} className="mt-1" required />
            </div>
            <div>
              <Label>{t("رقم الجوال", "Phone")}</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" className="mt-1" required />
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
              {t("موقع تنفيذ الخدمة", "Service location")}
            </Label>
            {selectedAddress ? (
              <div className="space-y-3">
                <div className="rounded-xl border p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium">{formatAddressLabel(selectedAddress.label)}</p>
                    <p className="text-sm text-muted-foreground mt-1">{selectedAddress.address}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setSelectedAddress(null)}>
                    {t("تغيير", "Change")}
                  </Button>
                </div>
                {addressOutsideCoverage && (
                  <div className="flex items-start gap-2 text-sm bg-destructive/10 text-destructive border border-destructive/30 rounded-lg p-3">
                    <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{t(SERVICE_OUT_OF_COVERAGE_MESSAGE, SERVICE_OUT_OF_COVERAGE_MESSAGE)}</span>
                  </div>
                )}
              </div>
            ) : showMapPicker ? (
              <AddressMapPicker
                onAddressSelected={(addr) => {
                  setSelectedAddress(addr);
                  setShowMapPicker(false);
                }}
              />
            ) : (
              <div className="space-y-3">
                {user && !isAnonymousUser(user) && (
                  <SavedAddresses
                    onSelect={(addr) =>
                      setSelectedAddress({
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

          {!user && (
            <p className="text-xs text-muted-foreground">
              {t("سيتم إنشاء حساب ضيف تلقائياً لمتابعة طلبك.", "A guest account will be created to track your request.")}{" "}
              <Link to="/auth" className="text-primary underline">{t("أو سجّل دخولك", "Or sign in")}</Link>
            </p>
          )}

          <Button
            className="w-full h-12 text-base"
            onClick={placeRequest}
            disabled={processing || !!addressOutsideCoverage}
          >
            {processing ? <Loader2 className="h-5 w-5 animate-spin" /> : t("إرسال طلب الخدمة", "Submit service request")}
          </Button>
        </div>
      </main>

      <div className="hidden md:block">
        <Footer />
      </div>
    </div>
  );
};

export default ServiceCheckoutPage;
