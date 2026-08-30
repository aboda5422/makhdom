import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  BRANCH_STORAGE_KEY,
  type Branch,
  type BranchDeliveryRate,
} from "@/lib/branch";
import { nearestRegion, regionToBranch, SERVICE_REGIONS } from "@/lib/regions";

type BranchContextValue = {
  branches: Branch[];
  ratesByBranch: Record<string, BranchDeliveryRate[]>;
  selectedBranch: Branch | null;
  loading: boolean;
  needsPicker: boolean;
  selectBranch: (branch: Branch | string, opts?: { persist?: boolean }) => void;
  clearBranch: () => void;
  openPicker: (cityFilter?: string | null) => void;
  pickerOpen: boolean;
  setPickerOpen: (open: boolean) => void;
  pickerCityFilter: string | null;
};

const BranchContext = createContext<BranchContextValue | null>(null);

function isStaffPath(pathname: string) {
  return (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/driver") ||
    pathname.startsWith("/technician") ||
    pathname.startsWith("/subcontractor")
  );
}

function getPosition(): Promise<{ lat: number; lng: number } | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) {
      resolve(null);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => resolve(null),
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
    );
  });
}

export function BranchProvider({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const staffMode = isStaffPath(location.pathname);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(() => {
    try {
      return localStorage.getItem(BRANCH_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [pickerOpen, setPickerOpenState] = useState(false);
  const [pickerCityFilter, setPickerCityFilter] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const regionsQuery = useQuery({
    queryKey: ["service-regions"],
    queryFn: async () => SERVICE_REGIONS.map(regionToBranch),
    staleTime: 60 * 60_000,
    enabled: !staffMode,
  });

  const dbBranchesQuery = useQuery({
    queryKey: ["branches-table"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("branches")
        .select("id, slug, city, name")
        .eq("is_active", true);
      if (error) return [];
      return data || [];
    },
    staleTime: 60_000,
    enabled: !staffMode,
  });

  const ratesQuery = useQuery({
    queryKey: ["branch-delivery-rates"],
    queryFn: async (): Promise<BranchDeliveryRate[]> => {
      const { data, error } = await supabase
        .from("branch_delivery_rates" as any)
        .select("id, branch_id, max_distance_km, fee, sort_order")
        .order("sort_order", { ascending: true });
      if (error) return [];
      return (data || []).map((r: any) => ({
        id: r.id,
        branch_id: r.branch_id,
        max_distance_km: Number(r.max_distance_km),
        fee: Number(r.fee),
        sort_order: r.sort_order ?? 0,
      }));
    },
    staleTime: 60_000,
    enabled: !staffMode,
  });

  const branches = useMemo(() => {
    const regions = regionsQuery.data || SERVICE_REGIONS.map(regionToBranch);
    const dbRows = dbBranchesQuery.data || [];
    return regions.map((b) => {
      const db = dbRows.find(
        (r) => r.slug === b.slug || r.city === b.city || r.name === b.name
      );
      return db ? { ...b, id: db.id } : b;
    });
  }, [regionsQuery.data, dbBranchesQuery.data]);
  const ratesByBranch = useMemo(() => {
    const map: Record<string, BranchDeliveryRate[]> = {};
    for (const r of ratesQuery.data || []) {
      (map[r.branch_id] ||= []).push(r);
    }
    return map;
  }, [ratesQuery.data]);

  const selectBranch = useCallback(
    (branchOrSlug: Branch | string, opts?: { persist?: boolean }) => {
      const branch =
        typeof branchOrSlug === "string"
          ? branches.find((b) => b.slug === branchOrSlug || b.id === branchOrSlug)
          : branchOrSlug;
      if (!branch) return;
      setSelectedSlug(branch.slug);
      if (opts?.persist !== false) {
        try {
          localStorage.setItem(BRANCH_STORAGE_KEY, branch.slug);
        } catch {
          /* ignore */
        }
      }
      setPickerCityFilter(null);
      setPickerOpenState(false);
      const current = searchParams.get("location");
      if (current !== branch.slug) {
        const next = new URLSearchParams(searchParams);
        next.set("location", branch.slug);
        setSearchParams(next, { replace: true });
      }
    },
    [branches, searchParams, setSearchParams]
  );

  const clearBranch = useCallback(() => {
    setSelectedSlug(null);
    try {
      localStorage.removeItem(BRANCH_STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const setPickerOpen = useCallback((open: boolean) => {
    setPickerOpenState(open);
    if (!open) setPickerCityFilter(null);
  }, []);

  const openPicker = useCallback((cityFilter?: string | null) => {
    const filter = typeof cityFilter === "string" ? cityFilter.trim() || null : null;
    setPickerCityFilter(filter);
    setPickerOpenState(true);
  }, []);

  useEffect(() => {
    if (staffMode) {
      setPickerOpenState(false);
      setReady(true);
      return;
    }
    if (regionsQuery.isLoading) return;

    const applySlug = (slug: string) => {
      setSelectedSlug(slug);
      try {
        localStorage.setItem(BRANCH_STORAGE_KEY, slug);
      } catch {
        /* ignore */
      }
      setPickerOpenState(false);
      setReady(true);
    };

    const fromUrl = searchParams.get("location")?.trim();
    if (fromUrl && branches.some((b) => b.slug === fromUrl || b.id === fromUrl)) {
      applySlug(fromUrl);
      return;
    }
    if (selectedSlug && branches.some((b) => b.slug === selectedSlug)) {
      setPickerOpenState(false);
      setReady(true);
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const uid = sessionData.session?.user?.id;
        if (uid) {
          const { data: addrs } = await supabase
            .from("user_addresses")
            .select("lat, lng, is_default")
            .eq("user_id", uid);
          const rows = addrs || [];
          const chosen = rows.find((a) => a.is_default) || rows[0];
          const lat = Number(chosen?.lat);
          const lng = Number(chosen?.lng);
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            const hit = nearestRegion(lat, lng);
            if (!cancelled && hit) {
              applySlug(hit.slug);
              return;
            }
          }
        }
      } catch {
        /* ignore */
      }

      const pos = await getPosition();
      if (!cancelled && pos) {
        const hit = nearestRegion(pos.lat, pos.lng);
        if (hit) {
          applySlug(hit.slug);
          return;
        }
      }
      if (!cancelled) {
        setPickerOpenState(false);
        setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [branches, regionsQuery.isLoading, searchParams, selectedSlug, staffMode]);

  const selectedBranch = useMemo(
    () => branches.find((b) => b.slug === selectedSlug) || null,
    [branches, selectedSlug]
  );

  const value: BranchContextValue = {
    branches,
    ratesByBranch,
    selectedBranch,
    loading: (!staffMode && regionsQuery.isLoading) || !ready,
    needsPicker: false,
    selectBranch,
    clearBranch,
    openPicker,
    pickerOpen: staffMode ? false : pickerOpen,
    setPickerOpen,
    pickerCityFilter,
  };

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
}

export function useBranch() {
  const ctx = useContext(BranchContext);
  if (!ctx) throw new Error("useBranch must be used within BranchProvider");
  return ctx;
}
