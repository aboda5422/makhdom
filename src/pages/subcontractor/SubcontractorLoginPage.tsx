import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { staffEmailFromUsername } from "@/lib/admin-username";
import { BRAND } from "@/lib/brand";
import { MakhdomLogo } from "@/components/brand/MakhdomLogo";
import { CompanyApplyForm } from "@/components/subcontractor/CompanyApplyForm";
import { cn } from "@/lib/utils";

const REMEMBER_KEY = "makhdom:subcontractor-login-remember";

const SubcontractorLoginPage = () => {
  const [join, setJoin] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberLogin, setRememberLogin] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(REMEMBER_KEY);
      if (raw) {
        const v = JSON.parse(raw);
        if (v?.email) setEmail(v.email);
        if (v?.password) setPassword(v.password);
        setRememberLogin(true);
      }
    } catch {}
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: staffEmailFromUsername(email),
        password,
      });
      if (error) throw error;

      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", data.user.id);

      const allowed = roles?.some((r) =>
        r.role === "store_admin" || r.role === "site_admin"
      );
      if (!allowed) {
        await supabase.auth.signOut();
        throw new Error("هذا الحساب غير مسجل كمقاول باطن");
      }

      if (rememberLogin) {
        localStorage.setItem(REMEMBER_KEY, JSON.stringify({ email, password }));
      } else {
        localStorage.removeItem(REMEMBER_KEY);
      }

      toast({ title: "مرحباً بك", description: "تم تسجيل الدخول بنجاح" });
      navigate("/subcontractor");
    } catch (error: any) {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const openJoin = () => {
    setJoin(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div
      className={cn(
        "min-h-screen flex items-center justify-center bg-gradient-to-b from-[#FBF8F1] to-background p-4",
        join && "py-8",
      )}
      dir="rtl"
    >
      <Card className={cn("w-full border-0 shadow-lg", join ? "max-w-lg" : "max-w-md")}>
        <CardHeader className="text-center space-y-3">
          {join ? (
            <MakhdomLogo variant="full" className="mx-auto h-12 max-w-[220px]" />
          ) : (
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Building2 className="h-7 w-7 text-primary" />
            </div>
          )}
          <div>
            <CardTitle className="text-xl flex items-center justify-center gap-2">
              {join && <Building2 className="h-5 w-5 text-primary" />}
              {join ? "تسجيل شركة منفّذة" : BRAND.nameAr}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {join
                ? `استمارة انضمام كمقاول باطن لدى ${BRAND.nameAr} — تحقق من السجل وتوقيع العقد الإلكتروني`
                : "لوحة المقاول الباطن"}
            </p>
          </div>
        </CardHeader>
        <CardContent>
          {join ? (
            <>
              <CompanyApplyForm
                onError={(message) => toast({ title: "أكمل البيانات", description: message, variant: "destructive" })}
                onSubmitted={(name) => {
                  toast({
                    title: "تم إرسال الطلب",
                    description: `تم تسجيل «${name}» مع توقيع العقد الإلكتروني. ستظهر للعملاء في المناطق التي اخترتها.`,
                  });
                  navigate("/");
                }}
              />
              <p className="text-center text-sm text-muted-foreground mt-4">
                لديك حساب؟{" "}
                <button
                  type="button"
                  className="text-primary font-semibold hover:underline"
                  onClick={() => setJoin(false)}
                >
                  تسجيل الدخول
                </button>
              </p>
            </>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">اسم المستخدم</Label>
                <Input
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="username"
                  dir="ltr"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="remember"
                  checked={rememberLogin}
                  onCheckedChange={(v) => setRememberLogin(!!v)}
                />
                <Label htmlFor="remember" className="text-sm font-normal cursor-pointer">
                  تذكرني
                </Label>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "تسجيل الدخول"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                <button
                  type="button"
                  className="text-primary font-semibold hover:underline"
                  onClick={openJoin}
                >
                  أنضم الينا
                </button>
              </p>
            </form>
          )}
          <p className="text-center text-xs mt-3">
            <Link to="/" className="text-muted-foreground hover:underline">
              العودة للرئيسية
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubcontractorLoginPage;
