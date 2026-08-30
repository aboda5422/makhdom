import { useState, useEffect, useRef, type RefObject } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { User, MapPin, LogOut, Menu, Globe, Search, ChevronDown, ClipboardList, Wrench, Building2, Bell } from "lucide-react";
import { useServiceRequest } from "@/contexts/CartContext";
import { supabase } from "@/integrations/supabase/client";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categories, categorySections } from "@/data/store-data";
import { MakhdomLogo } from "@/components/brand/MakhdomLogo";
import { useLanguage } from "@/contexts/LanguageContext";
import { BRAND } from "@/lib/brand";
import { useBranch } from "@/contexts/BranchContext";
import { ADDRESSES_CHANGED_EVENT, formatAddressLabel } from "@/lib/branch";

const Header = () => {
  const { totalServices, setQuickServiceOpen } = useServiceRequest();
  const [scrolled, setScrolled] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [displayName, setDisplayName] = useState("");
  const [defaultAddress, setDefaultAddress] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuTouchStart = useRef<{ x: number; y: number } | null>(null);
  const searchRefMobile = useRef<HTMLDivElement>(null);
  const searchRefDesktop = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { lang, toggleLang, t } = useLanguage();
  const { selectedBranch, openPicker } = useBranch();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const applyUser = async (sessionUser: any | null) => {
      setUser(sessionUser);
      if (!sessionUser) {
        setDisplayName("");
        setDefaultAddress(null);
        return;
      }
      loadDefaultAddress(sessionUser.id);
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, guest_number, is_guest")
        .eq("user_id", sessionUser.id)
        .maybeSingle();
      if (profile?.is_guest && profile.guest_number) {
        setDisplayName(`ضيف #${profile.guest_number}`);
      } else {
        setDisplayName(profile?.full_name || sessionUser.user_metadata?.full_name || "");
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      void applyUser(session?.user ?? null);
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      void applyUser(session?.user ?? null);
    });
    const onAddressesChanged = () => {
      supabase.auth.getSession().then(({ data: { session } }) => {
        if (session?.user) loadDefaultAddress(session.user.id);
        else setDefaultAddress(null);
      });
    };
    window.addEventListener(ADDRESSES_CHANGED_EVENT, onAddressesChanged);
    return () => {
      subscription.unsubscribe();
      window.removeEventListener(ADDRESSES_CHANGED_EVENT, onAddressesChanged);
    };
  }, []);

  const loadDefaultAddress = async (userId: string) => {
    const { data } = await supabase
      .from("user_addresses")
      .select("label, is_default")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    const rows = data || [];
    if (rows.length === 0) {
      setDefaultAddress(null);
      return;
    }
    if (rows.length === 1) {
      setDefaultAddress(formatAddressLabel(rows[0].label));
      return;
    }
    const chosen = rows.find((a) => a.is_default);
    setDefaultAddress(chosen ? formatAddressLabel(chosen.label) : null);
  };

  // Search services from static catalog
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }
    setSearchLoading(true);
    const q = searchQuery.trim().toLowerCase();
    const timeout = setTimeout(() => {
      const results = categories.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.nameEn.toLowerCase().includes(q)
      );
      setSearchResults(results.slice(0, 8));
      setSearchLoading(false);
    }, 150);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  // Close search on click outside
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRefMobile.current?.contains(target) || searchRefDesktop.current?.contains(target)) {
        return;
      }
      setSearchOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    navigate("/");
  };

  const handleDeliveryClick = () => {
    if (user) {
      navigate("/profile?tab=addresses");
    } else {
      navigate("/auth");
    }
  };

  const handleMenuTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    menuTouchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };

  const handleMenuTouchEnd = (e: React.TouchEvent) => {
    const start = menuTouchStart.current;
    menuTouchStart.current = null;
    if (!start || e.changedTouches.length !== 1) return;

    const dx = e.changedTouches[0].clientX - start.x;
    const dy = e.changedTouches[0].clientY - start.y;
    if (dx > 72 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      setMenuOpen(false);
    }
  };

  const menuSheet = (
    <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          className="p-1.5 text-[#0F2744] hover:bg-muted rounded-lg transition-colors"
          aria-label={t("القائمة", "Menu")}
        >
          <Menu className="h-6 w-6" />
        </button>
      </SheetTrigger>
      <SheetContent
        side="right"
        hideClose
        className="w-[300px] p-0 overflow-y-auto"
        onTouchStart={handleMenuTouchStart}
        onTouchEnd={handleMenuTouchEnd}
      >
        <SheetHeader className="border-b border-[#0F2744] bg-[#0F2744] px-4 py-6 flex flex-col items-center justify-center">
          <SheetTitle className="!mt-0 w-full flex items-center justify-center">
            <MakhdomLogo
              variant="light"
              className="mx-auto h-[88px] w-full max-w-[334px] object-contain object-center"
            />
          </SheetTitle>
        </SheetHeader>
        <div className="p-4 space-y-4">
          {user ? (
            <div className="p-3 bg-muted rounded-xl space-y-2">
              <Link to="/profile" className="flex items-center gap-2" onClick={() => setMenuOpen(false)}>
                <User className="h-5 w-5 text-primary" />
                <span className="font-medium text-sm">{displayName || t("حسابي", "My Account")}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 w-full pt-2 border-t border-border/60 text-sm text-destructive"
              >
                <LogOut className="h-4 w-4" />
                <span>{t("تسجيل الخروج", "Sign out")}</span>
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="flex items-center justify-center gap-2 bg-primary text-primary-foreground rounded-xl px-4 py-3 font-semibold text-sm"
              onClick={() => setMenuOpen(false)}
            >
              <User className="h-5 w-5" />
              <span>{t("تسجيل الدخول", "Sign In")}</span>
            </Link>
          )}

          <button
            type="button"
            onClick={() => openPicker()}
            className="flex items-center gap-2 w-full p-3 bg-muted/50 rounded-xl text-sm"
          >
            <MapPin className="h-5 w-5 text-primary" />
            <span className="text-muted-foreground">{t("المنطقة:", "Region:")}</span>
            <span className="font-semibold truncate max-w-[160px]">
              {selectedBranch?.city || selectedBranch?.name || t("حدد المنطقة", "Choose region")}
            </span>
            <ChevronDown className="h-4 w-4 mr-auto text-primary" />
          </button>

          <button onClick={handleDeliveryClick} className="flex items-center gap-2 w-full p-3 bg-muted/50 rounded-xl text-sm">
            <MapPin className="h-5 w-5 text-primary" />
            <span className="text-muted-foreground">{t("الموقع:", "Location:")}</span>
            <span className="font-semibold truncate max-w-[140px]">
              {defaultAddress || t("حدد العنوان", "Set address")}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            className="flex items-center gap-2 w-full p-3 bg-muted/50 rounded-xl text-sm"
          >
            <Globe className="h-5 w-5 text-primary" />
            <span className="text-muted-foreground">{t("اللغة:", "Language:")}</span>
            <span className="font-semibold">{lang === "ar" ? "English" : "العربية"}</span>
          </button>

          <Link
            to="/subcontractor/register"
            className="flex items-center justify-center gap-2 w-full border border-[#0F2744]/20 text-[#0F2744] rounded-xl px-4 py-3 font-semibold text-sm hover:bg-[#0F2744]/5"
            onClick={() => setMenuOpen(false)}
          >
            <Building2 className="h-5 w-5 shrink-0" />
            <span>{t("انضم كشركة منفّذة", "Join as a partner company")}</span>
          </Link>

          <div className="space-y-2">
            <h3 className="font-heading font-bold text-sm text-muted-foreground px-1">{t("الخدمات", "Services")}</h3>
            {categorySections.map((section) => {
              const sectionCategories = categories.filter((c) => c.section === section.id);
              return (
                <div key={section.id}>
                  <p className="text-xs font-bold text-primary px-1 mb-1">
                    {lang === "ar" ? section.title : section.titleEn}
                  </p>
                  {sectionCategories.slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/category/${cat.id}`}
                      className="flex items-center gap-2 px-2 py-2 rounded-lg hover:bg-muted transition-colors text-sm"
                      onClick={() => setMenuOpen(false)}
                    >
                      <span className="text-lg">{cat.icon}</span>
                      <span>{lang === "ar" ? cat.name : cat.nameEn}</span>
                    </Link>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );

  const searchField = (ref: RefObject<HTMLDivElement | null>) => (
    <div className="relative w-full" ref={ref}>
      <Search
        aria-hidden="true"
        className="absolute left-3 lg:left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground pointer-events-none"
      />
      <input
        placeholder={t("ابحث عن خدمة...", "Search for a service...")}
        value={searchQuery}
        onChange={(e) => {
          setSearchQuery(e.target.value);
          setSearchOpen(true);
        }}
        onFocus={() => searchQuery && setSearchOpen(true)}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        style={{ fontSize: "16px" }}
        className="w-full h-11 lg:h-12 rounded-full bg-white md:bg-muted/50 border border-[#0F2744]/10 md:border-0 pl-10 lg:pl-12 pr-4 lg:pr-5 text-base placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all appearance-none"
      />
      {searchOpen && searchQuery.trim() && (
        <div className="absolute top-full mt-1 inset-x-0 z-[70] overflow-y-auto max-h-[70vh] bg-background border border-[#0F2744]/8 rounded-xl shadow-lg">
          {searchLoading && (
            <div className="h-1 w-full bg-muted overflow-hidden">
              <div className="h-full w-1/3 bg-primary" style={{ animation: "loading 1.2s ease-in-out infinite" }} />
            </div>
          )}
          {searchLoading && searchResults.length === 0 ? (
            <div className="p-4 space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-lg bg-muted" />
                  <div className="flex-1 space-y-2">
                    <div className="h-3 bg-muted rounded w-2/3" />
                    <div className="h-3 bg-muted rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : searchResults.length > 0 ? (
            searchResults.map((cat: any) => (
              <Link
                key={cat.id}
                to={`/category/${cat.id}`}
                className="flex items-center gap-3 p-3 hover:bg-muted transition-colors"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
              >
                <span className="text-2xl w-10 text-center shrink-0">{cat.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{lang === "ar" ? cat.name : cat.nameEn}</p>
                  <p className="text-xs text-muted-foreground">{t("خدمة صيانة", "Maintenance service")}</p>
                </div>
              </Link>
            ))
          ) : (
            <div className="p-4 text-center text-sm text-muted-foreground">
              {t("لا توجد نتائج", "No results found")}
            </div>
          )}
        </div>
      )}
    </div>
  );

  return (
    <header
      className={`sticky top-0 z-50 bg-white transition-shadow duration-200 ${
        scrolled ? "shadow-md" : "shadow-sm"
      }`}
    >
      {/* Mobile header */}
      <div className="md:hidden container pt-2 pb-3 space-y-2.5">
        <div dir="ltr" className="relative flex items-center min-h-11">
          <button
            type="button"
            onClick={() => openPicker()}
            dir="ltr"
            className="inline-flex items-center gap-1 max-w-[132px] rounded-full border border-[#0F2744]/12 bg-white px-2.5 py-1.5 text-[#0F2744] hover:bg-muted/50 transition-colors z-10"
            title={t("المنطقة", "Region")}
          >
            <MapPin className="h-3.5 w-3.5 shrink-0" />
            <span className="text-[12px] font-semibold truncate">
              {selectedBranch?.city || selectedBranch?.name || t("حدد المنطقة", "Region")}
            </span>
            <ChevronDown className="h-3 w-3 shrink-0 opacity-70" />
          </button>

          <Link to="/" className="absolute left-1/2 -translate-x-1/2 shrink-0 flex items-center">
            <MakhdomLogo variant="mark" className="h-11 max-w-[64px]" />
          </Link>

          <div className="ml-auto flex items-center gap-0.5 z-10">
            <Link
              to="/cart"
              aria-label={t("الإشعارات", "Notifications")}
              className="relative p-1.5 text-[#0F2744] hover:bg-muted rounded-lg transition-colors"
            >
              <Bell className="h-5 w-5" />
              {totalServices > 0 && (
                <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-[#C9A227]" />
              )}
            </Link>
            {menuSheet}
          </div>
        </div>
        {searchField(searchRefMobile)}
      </div>

      {/* Desktop header */}
      <div className="hidden md:flex container items-center justify-between h-[68px] gap-3 lg:gap-6">
        <Link to="/" className="shrink-0 flex items-center">
          <MakhdomLogo variant="full" className="h-14 max-w-[250px]" />
        </Link>

        <button
          type="button"
          onClick={() => openPicker()}
          className="flex items-center gap-1.5 text-sm bg-primary/10 hover:bg-primary/15 text-primary rounded-full px-3 py-1.5 transition-colors max-w-[200px]"
          title={t("المنطقة", "Region")}
        >
          <MapPin className="h-4 w-4 shrink-0" />
          <span className="font-semibold truncate">
            {selectedBranch?.city || selectedBranch?.name || t("حدد المنطقة", "Choose region")}
          </span>
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-80" />
        </button>

        <button
          onClick={handleDeliveryClick}
          className="hidden lg:flex items-center gap-2 text-base bg-transparent hover:opacity-70 transition-opacity whitespace-nowrap"
        >
          <MapPin className="h-5 w-5 text-primary" />
          <span className="text-muted-foreground">{t("الموقع:", "Location:")}</span>
          <span className="font-semibold text-foreground max-w-[200px] truncate">
            {defaultAddress || t("حدد العنوان", "Set address")}
          </span>
        </button>

        <div className="flex-1 max-w-xl mx-2 lg:mx-4">{searchField(searchRefDesktop)}</div>

        <button
          type="button"
          onClick={() => setQuickServiceOpen(true)}
          aria-label={t("طلب خدمة", "Request a service")}
          title={t("طلب خدمة", "Request a service")}
          className="flex items-center justify-center bg-primary text-primary-foreground hover:bg-primary/90 rounded-full p-2.5 transition-colors"
        >
          <Wrench className="h-5 w-5" />
        </button>

        <Link
          to="/cart"
          aria-label={t("السلة", "Request basket")}
          className="relative flex items-center justify-center bg-primary/10 hover:bg-primary/15 text-primary rounded-full p-2.5 transition-colors"
        >
          <ClipboardList className="h-5 w-5" />
          {totalServices > 0 && (
            <span className="absolute -top-1 -left-1 bg-primary text-primary-foreground text-[10px] font-bold min-w-5 h-5 px-1 rounded-full flex items-center justify-center">
              {totalServices}
            </span>
          )}
        </Link>

        <button
          type="button"
          onClick={toggleLang}
          aria-label={lang === "ar" ? "English" : "العربية"}
          title={lang === "ar" ? "English" : "العربية"}
          className="hidden lg:flex items-center justify-center bg-primary/10 hover:bg-primary/15 text-primary rounded-full p-2.5 transition-colors"
        >
          <Globe className="h-5 w-5" />
        </button>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex items-center gap-2 bg-primary/10 hover:bg-primary/15 text-primary rounded-full px-3 py-2 transition-colors cursor-pointer text-sm font-semibold outline-none"
              >
                <User className="h-5 w-5" />
                <span className="hidden sm:inline max-w-[120px] truncate">
                  {displayName || t("حسابي", "Account")}
                </span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48" dir={lang === "ar" ? "rtl" : "ltr"}>
              <DropdownMenuItem className="cursor-pointer gap-2" onClick={() => navigate("/profile")}>
                <User className="h-4 w-4" />
                {t("حسابي", "My Account")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer gap-2 text-destructive focus:text-destructive"
                onClick={handleLogout}
              >
                <LogOut className="h-4 w-4" />
                {t("تسجيل الخروج", "Sign out")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Link
            to="/auth"
            className="flex items-center gap-2 bg-primary/10 hover:bg-primary/15 text-primary rounded-full px-3 py-2 transition-colors text-sm font-semibold whitespace-nowrap"
            aria-label={t("دخول / تسجيل", "Login / Sign Up")}
          >
            <User className="h-5 w-5" />
            <span className="hidden lg:inline">{t("دخول / تسجيل", "Login / Sign Up")}</span>
          </Link>
        )}
      </div>
    </header>
  );
};

export default Header;
