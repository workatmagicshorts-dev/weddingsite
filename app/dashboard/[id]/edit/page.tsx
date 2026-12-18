import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { defaultInvitationData } from "@/lib/invitation";
import { InvitationEditor } from "@/components/InvitationEditor";
import type { Invitation, InvitationData, Rsvp } from "@/lib/types";

export default async function EditPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Editing invites is admin-only. Customers get read-only RSVP access on the
  // dashboard and must never reach the editor.
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single<{ role: string }>();
  if (profile?.role !== "admin") redirect("/dashboard");

  const { data: invitation } = await supabase
    .from("invitations")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single<Invitation>();

  if (!invitation) notFound();

  const { data: rsvps } = await supabase
    .from("rsvps")
    .select("*")
    .eq("invitation_id", id)
    .order("created_at", { ascending: false })
    .returns<Rsvp[]>();

  // Merge persisted data over defaults so older rows gain new fields.
  const data: InvitationData = {
    ...defaultInvitationData(),
    ...(invitation.data as InvitationData),
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-gold-soft bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-emerald hover:underline"
          >
            ← Back to dashboard
          </Link>
          <span className="font-display text-lg font-semibold text-emerald">
            Invitation Editor
          </span>
        </div>
      </header>

      <InvitationEditor
        id={invitation.id}
        initialSlug={invitation.slug}
        initialTitle={invitation.title}
        initialStatus={invitation.status}
        initialPaid={!!invitation.paid_at}
        initialData={data}
        initialCustomerEmail={invitation.customer_email ?? ""}
        rsvps={rsvps ?? []}
      />
    </div>
  );
}
