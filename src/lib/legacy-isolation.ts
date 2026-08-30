/** The Makhdom app is still pointed at Sanam's Supabase project. Never read or write grocery catalog/orders. */
const SANAM_REF = "orfzjequjosvdvvmeiqi";

export function isSharedSanamDatabase(): boolean {
  const id = String(import.meta.env.VITE_SUPABASE_PROJECT_ID || "");
  const url = String(import.meta.env.VITE_SUPABASE_URL || "");
  return id === SANAM_REF || url.includes(SANAM_REF);
}

export function guardLegacyWrite(action = "تعديل هذه البيانات"): void {
  if (isSharedSanamDatabase()) {
    throw new Error(`لا يمكن ${action} على قاعدة سنام المشتركة. اربط مخدوم بمشروع مستقل أولاً.`);
  }
}
