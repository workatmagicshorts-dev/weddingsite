import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import {
  createInvitation,
  deleteInvitation,
  duplicateInvitation,
} from "./actions";
import type { Invitation, Profile, Rsvp } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single<Profile>();

  const isAdmin = profile?.role === "admin";

  return (
    <div className="min-h-screen bg-background">
      <Header
        name={profile?.full_name || user.email || ""}
        isAdmin={isAdmin}
      />

      <main className="mx-auto max-w-5xl px-4 py-10">
        {isAdmin ? (
          <AdminView userId={user.id} supabase={supabase} />
        ) : (
          <CustomerView email={user.email ?? ""} supabase={supabase} />
        )}
      </main>
    </div>
  );
}

function Header({ name, isAdmin }: { name: string; isAdmin: boolean }) {
  return (
    <header className="border-b border-gold-soft bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="font-display text-2xl font-semibold text-emerald">
          Gathbandhan
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="hidden text-foreground/60 sm:inline">{name}</span>
          {isAdmin && (
            <Link href="/admin" className="font-medium text-gold hover:underline">
              Admin
            </Link>
          )}
          <form action={signOut}>
            <button className="rounded-lg border border-gold-soft px-3 py-1.5 font-medium text-emerald hover:bg-background">
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

/* ----------------------------- Admin ----------------------------- */

async function AdminView({
  userId,
  supabase,
}: {
  userId: string;
  supabase: Awaited<ReturnType<typeof createClient>>;
}) {
  const { data: invitations } = await supabase
    .from("invitations")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .returns<Invitation[]>();

  // RSVP counts per invitation
  const ids = (invitations ?? []).map((i) => i.id);
  const counts: Record<string, number> = {};
  if (ids.length) {
    const { data: rsvps } = await supabase
      .from("rsvps")
      .select("invitation_id")
      .in("invitation_id", ids);
    for (const r of rsvps ?? []) {
      counts[r.invitation_id] = (counts[r.invitation_id] ?? 0) + 1;
    }
  }

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-display text-4xl font-semibold text-emerald">
            My Invitations
          </h1>
          <p className="text-foreground/60">
            Create, edit and share invitation webpages.
          </p>
        </div>
        <form action={createInvitation}>
          <button className="rounded-lg bg-gold px-5 py-2.5 font-medium text-emerald shadow-sm transition hover:brightness-105">
            + New Invitation
          </button>
        </form>
      </div>

      {!invitations?.length ? (
        <div className="rounded-2xl border border-dashed border-gold-soft bg-white p-12 text-center">
          <p className="text-foreground/60">
            You haven&apos;t created any invitations yet.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {invitations.map((inv) => (
            <div
              key={inv.id}
              className="rounded-2xl border border-gold-soft bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h2 className="font-display text-xl font-semibold text-emerald">
                    {inv.title}
                  </h2>
                  <p className="text-xs text-foreground/50">
                    {inv.data?.groom?.name} &amp; {inv.data?.bride?.name}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    inv.status === "published"
                      ? "bg-emerald/10 text-emerald"
                      : inv.status === "review"
                        ? "bg-blue-500/10 text-blue-600"
                        : "bg-gold/10 text-gold"
                  }`}
                >
                  {inv.status}
                </span>
              </div>

              <p className="mt-3 text-sm text-foreground/60">
                {counts[inv.id] ?? 0} RSVP
                {(counts[inv.id] ?? 0) === 1 ? "" : "s"}
                {inv.customer_email && (
                  <>
                    {" · "}
                    <span className="text-foreground/50">
                      customer: {inv.customer_email}
                    </span>
                  </>
                )}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                <Link
                  href={`/dashboard/${inv.id}/edit`}
                  className="rounded-lg bg-emerald px-3 py-1.5 font-medium text-white hover:bg-emerald-light"
                >
                  Edit
                </Link>
                {(inv.status === "published" || inv.status === "review") && (
                  <Link
                    href={`/invite/${inv.slug}`}
                    target="_blank"
                    className="rounded-lg border border-gold-soft px-3 py-1.5 font-medium text-emerald hover:bg-background"
                  >
                    {inv.status === "published" ? "View live" : "View preview"}
                  </Link>
                )}
                <form action={duplicateInvitation}>
                  <input type="hidden" name="id" value={inv.id} />
                  <button className="rounded-lg border border-gold-soft px-3 py-1.5 font-medium text-emerald hover:bg-background">
                    Duplicate
                  </button>
                </form>
                <form action={deleteInvitation}>
                  <input type="hidden" name="id" value={inv.id} />
                  <button className="rounded-lg border border-red-200 px-3 py-1.5 font-medium text-red-600 hover:bg-red-50">
                    Delete
                  </button>
                </form>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

/* --------------------------- Customer --------------------------- */

async function CustomerView({
  email,
  supabase,
}: {
  email: string;
  supabase: Awaited<ReturnType<typeof createClient>>;
}) {
  // Only invites assigned to this customer's email (RLS also enforces this).
  const { data: invitations } = email
    ? await supabase
        .from("invitations")
        .select("*")
        .ilike("customer_email", email)
        .order("created_at", { ascending: false })
        .returns<Invitation[]>()
    : { data: [] as Invitation[] };

  const ids = (invitations ?? []).map((i) => i.id);
  const byInvite: Record<string, Rsvp[]> = {};
  if (ids.length) {
    const { data: rsvps } = await supabase
      .from("rsvps")
      .select("*")
      .in("invitation_id", ids)
      .order("created_at", { ascending: false })
      .returns<Rsvp[]>();
    for (const r of rsvps ?? []) {
      (byInvite[r.invitation_id] ??= []).push(r);
    }
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="font-display text-4xl font-semibold text-emerald">
          Your RSVPs
        </h1>
        <p className="text-foreground/60">
          Guest responses for your invitation.
        </p>
      </div>

      {!invitations?.length ? (
        <div className="rounded-2xl border border-dashed border-gold-soft bg-white p-12 text-center">
          <p className="text-foreground/60">
            No invitation is linked to your email yet. Please check with your
            organiser once your invite is ready.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {invitations.map((inv) => (
            <RsvpList key={inv.id} invitation={inv} rsvps={byInvite[inv.id] ?? []} />
          ))}
        </div>
      )}
    </>
  );
}

function RsvpList({
  invitation,
  rsvps,
}: {
  invitation: Invitation;
  rsvps: Rsvp[];
}) {
  const yes = rsvps.filter((r) => r.attending).length;
  return (
    <section className="rounded-2xl border border-gold-soft bg-white p-6 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold text-emerald">
            {invitation.data?.groom?.name} &amp; {invitation.data?.bride?.name}
          </h2>
          <p className="text-xs text-foreground/50">{invitation.title}</p>
        </div>
        <div className="flex gap-2 text-sm">
          <span className="rounded-lg bg-emerald/10 px-3 py-1.5 font-medium text-emerald">
            Attending {yes}
          </span>
          <span className="rounded-lg bg-red-50 px-3 py-1.5 font-medium text-red-600">
            Declined {rsvps.length - yes}
          </span>
        </div>
      </div>

      {!rsvps.length ? (
        <p className="rounded-xl border border-dashed border-gold-soft bg-background px-4 py-8 text-center text-sm text-foreground/60">
          No responses yet.
        </p>
      ) : (
        <div className="space-y-3">
          {rsvps.map((r) => (
            <div
              key={r.id}
              className="rounded-xl border border-gold-soft bg-background p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="font-medium text-emerald">{r.guest_name}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    r.attending
                      ? "bg-emerald/10 text-emerald"
                      : "bg-red-50 text-red-600"
                  }`}
                >
                  {r.attending ? "Attending" : "Declined"}
                </span>
              </div>
              {r.message && (
                <p className="mt-2 text-sm text-foreground/70">
                  &ldquo;{r.message}&rdquo;
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
