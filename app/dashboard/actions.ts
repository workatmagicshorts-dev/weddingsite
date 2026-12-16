"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { defaultInvitationData, slugify } from "@/lib/invitation";
import type { InvitationData } from "@/lib/types";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

/** User asks the admin for access (replaces the payment step). */
export async function requestAccess(formData: FormData) {
  const { supabase, user } = await requireUser();
  const note = String(formData.get("note") || "").trim();

  await supabase
    .from("profiles")
    .update({ request_note: note, access_status: "pending" })
    .eq("id", user.id);

  revalidatePath("/dashboard");
}

export async function createInvitation() {
  const { supabase, user } = await requireUser();

  const data = defaultInvitationData();
  const title = "My Invitation";
  const suffix = Math.random().toString(36).slice(2, 8);

  const { data: row, error } = await supabase
    .from("invitations")
    .insert({
      user_id: user.id,
      slug: slugify(title, suffix),
      title,
      status: "draft",
      data,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  redirect(`/dashboard/${row!.id}/edit`);
}

/**
 * Clone an existing invite — same template and every detail — into a new
 * draft the admin can tweak into a variant. The copy starts unpaid, unassigned
 * and in draft, with its own slug, so it never affects the original.
 */
export async function duplicateInvitation(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id"));

  const { data: src, error: readErr } = await supabase
    .from("invitations")
    .select("title, data")
    .eq("id", id)
    .single<{ title: string; data: InvitationData }>();

  if (readErr || !src) {
    throw new Error(readErr?.message || "Invitation not found");
  }

  const title = `${src.title} (Copy)`;
  const suffix = Math.random().toString(36).slice(2, 8);

  const { data: row, error } = await supabase
    .from("invitations")
    .insert({
      user_id: user.id,
      slug: slugify(title, suffix),
      title,
      status: "draft",
      data: src.data,
    })
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/dashboard");
  redirect(`/dashboard/${row!.id}/edit`);
}

export async function saveInvitation(
  id: string,
  payload: { title: string; data: InvitationData; customerEmail?: string }
) {
  const { supabase } = await requireUser();

  const { error } = await supabase
    .from("invitations")
    .update({
      title: payload.title,
      data: payload.data,
      customer_email: payload.customerEmail?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);

  if (error) return { error: error.message };

  revalidatePath(`/dashboard/${id}/edit`);
  revalidatePath("/dashboard");
  return { error: null };
}

export async function setStatus(
  id: string,
  status: "draft" | "review" | "published",
) {
  const { supabase } = await requireUser();

  // Publishing is gated on payment: an invite can only go live once it's paid.
  if (status === "published") {
    const { data: inv } = await supabase
      .from("invitations")
      .select("paid_at")
      .eq("id", id)
      .single<{ paid_at: string | null }>();
    if (!inv?.paid_at) {
      return { error: "This invitation must be marked paid before publishing." };
    }
  }

  const { error } = await supabase
    .from("invitations")
    .update({ status })
    .eq("id", id);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${id}/edit`);
  return { error: error?.message ?? null };
}

/** Admin toggle: mark an invite paid (unlocks Publish) or clear it. */
export async function setPaid(id: string, paid: boolean) {
  const { supabase } = await requireUser();
  const { error } = await supabase
    .from("invitations")
    .update({ paid_at: paid ? new Date().toISOString() : null })
    .eq("id", id);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/${id}/edit`);
  return { error: error?.message ?? null };
}

export async function deleteInvitation(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("id"));
  await supabase.from("invitations").delete().eq("id", id);
  revalidatePath("/dashboard");
}
