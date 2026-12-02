import { ACTIVE_STORE_SLUG } from "@/config/store.config";

export const WRONG_STORE_ACCOUNT_ERROR = "Esta conta administrativa pertence a outra loja.";

export function isUserAuthorizedForStore(
  userMetadata: Record<string, unknown> | null | undefined,
  activeSlug: string = ACTIVE_STORE_SLUG,
): boolean {
  if (!userMetadata || typeof userMetadata !== "object") {
    return true;
  }

  const rawRole = userMetadata["role"];
  const role = typeof rawRole === "string" ? rawRole.trim().toLowerCase() : "";
  if (userMetadata["is_super_admin"] === true || role === "super_admin" || role === "superadmin") {
    return true;
  }

  const rawStoreSlug = userMetadata["store_slug"];
  if (typeof rawStoreSlug !== "string") {
    return true;
  }

  const normalizedUserSlug = rawStoreSlug.trim().toLowerCase();
  if (!normalizedUserSlug || normalizedUserSlug === "*") {
    return true;
  }

  return normalizedUserSlug === activeSlug.trim().toLowerCase();
}
