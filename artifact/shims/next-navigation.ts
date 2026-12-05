/** Ersatz für next/navigation auf Basis der #-Adresse. */
import { ausHash, gehe, useHash } from "./route";

export function usePathname(): string {
  return ausHash(useHash()).pfad;
}

export function useSearchParams(): URLSearchParams {
  const { id } = ausHash(useHash());
  return new URLSearchParams(id ? { id } : {});
}

export function useRouter() {
  return { push: gehe, replace: gehe };
}
