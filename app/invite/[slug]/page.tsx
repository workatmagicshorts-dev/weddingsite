import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { defaultInvitationData, isPubliclyVisible } from "@/lib/invitation";
import { TemplateRenderer } from "@/components/invite/TemplateRenderer";
import type { Invitation, InvitationData } from "@/lib/types";

async function getInvitation(slug: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invitations")
    .select("*")
    .eq("slug", slug)
    .in("status", ["published", "review"])
    .single<Invitation>();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const inv = await getInvitation(slug);
  if (!inv) return { title: "Invitation" };
  const d = inv.data as InvitationData;
  return {
    title: `${d.groom?.name} & ${d.bride?.name} — Invitation`,
    description: d.welcomeMessage?.slice(0, 150),
  };
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const inv = await getInvitation(slug);

  if (!inv) {
    return <Unavailable message="This invitation doesn't exist or hasn't been published yet." />;
  }

  const data: InvitationData = {
    ...defaultInvitationData(),
    ...(inv.data as InvitationData),
  };

  const isReview = inv.status === "review";

  // The 30-day auto-private window only applies to live invites, not previews.
  if (!isReview && !isPubliclyVisible(data.eventDate)) {
    return (
      <Unavailable message="This invitation is now private. It automatically turned private 30 days after the event." />
    );
  }

  return (
    <TemplateRenderer
      data={data}
      invitationId={inv.id}
      interactive={!isReview}
      preview={isReview}
    />
  );
}

function Unavailable({ message }: { message: string }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-emerald px-4 text-center text-gold-soft">
      <p className="font-display text-5xl font-semibold">Gathbandhan</p>
      <p className="mt-4 max-w-md text-gold-soft/70">{message}</p>
      <a
        href="/"
        className="mt-8 rounded-full border border-gold/50 px-6 py-2 text-sm hover:bg-emerald-light"
      >
        Create your own invitation
      </a>
    </main>
  );
}
