import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { setAccess } from "./actions";
import type { Profile } from "@/lib/types";

export default async function AdminPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Middleware already guards /admin, but double-check role here.
  const { data: me } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();
  if (me?.role !== "admin") redirect("/dashboard");

  // The "profiles admin select" RLS policy lets admins read every profile.
  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false })
    .returns<Profile[]>();

  const pending = (profiles ?? []).filter((p) => p.access_status === "pending");
  const others = (profiles ?? []).filter((p) => p.access_status !== "pending");

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-gold-soft bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <Link href="/" className="font-display text-2xl font-semibold text-emerald">
            Gathbandhan <span className="text-sm font-sans text-gold">Admin</span>
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link href="/dashboard" className="font-medium text-emerald hover:underline">
              My dashboard
            </Link>
            <form action={signOut}>
              <button className="rounded-lg border border-gold-soft px-3 py-1.5 font-medium text-emerald hover:bg-background">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="font-display text-4xl font-semibold text-emerald">
          Access Requests
        </h1>
        <p className="mb-8 text-foreground/60">
          Approve users to let them create invitations (this replaces payment).
        </p>

        <section className="mb-10">
          <h2 className="mb-3 font-display text-2xl text-emerald">
            Pending ({pending.length})
          </h2>
          {!pending.length ? (
            <p className="rounded-xl border border-dashed border-gold-soft bg-white p-6 text-center text-foreground/50">
              No pending requests.
            </p>
          ) : (
            <div className="space-y-3">
              {pending.map((p) => (
                <Row key={p.id} p={p} showActions />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-display text-2xl text-emerald">
            All users ({others.length})
          </h2>
          <div className="space-y-3">
            {others.map((p) => (
              <Row key={p.id} p={p} showActions={p.role !== "admin"} />
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function Row({ p, showActions }: { p: Profile; showActions: boolean }) {
  const badge =
    p.role === "admin"
      ? "bg-emerald text-white"
      : p.access_status === "approved"
        ? "bg-emerald/10 text-emerald"
        : p.access_status === "rejected"
          ? "bg-red-50 text-red-600"
          : "bg-gold/10 text-gold";

  return (
    <div className="rounded-xl border border-gold-soft bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-medium text-emerald">
            {p.full_name || "—"}{" "}
            <span className="text-sm font-normal text-foreground/50">
              {p.email}
            </span>
          </p>
          {p.request_note && (
            <p className="mt-1 text-sm text-foreground/60">
              “{p.request_note}”
            </p>
          )}
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${badge}`}>
          {p.role === "admin" ? "admin" : p.access_status}
        </span>
      </div>

      {showActions && (
        <div className="mt-3 flex gap-2">
          {p.access_status !== "approved" && (
            <form action={setAccess}>
              <input type="hidden" name="user_id" value={p.id} />
              <input type="hidden" name="status" value="approved" />
              <button className="rounded-lg bg-emerald px-4 py-1.5 text-sm font-medium text-white hover:bg-emerald-light">
                Approve
              </button>
            </form>
          )}
          {p.access_status !== "rejected" && (
            <form action={setAccess}>
              <input type="hidden" name="user_id" value={p.id} />
              <input type="hidden" name="status" value="rejected" />
              <button className="rounded-lg border border-red-200 px-4 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
                Reject
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
