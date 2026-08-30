import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

/** Subcontractor auth — uses store_admin role until subcontractor role is migrated */
export const useSubcontractorAuth = () => {
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/subcontractor/login");
        return;
      }

      const uid = session.user.id;
      setUserId(uid);

      const { data: roles } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", uid);

      const allowed = roles?.some((r) =>
        r.role === "store_admin" || r.role === "site_admin"
      );
      if (!allowed) {
        navigate("/subcontractor/login");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", uid)
        .maybeSingle();

      setCompanyName(profile?.full_name || null);
      setLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange(() => {
      check();
    });

    check();
    return () => subscription.unsubscribe();
  }, [navigate]);

  return { loading, userId, companyName };
};
