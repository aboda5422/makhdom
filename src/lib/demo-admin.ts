/** Owner credentials for Makhdom admin — demo (isolated) and cloud storefront. */
export const DEMO_ADMIN_EMAIL = "aboda5422@gmail.com";
export const DEMO_ADMIN_PASSWORD = "123456";
export const DEMO_ADMIN_USER_ID = "makhdom-demo-admin";

const SESSION_KEY = "makhdom:demo-admin-session";

export function normalizeAdminLogin(value: string): string {
  return value.trim().toLowerCase();
}

export function isDemoAdminCredentials(emailOrUsername: string, password: string): boolean {
  const login = normalizeAdminLogin(emailOrUsername);
  const emailOk = login === DEMO_ADMIN_EMAIL || login === DEMO_ADMIN_EMAIL.split("@")[0];
  return emailOk && password === DEMO_ADMIN_PASSWORD;
}

export function hasDemoAdminSession(): boolean {
  try {
    return localStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function startDemoAdminSession(): void {
  localStorage.setItem(SESSION_KEY, "1");
}

export function clearDemoAdminSession(): void {
  localStorage.removeItem(SESSION_KEY);
}
