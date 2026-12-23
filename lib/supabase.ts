import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const url = process.env.SUPABASE_URL ?? "";
const key = process.env.SUPABASE_PUBLISHABLE_KEY ?? "";

/** True until the two Supabase values are added to .env.local */
export const isDemo = !url || !key;

/** For buyers: no login, only sees what the database rules make public. */
export const publicDb = () => createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

/** For the admin: carries the login cookie. */
export async function adminDb() {
  const jar = await cookies();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          // Pages can't set cookies; proxy.ts refreshes the login instead.
        }
      },
    },
  });
}
