/** Synthetic email domain so staff can log in with a username. */
export const STAFF_EMAIL_DOMAIN = "staff.makhdom";

export function staffEmailFromUsername(username: string): string {
  const u = username.trim().toLowerCase();
  if (!u) return "";
  if (u.includes("@")) return u;
  return `${u}@${STAFF_EMAIL_DOMAIN}`;
}
