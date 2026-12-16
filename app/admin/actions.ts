"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { AccessStatus } from "@/lib/types";

async function assertAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not authenticated");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") throw new Error("Not authorized");
  return supabase;
}

export async function setAccess(formData: FormData) {
  const supabase = await assertAdmin();
  const userId = String(formData.get("user_id"));
  const status = String(formData.get("status")) as AccessStatus;

  // Allowed by the "profiles admin update" RLS policy.
  await supabase
    .from("profiles")
    .update({ access_status: status, reviewed_at: new Date().toISOString() })
    .eq("id", userId);

  revalidatePath("/admin");
}
