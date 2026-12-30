"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { saveInvitation, setStatus, setPaid } from "@/app/dashboard/actions";
import { TEMPLATES, normalizeSlug } from "@/lib/invitation";
import { TemplateRenderer } from "@/components/invite/TemplateRenderer";
import { UploadField } from "@/components/UploadField";
import { MultiImageField } from "@/components/MultiImageField";
import { FONT_OPTIONS, type TextStyle } from "@/components/invite/StyledText";
import type {
  InvitationData,
  InvitationStatus,
  PreEvent,
  Rsvp,
  TimelineEvent,
  QuizQuestion,
  FundoQuiz,
} from "@/lib/types";

type Tab = "edit" | "preview" | "inbox";

export function InvitationEditor({
  id,
  initialSlug,
  initialTitle,
  initialStatus,
  initialPaid,
  initialData,
  initialCustomerEmail,
  rsvps,
}: {
  id: string;
  initialSlug: string;
  initialTitle: string;
  initialStatus: InvitationStatus;
  initialPaid: boolean;
  initialData: InvitationData;
  initialCustomerEmail: string;
  rsvps: Rsvp[];
}) {
  const [title, setTitle] = useState(initialTitle);
  const [slug, setSlug] = useState(initialSlug);
  const [data, setData] = useState<InvitationData>(initialData);
  const [customerEmail, setCustomerEmail] = useState(initialCustomerEmail);
  const [status, setLocalStatus] = useState<InvitationStatus>(initialStatus);
  const [paid, setLocalPaid] = useState(initialPaid);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<Tab>("edit");
  const [saved, setSaved] = useState<"idle" | "saving" | "done">("idle");
  const [pending, startTransition] = useTransition();

  function set<K extends keyof InvitationData>(key: K, value: InvitationData[K]) {
    setData((d) => ({ ...d, [key]: value }));
  }

  function save() {
    setSaved("saving");
    setNote("");
    startTransition(async () => {
      const res = await saveInvitation(id, { title, data, customerEmail, slug });
      if (res?.error) {
        setSaved("idle");
        setNote(res.error);
        return;
      }
      setSaved("done");
      setTimeout(() => setSaved("idle"), 2000);
    });
  }

  function changeStatus(next: InvitationStatus) {
    setNote("");
    startTransition(async () => {
      const saveRes = await saveInvitation(id, { title, data, customerEmail, slug });
      if (saveRes?.error) {
        setNote(saveRes.error);
        return;
      }
      const res = await setStatus(id, next);
      if (res?.error) {
        setNote(res.error);
        return;
      }
      setLocalStatus(next);
    });
  }

  function togglePaid() {
    const next = !paid;
    setNote("");
    startTransition(async () => {
      const res = await setPaid(id, next);
      if (res?.error) {
        setNote(res.error);
        return;
      }
      setLocalPaid(next);
    });
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const publicUrl = `${origin}/invite/${slug}`;

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(publicUrl);
      setNote("Link copied ✓");
      setTimeout(() => setNote(""), 2000);
    } catch {
      setNote(publicUrl);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      {/* Toolbar */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 rounded-lg border border-gold-soft bg-white px-4 py-2 font-display text-xl text-emerald outline-none focus:border-gold"
        />
        <button
          onClick={save}
          disabled={pending}
          className="rounded-lg bg-emerald px-5 py-2 font-medium text-white hover:bg-emerald-light disabled:opacity-60"
        >
          {saved === "saving" ? "Saving…" : saved === "done" ? "Saved ✓" : "Save"}
        </button>

        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
            status === "published"
              ? "bg-emerald/10 text-emerald"
              : status === "review"
                ? "bg-blue-500/10 text-blue-600"
                : "bg-gold/10 text-gold"
          }`}
        >
          {status}
        </span>
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
            paid ? "bg-emerald/10 text-emerald" : "bg-foreground/10 text-foreground/50"
          }`}
        >
          {paid ? "paid ✓" : "unpaid"}
        </span>
      </div>

      {/* Publishing controls */}
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {status !== "review" && (
          <button
            onClick={() => changeStatus("review")}
            disabled={pending}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:brightness-110 disabled:opacity-60"
          >
            {status === "published" ? "Switch to review" : "Share for review"}
          </button>
        )}

        <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-gold-soft bg-white px-4 py-2 text-sm font-medium text-emerald">
          <input
            type="checkbox"
            checked={paid}
            disabled={pending}
            onChange={togglePaid}
            className="h-4 w-4 accent-emerald"
          />
          Mark paid
        </label>

        {status === "published" ? (
          <button
            onClick={() => changeStatus("review")}
            disabled={pending}
            className="rounded-lg border border-gold-soft px-4 py-2 text-sm font-medium text-emerald hover:bg-background disabled:opacity-60"
          >
            Unpublish
          </button>
        ) : (
          <button
            onClick={() => changeStatus("published")}
            disabled={pending || !paid}
            title={paid ? "" : "Mark the invite paid before publishing"}
            className="rounded-lg bg-gold px-5 py-2 text-sm font-medium text-emerald hover:brightness-105 disabled:opacity-50"
          >
            Publish
          </button>
        )}

        {note && (
          <span className="text-sm font-medium text-emerald">{note}</span>
        )}
      </div>

      {(status === "published" || status === "review") && (
        <div className="mb-6 flex flex-wrap items-center gap-2 rounded-lg bg-emerald/5 px-4 py-3 text-sm">
          <span className="text-emerald">
            {status === "published" ? "🔗 Live at:" : "🔒 Review link:"}
          </span>
          <a
            href={`/invite/${slug}`}
            target="_blank"
            className="font-medium text-gold hover:underline"
          >
            {publicUrl}
          </a>
          <button
            onClick={copyLink}
            className="rounded border border-gold-soft px-2 py-0.5 text-xs font-medium text-emerald hover:bg-background"
          >
            Copy
          </button>
          {status === "review" && (
            <span className="text-xs text-foreground/50">
              Customer sees a watermarked preview; RSVP is locked until you publish.
            </span>
          )}
        </div>
      )}

      {/* Custom invite link (slug) */}
      <div className="mb-6 rounded-lg border border-gold-soft bg-white px-4 py-3">
        <label className="mb-1 block text-sm font-medium text-emerald">
          Invite link
        </label>
        <div className="flex flex-wrap items-center gap-1">
          <span className="text-sm text-foreground/50">
            {origin}/invite/
          </span>
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            onBlur={() => setSlug((s) => normalizeSlug(s))}
            placeholder="anmol-weds-swati"
            className="min-w-[200px] flex-1 rounded-lg border border-gold-soft bg-background px-3 py-1.5 text-sm outline-none focus:border-gold"
          />
        </div>
        <span className="mt-1 block text-xs text-foreground/50">
          Choose your own link (letters, numbers and dashes). Must be unique.
          Remember to Save. Changing it breaks any previously shared link.
        </span>
      </div>

      {/* Customer access — the email that gets read-only RSVP access */}
      <div className="mb-6 flex flex-wrap items-center gap-3 rounded-lg border border-gold-soft bg-white px-4 py-3">
        <label className="text-sm font-medium text-emerald">
          Customer email
        </label>
        <input
          type="email"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          placeholder="couple@example.com"
          className="min-w-[220px] flex-1 rounded-lg border border-gold-soft bg-background px-3 py-2 text-sm outline-none focus:border-gold"
        />
        <span className="text-xs text-foreground/50">
          This person can sign in to see this invite&apos;s RSVPs (read-only). Leave blank for none. Remember to Save.
        </span>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-lg border border-gold-soft bg-white p-1 text-sm">
        {(["edit", "preview", "inbox"] as Tab[]).map((tb) => (
          <button
            key={tb}
            onClick={() => setTab(tb)}
            className={`flex-1 rounded-md px-3 py-2 font-medium capitalize transition ${
              tab === tb
                ? "bg-emerald text-white"
                : "text-emerald hover:bg-background"
            }`}
          >
            {tb === "inbox" ? `Inbox (${rsvps.length})` : tb}
          </button>
        ))}
      </div>

      {tab === "edit" && (
        <EditForm data={data} set={set} setData={setData} />
      )}

      {tab === "preview" && (
        <div className="overflow-hidden rounded-2xl border border-gold-soft shadow-lg">
          <TemplateRenderer data={data} interactive={false} stage={false} />
        </div>
      )}

      {tab === "inbox" && <Inbox rsvps={rsvps} />}
    </div>
  );
}

/* ----------------------------- Edit form ----------------------------- */

function EditForm({
  data,
  set,
  setData,
}: {
  data: InvitationData;
  set: <K extends keyof InvitationData>(k: K, v: InvitationData[K]) => void;
  setData: React.Dispatch<React.SetStateAction<InvitationData>>;
}) {
  const [section, setSection] = useState("template");

  // ---- Fundo Template quiz editing ----
  function setQuizField<K extends keyof FundoQuiz>(key: K, value: FundoQuiz[K]) {
    setData((d) => ({ ...d, fundoQuiz: { ...(d.fundoQuiz ?? {}), [key]: value } }));
  }
  function setQuestions(fn: (qs: QuizQuestion[]) => QuizQuestion[]) {
    setData((d) => {
      const quiz = d.fundoQuiz ?? {};
      return { ...d, fundoQuiz: { ...quiz, questions: fn(quiz.questions ?? []) } };
    });
  }
  const updateQuestion = (qi: number, patch: Partial<QuizQuestion>) =>
    setQuestions((qs) => qs.map((q, i) => (i === qi ? { ...q, ...patch } : q)));
  const updateOption = (qi: number, oi: number, v: string) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === qi
          ? { ...q, options: q.options.map((o, j) => (j === oi ? v : o)) }
          : q,
      ),
    );
  const updateReject = (qi: number, oi: number, v: string) =>
    setQuestions((qs) =>
      qs.map((q, i) => {
        if (i !== qi) return q;
        const rejects = [...(q.rejects ?? [])];
        while (rejects.length < q.options.length) rejects.push("");
        rejects[oi] = v;
        return { ...q, rejects };
      }),
    );
  const addOption = (qi: number) =>
    setQuestions((qs) =>
      qs.map((q, i) =>
        i === qi
          ? { ...q, options: [...q.options, ""], rejects: [...(q.rejects ?? []), ""] }
          : q,
      ),
    );
  const removeOption = (qi: number, oi: number) =>
    setQuestions((qs) =>
      qs.map((q, i) => {
        if (i !== qi) return q;
        const options = q.options.filter((_, j) => j !== oi);
        const rejects = (q.rejects ?? []).filter((_, j) => j !== oi);
        let correct = q.correct;
        if (correct === oi) correct = 0;
        else if (correct > oi) correct -= 1;
        return { ...q, options, rejects, correct };
      }),
    );
  const addQuestion = () =>
    setQuestions((qs) => [
      ...qs,
      { question: "", options: ["", ""], correct: 0, rejects: ["", ""] },
    ]);
  const removeQuestion = (qi: number) =>
    setQuestions((qs) => qs.filter((_, i) => i !== qi));

  const sections: { id: string; label: string; icon: string; content: React.ReactNode }[] = [
    {
      id: "template",
      label: "Template",
      icon: "🎨",
      content: (
    <>
      <Group title="Template">
        <div className="grid gap-3 sm:grid-cols-2">
          {TEMPLATES.map((tpl) => {
            const active = data.template === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => set("template", tpl.id)}
                className={`rounded-xl border p-4 text-left transition ${
                  active
                    ? "border-gold bg-gold/10 ring-2 ring-gold/30"
                    : "border-gold-soft hover:bg-background"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-semibold text-emerald">
                    {tpl.name}
                  </span>
                  {active && (
                    <span className="text-xs font-medium text-gold">Selected</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-foreground/60">{tpl.tagline}</p>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-foreground/50">
          Switch templates anytime — your details carry over. Use the{" "}
          <strong>Preview</strong> tab to see the result.
        </p>
      </Group>
    </>
      ),
    },
    {
      id: "cover",
      label: "Opening cover",
      icon: "🚪",
      content: (
    <>
      <Group title="Opening cover">
        <Field label="'Tap to open' text">
          <Input
            value={data.coverText ?? ""}
            onChange={(v) => set("coverText", v)}
            placeholder="Tap to Open"
          />
          <TextStyleControls
            value={data.fieldStyles?.coverText}
            onChange={(sv) => setFieldStyle(setData, "coverText", sv)}
          />
        </Field>
        <Field label="Cover sub-text (optional — shown below the main text)">
          <Input
            value={data.coverSubtext ?? ""}
            onChange={(v) => set("coverSubtext", v)}
            placeholder="e.g. names, date, or a short line"
          />
          <TextStyleControls
            value={data.fieldStyles?.coverSubtext}
            onChange={(sv) => setFieldStyle(setData, "coverSubtext", sv)}
          />
        </Field>
        <UploadField
          kind="image"
          label="Cover background image (optional — leave blank for the default design)"
          value={data.coverImage ?? ""}
          onChange={(v) => set("coverImage", v)}
        />
        {["punjabi-virasat", "royal-heritage"].includes(data.template) && (
          <>
            <UploadField
              kind="image"
              label="Couple logo inside the cover (optional — shown above the 'Wedding Invitation' text)"
              value={data.coverLogo ?? ""}
              onChange={(v) => set("coverLogo", v)}
            />
            {data.coverLogo && (
              <Field label={`Logo size — ${data.coverLogoSize || 96}px`}>
                <input
                  type="range"
                  min={48}
                  max={220}
                  step={4}
                  value={data.coverLogoSize || 96}
                  onChange={(e) => set("coverLogoSize", Number(e.target.value))}
                  className="w-full accent-gold"
                />
              </Field>
            )}
          </>
        )}
      </Group>

      {data.template === "fundo" && (
        <>
          <Group title="Fundo — hero & reveal">
            <Field label="Couple tagline (italic line under the names)">
              <Textarea
                value={data.fundoTagline ?? ""}
                onChange={(v) => set("fundoTagline", v)}
              />
            </Field>
            <UploadField
              kind="image"
              label="Monogram image (optional — shown on the hero & footer)"
              value={data.fundoMonogram ?? ""}
              onChange={(v) => set("fundoMonogram", v)}
            />
            <Field label="Opening question (on the intro gate)">
              <Input
                value={data.fundoQuiz?.introLine ?? ""}
                onChange={(v) => setQuizField("introLine", v)}
                placeholder="Want to come to our wedding?"
              />
            </Field>
            <Field label="'You passed' title">
              <Input
                value={data.fundoQuiz?.passTitle ?? ""}
                onChange={(v) => setQuizField("passTitle", v)}
                placeholder="You passed!"
              />
            </Field>
            <Field label="'You passed' script line">
              <Input
                value={data.fundoQuiz?.passScript ?? ""}
                onChange={(v) => setQuizField("passScript", v)}
                placeholder="You're officially invited."
              />
            </Field>
            <Field label="'You passed' message">
              <Textarea
                value={data.fundoQuiz?.passMessage ?? ""}
                onChange={(v) => setQuizField("passMessage", v)}
              />
            </Field>
          </Group>

          <Group title="Fundo — guest-list quiz">
            <p className="-mt-2 text-xs text-foreground/50">
              Guests pick the right answer to advance. Use the ● to mark the
              correct option; the witty line under each wrong option shows when a
              guest picks it. Leave the quiz empty to skip straight to the invite.
            </p>
            {(data.fundoQuiz?.questions ?? []).map((q, qi) => (
              <div
                key={qi}
                className="space-y-3 rounded-lg border border-gold/30 bg-cream/40 p-3"
              >
                <Field label={`Question ${qi + 1}`}>
                  <Input
                    value={q.question}
                    onChange={(v) => updateQuestion(qi, { question: v })}
                    placeholder="e.g. What are you bringing to the dance floor?"
                  />
                </Field>
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-start gap-2">
                    <label
                      className="mt-2.5 flex shrink-0 items-center"
                      title="Mark as the correct answer"
                    >
                      <input
                        type="radio"
                        name={`fundo-correct-${qi}`}
                        checked={q.correct === oi}
                        onChange={() => updateQuestion(qi, { correct: oi })}
                        className="h-4 w-4 accent-gold"
                      />
                    </label>
                    <div className="flex-1 space-y-1">
                      <Input
                        value={opt}
                        onChange={(v) => updateOption(qi, oi, v)}
                        placeholder={`Option ${oi + 1}`}
                      />
                      {q.correct !== oi && (
                        <Input
                          value={q.rejects?.[oi] ?? ""}
                          onChange={(v) => updateReject(qi, oi, v)}
                          placeholder="Reply shown if this (wrong) answer is picked"
                        />
                      )}
                    </div>
                    {q.options.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removeOption(qi, oi)}
                        className="mt-1.5 shrink-0 rounded px-2 py-1 text-xs text-maroon hover:bg-maroon/10"
                        aria-label="Remove option"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                ))}
                <div className="flex items-center justify-between">
                  {q.options.length < 4 ? (
                    <button
                      type="button"
                      onClick={() => addOption(qi)}
                      className="text-xs font-medium text-emerald hover:underline"
                    >
                      + Add option
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => removeQuestion(qi)}
                    className="text-xs font-medium text-maroon hover:underline"
                  >
                    Remove question
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addQuestion}
              className="rounded-md border border-gold/40 px-3 py-2 text-sm font-medium text-emerald hover:bg-gold/10"
            >
              + Add question
            </button>
          </Group>
        </>
      )}
    </>
      ),
    },
    {
      id: "couple",
      label: "Couple & front page",
      icon: "💍",
      content: (
    <>
      {data.template === "punjabi-virasat" && (
        <Group title="Front page image (optional)">
          <UploadField
            kind="image"
            label="Full-width image to replace the couple & front page"
            value={data.preCoupleImage ?? ""}
            onChange={(v) => set("preCoupleImage", v)}
          />
          <p className="text-xs text-foreground/50">
            When set, this full-width image is shown instead of the framed
            couple &amp; front page. Leave blank to show the couple page.
          </p>
        </Group>
      )}
      {data.template === "punjabi-traditional" && (
        <Group title="Image before the couple page (optional)">
          <UploadField
            kind="image"
            label="Image shown just before the couple & parent page"
            value={data.preCoupleImage ?? ""}
            onChange={(v) => set("preCoupleImage", v)}
          />
          <p className="text-xs text-foreground/50">
            A full-width photo. Leave blank to hide it.
          </p>
          <Field label="Text below the image (optional)">
            <Textarea
              value={data.preCoupleImageText ?? ""}
              onChange={(v) => set("preCoupleImageText", v)}
              placeholder="A short line or message to show under the image"
            />
            <TextStyleControls
              value={data.fieldStyles?.preCoupleImageText}
              onChange={(sv) => setFieldStyle(setData, "preCoupleImageText", sv)}
            />
          </Field>
        </Group>
      )}
      <Group title="Headline">
        <Field label="Heading">
          <Input value={data.heading} onChange={(v) => set("heading", v)} />
        </Field>
        <Field label="Event date & time">
          <input
            type="datetime-local"
            value={data.eventDate}
            onChange={(e) => set("eventDate", e.target.value)}
            className={inputCls}
          />
        </Field>
      </Group>

      <Group title="Couple">
        {["punjabi-traditional", "punjabi-virasat", "royal-heritage", "sky-blossom", "shiv-parvati"].includes(
          data.template,
        ) && (
          <Field label="Who comes first on the invite?">
            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  name="brideFirst"
                  checked={!data.brideFirst}
                  onChange={() => set("brideFirst", false)}
                  className="h-4 w-4 accent-gold"
                />
                Groom first
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
                <input
                  type="radio"
                  name="brideFirst"
                  checked={!!data.brideFirst}
                  onChange={() => set("brideFirst", true)}
                  className="h-4 w-4 accent-gold"
                />
                Bride first
              </label>
            </div>
          </Field>
        )}
        <PersonFields
          label="Groom"
          person={data.groom}
          onChange={(p) => set("groom", p)}
          nameStyle={data.fieldStyles?.["groom.name"]}
          onNameStyleChange={(sv) => setFieldStyle(setData, "groom.name", sv)}
        />
        <PersonFields
          label="Bride"
          person={data.bride}
          onChange={(p) => set("bride", p)}
          nameStyle={data.fieldStyles?.["bride.name"]}
          onNameStyleChange={(sv) => setFieldStyle(setData, "bride.name", sv)}
        />
      </Group>

      <Group title="Front page (Punjabi Virasat / Traditional)">
        <Field label="Top symbol">
          <div className="flex flex-wrap gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={(data.heroSymbol ?? "onkar") === "onkar"}
                onChange={() =>
                  set(
                    "heroSymbol",
                    (data.heroSymbol ?? "onkar") === "onkar" ? "none" : "onkar"
                  )
                }
              />
              <span className="text-xl" lang="pa">ੴ</span> Ik Onkar
            </label>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={data.heroSymbol === "ganesh"}
                onChange={() =>
                  set(
                    "heroSymbol",
                    data.heroSymbol === "ganesh" ? "none" : "ganesh"
                  )
                }
              />
              <span className="text-xl" lang="hi">ॐ</span> Ganesh
            </label>
          </div>
        </Field>
        {data.heroSymbol === "ganesh" && (
          <div className="space-y-2">
            <UploadField
              kind="image"
              label="Ganesha icon image"
              value={data.ganeshImage ?? ""}
              onChange={(v) => set("ganeshImage", v)}
            />
            <p className="text-xs text-foreground/50">
              Shown at the top of the front page. A transparent PNG works best.
              Leave blank to show ॐ instead.
            </p>
            {data.ganeshImage && (
              <Field label="Ganesha icon size">
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={2}
                    max={12}
                    step={0.5}
                    value={data.ganeshSize ?? 5}
                    onChange={(e) => set("ganeshSize", Number(e.target.value))}
                    className="flex-1 accent-emerald"
                  />
                  <span className="w-12 text-right text-sm tabular-nums text-foreground/70">
                    {(data.ganeshSize ?? 5).toFixed(1)}
                  </span>
                  {data.ganeshSize != null && data.ganeshSize !== 5 && (
                    <button
                      type="button"
                      onClick={() => set("ganeshSize", 5)}
                      className="text-xs text-emerald underline"
                    >
                      reset
                    </button>
                  )}
                </div>
              </Field>
            )}
          </div>
        )}
        <Field label="Line spacing">
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={data.heroSpacing ?? 1}
              onChange={(e) => set("heroSpacing", Number(e.target.value))}
              className="flex-1 accent-emerald"
            />
            <span className="w-10 text-right text-sm tabular-nums text-foreground/70">
              {(data.heroSpacing ?? 1).toFixed(1)}×
            </span>
            {data.heroSpacing != null && data.heroSpacing !== 1 && (
              <button
                type="button"
                onClick={() => set("heroSpacing", 1)}
                className="text-xs text-emerald underline"
              >
                reset
              </button>
            )}
          </div>
          <p className="text-xs text-foreground/50">
            Controls the vertical gaps between the front-page blocks (symbol,
            blessings, names, etc.).
          </p>
        </Field>
        <Field label="Shabad / opening verse (shown under the top symbol — leave blank to hide)">
          <Textarea
            value={data.shabad ?? ""}
            onChange={(v) => set("shabad", v)}
            placeholder="Paste your shabad / opening verse here"
          />
          <TextStyleControls
            value={data.fieldStyles?.shabad}
            onChange={(sv) => setFieldStyle(setData, "shabad", sv)}
          />
        </Field>
        <Field label="Blessing label">
          <Input
            value={data.blessingLabel ?? ""}
            onChange={(v) => set("blessingLabel", v)}
            placeholder="With the blessings of grandparents"
          />
        </Field>
        <Field label="Grandparents / elders (shown under the blessing label — leave blank to hide)">
          <Textarea
            value={data.grandparents ?? ""}
            onChange={(v) => set("grandparents", v)}
            placeholder="Names of grandparents or elders"
          />
          <TextStyleControls
            value={data.fieldStyles?.grandparents}
            onChange={(sv) => setFieldStyle(setData, "grandparents", sv)}
          />
        </Field>
        <Field label="Invitation line">
          <Input
            value={data.inviteLine ?? ""}
            onChange={(v) => set("inviteLine", v)}
            placeholder="We cordially invite you to the"
          />
        </Field>
        <Field label="Celebration title">
          <Input
            value={data.celebrationTitle ?? ""}
            onChange={(v) => set("celebrationTitle", v)}
            placeholder="Wedding Celebrations"
          />
        </Field>
        <Field label="Connector between the two names">
          <Input
            value={data.withLabel ?? ""}
            onChange={(v) => set("withLabel", v)}
            placeholder="with"
          />
        </Field>
      </Group>
    </>
      ),
    },
    {
      id: "media",
      label: "Welcome & media",
      icon: "🖼️",
      content: (
    <>
      <Group title="Welcome message">
        <Textarea
          value={data.welcomeMessage}
          onChange={(v) => set("welcomeMessage", v)}
        />
        <TextStyleControls
          value={data.fieldStyles?.welcomeMessage}
          onChange={(sv) => setFieldStyle(setData, "welcomeMessage", sv)}
        />
      </Group>

      <Group title="Media (upload a file or paste a URL)">
        <UploadField
          kind="image"
          label="Hero background image"
          value={data.heroImage}
          onChange={(v) => set("heroImage", v)}
        />
        <UploadField
          kind="audio"
          label="Background music"
          value={data.backgroundMusic}
          onChange={(v) => set("backgroundMusic", v)}
        />
        <UploadField
          kind="video"
          label="Intro reveal video (plays on open — shown on Sky Blossom, Punjabi Traditional & Shiv Parwati)"
          value={data.introVideo ?? ""}
          onChange={(v) => set("introVideo", v)}
        />
        {data.template === "punjabi-traditional" && (
          <label className="flex items-center gap-2 text-sm font-medium text-emerald">
            <input
              type="checkbox"
              checked={!!data.openWithVideo}
              onChange={(e) => set("openWithVideo", e.target.checked)}
              className="h-4 w-4 accent-gold"
              disabled={!data.introVideo}
            />
            Open with the intro video instead of the curtain reveal
            {!data.introVideo && (
              <span className="text-xs font-normal text-foreground/50">
                (upload a video above first)
              </span>
            )}
          </label>
        )}
      </Group>

      <Group title="Section backgrounds (optional — upload designed artwork)">
        <p className="-mt-2 text-xs text-foreground/50">
          Upload your own (or royalty-free / licensed) images to sit behind the
          content, with an automatic readability overlay.
        </p>
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-emerald">
            Page background colour
          </label>
          <input
            type="color"
            value={data.themeBg || "#F1EAD9"}
            onChange={(v) => set("themeBg", v.target.value)}
            className="h-9 w-12 cursor-pointer rounded border border-gold-soft bg-white"
            aria-label="Page background colour"
          />
          <span className="text-xs text-foreground/50">
            {data.themeBg || "template default (cream)"}
          </span>
          {data.themeBg && (
            <button
              type="button"
              onClick={() => set("themeBg", "")}
              className="text-xs font-medium text-gold hover:underline"
            >
              Reset
            </button>
          )}
        </div>
        <p className="-mt-1 text-xs text-foreground/50">
          Sets the colour behind the whole invite. Ignored if you upload a body
          background image below.
        </p>
        <UploadField
          kind="image"
          label="Hero background"
          value={data.backgrounds?.hero ?? ""}
          onChange={(v) =>
            setData((d) => ({ ...d, backgrounds: { ...d.backgrounds, hero: v } }))
          }
        />
        <UploadField
          kind="image"
          label="Body / page background (behind all sections)"
          value={data.backgrounds?.body ?? ""}
          onChange={(v) =>
            setData((d) => ({ ...d, backgrounds: { ...d.backgrounds, body: v } }))
          }
        />
        <UploadField
          kind="image"
          label="Footer background"
          value={data.backgrounds?.footer ?? ""}
          onChange={(v) =>
            setData((d) => ({ ...d, backgrounds: { ...d.backgrounds, footer: v } }))
          }
        />
      </Group>

      <Group title="Photo slideshow">
        <p className="-mt-2 text-xs text-foreground/50">
          Add your photos — they appear as an auto-rotating gallery (shown on
          templates that support it, like Sky Blossom).
        </p>
        <MultiImageField
          label="Slideshow photos"
          values={data.slideshow ?? []}
          onChange={(urls) => set("slideshow", urls)}
        />
      </Group>
    </>
      ),
    },
    {
      id: "venue",
      label: "Venue & attire",
      icon: "📍",
      content: (
    <>
      <Group title="Venue">
        <label className="flex items-center gap-2 text-sm font-medium text-emerald">
          <input
            type="checkbox"
            checked={data.sections.venue !== false}
            onChange={(e) =>
              setData((d) => ({
                ...d,
                sections: { ...d.sections, venue: e.target.checked },
              }))
            }
            className="h-4 w-4 accent-gold"
          />
          Show the venue section on the invite
        </label>
        <Field label="Name">
          <Input
            value={data.venue.name}
            onChange={(v) => set("venue", { ...data.venue, name: v })}
          />
        </Field>
        <Field label="Address">
          <Input
            value={data.venue.address}
            onChange={(v) => set("venue", { ...data.venue, address: v })}
          />
        </Field>
        <Field label="Google Maps URL">
          <Input
            value={data.venue.mapsUrl}
            onChange={(v) => set("venue", { ...data.venue, mapsUrl: v })}
          />
        </Field>
      </Group>

      <Group title="Dress code">
        <Field label="Women">
          <Input
            value={data.dressCode.women}
            onChange={(v) => set("dressCode", { ...data.dressCode, women: v })}
          />
        </Field>
        <Field label="Men">
          <Input
            value={data.dressCode.men}
            onChange={(v) => set("dressCode", { ...data.dressCode, men: v })}
          />
        </Field>
      </Group>
    </>
      ),
    },
    {
      id: "program",
      label: "Program & logistics",
      icon: "🗓️",
      content: (
    <>
      <TimelineEditor
        events={data.mainEvents}
        onChange={(evs) => set("mainEvents", evs)}
        onReorder={(from, to) => reorderMainEvents(setData, from, to)}
        fieldStyles={data.fieldStyles}
        onFieldStyle={(key, sv) => setFieldStyle(setData, key, sv)}
      />

      <PreEventEditor
        events={data.preEvents}
        onChange={(evs) => set("preEvents", evs)}
      />

      <Group title="Additional info">
        <Field label="Transportation">
          <Textarea
            value={data.transportation}
            onChange={(v) => set("transportation", v)}
          />
        </Field>
        <Field label="Accommodation">
          <Textarea
            value={data.accommodation}
            onChange={(v) => set("accommodation", v)}
          />
        </Field>
        <Field label="Gifts">
          <Textarea value={data.gifts} onChange={(v) => set("gifts", v)} />
        </Field>
      </Group>
    </>
      ),
    },
    {
      id: "closing",
      label: "RSVP & footer",
      icon: "✉️",
      content: (
    <>
      {data.template === "punjabi-traditional" && (
        <Group title="Showcase image (optional)">
          <UploadField
            kind="image"
            label="Image shown just before RSVP & footer"
            value={data.showcaseImage ?? ""}
            onChange={(v) => set("showcaseImage", v)}
          />
          <p className="text-xs text-foreground/50">
            A full-width photo with no text, like a function card. Leave blank
            to hide the section.
          </p>
        </Group>
      )}

      <Group title="RSVP section">
        <Field label="RSVP heading">
          <Input
            value={data.rsvpHeading ?? ""}
            onChange={(v) => set("rsvpHeading", v)}
            placeholder="RSVP"
          />
          <TextStyleControls
            value={data.fieldStyles?.rsvpHeading}
            onChange={(sv) => setFieldStyle(setData, "rsvpHeading", sv)}
          />
        </Field>
        <Field label="RSVP intro message (optional)">
          <Textarea
            value={data.rsvpIntro ?? ""}
            onChange={(v) => set("rsvpIntro", v)}
          />
          <TextStyleControls
            value={data.fieldStyles?.rsvpIntro}
            onChange={(sv) => setFieldStyle(setData, "rsvpIntro", sv)}
          />
        </Field>
        {["punjabi-traditional", "shiv-parvati"].includes(data.template) && (
          <label className="flex items-center gap-2 text-sm font-medium text-emerald">
            <input
              type="checkbox"
              checked={!!data.hideRsvpForm}
              onChange={(e) => set("hideRsvpForm", e.target.checked)}
              className="h-4 w-4 accent-gold"
            />
            Hide the yes/no RSVP form (keep just the heading & message)
          </label>
        )}
        <p className="text-xs text-foreground/50">
          Shown above the RSVP form. Turn the whole RSVP section on/off in the{" "}
          <strong>Sections</strong> group below.
          {["punjabi-traditional", "shiv-parvati"].includes(data.template) && (
            <>
              {" "}
              Tick the box above to hide only the yes/no form and show just your
              heading &amp; message — handy for listing a host&apos;s name and
              number instead.
            </>
          )}
        </p>
      </Group>

      <Group title="Footer (closing section)">
        <Field label="Eyebrow label (small text above the heading)">
          <Input
            value={data.footerEyebrow ?? ""}
            onChange={(v) => set("footerEyebrow", v)}
            placeholder="With Love"
          />
          <TextStyleControls
            value={data.fieldStyles?.footerEyebrow}
            onChange={(sv) => setFieldStyle(setData, "footerEyebrow", sv)}
          />
        </Field>
        <Field label="Closing heading">
          <Input
            value={data.footerHeading ?? ""}
            onChange={(v) => set("footerHeading", v)}
            placeholder="See you at the wedding"
          />
          <TextStyleControls
            value={data.fieldStyles?.footerHeading}
            onChange={(sv) => setFieldStyle(setData, "footerHeading", sv)}
          />
        </Field>
        <Field label="Closing message">
          <Input
            value={data.closingMessage ?? ""}
            onChange={(v) => set("closingMessage", v)}
            placeholder="Thank you for being part of our story…"
          />
          <TextStyleControls
            value={data.fieldStyles?.closingMessage}
            onChange={(sv) => setFieldStyle(setData, "closingMessage", sv)}
          />
        </Field>
        <Field label="Second line (optional — e.g. a Punjabi note)">
          <Input
            value={data.footerSecondary ?? ""}
            onChange={(v) => set("footerSecondary", v)}
            placeholder="Tuhade bina eh khushiyan adhooriyan ne — zaroor aana."
          />
          <TextStyleControls
            value={data.fieldStyles?.footerSecondary}
            onChange={(sv) => setFieldStyle(setData, "footerSecondary", sv)}
          />
        </Field>
        <Field label="Closing note (optional — shown under the date)">
          <Input
            value={data.footerNote ?? ""}
            onChange={(v) => set("footerNote", v)}
            placeholder="With love, from both our families."
          />
          <TextStyleControls
            value={data.fieldStyles?.footerNote}
            onChange={(sv) => setFieldStyle(setData, "footerNote", sv)}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium text-emerald">
          <input
            type="checkbox"
            checked={!!data.footerHideDate}
            onChange={(e) => set("footerHideDate", e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Hide the date line (07 • 02 • 2027)
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-emerald">
          <input
            type="checkbox"
            checked={!!data.footerHideNames}
            onChange={(e) => set("footerHideNames", e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Hide the bride &amp; groom names in the closing
        </label>
        <label className="flex items-center gap-2 text-sm font-medium text-emerald">
          <input
            type="checkbox"
            checked={!!data.footerPlain}
            onChange={(e) => set("footerPlain", e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Hide the closing backdrop (use a plain background)
        </label>
        <Field label="Credit line (shown at the very bottom)">
          <Input
            value={data.creditText ?? ""}
            onChange={(v) => set("creditText", v)}
            placeholder="Created by Gathbandhan"
          />
        </Field>
        <Field label="Instagram link (makes the credit line tappable)">
          <Input
            value={data.creditInstagram ?? ""}
            onChange={(v) => set("creditInstagram", v)}
            placeholder="https://instagram.com/yourhandle"
          />
        </Field>
        <label className="flex items-center gap-2 text-sm font-medium text-emerald">
          <input
            type="checkbox"
            checked={!!data.hideBranding}
            onChange={(e) => set("hideBranding", e.target.checked)}
            className="h-4 w-4 accent-gold"
          />
          Hide the credit line entirely
        </label>
      </Group>

      <Group title="Sections — toggle what guests see">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(
            Object.keys(data.sections) as (keyof InvitationData["sections"])[]
          )
            .filter((key) => key !== "venue")
            .map((key) => (
            <label
              key={key}
              className="flex items-center gap-2 rounded-lg border border-gold-soft px-3 py-2 text-sm capitalize text-emerald"
            >
              <input
                type="checkbox"
                checked={data.sections[key]}
                onChange={(e) =>
                  setData((d) => ({
                    ...d,
                    sections: { ...d.sections, [key]: e.target.checked },
                  }))
                }
              />
              {key}
            </label>
          ))}
        </div>
      </Group>
    </>
      ),
    },
  ];

  const current = sections.find((s) => s.id === section) ?? sections[0];

  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      {/* Mobile: section dropdown */}
      <div className="lg:hidden">
        <label className="mb-1 block text-xs font-medium text-foreground/50">
          Section
        </label>
        <select
          value={section}
          onChange={(e) => setSection(e.target.value)}
          className="w-full rounded-lg border border-gold-soft bg-white px-3 py-2.5 text-sm font-medium text-emerald outline-none focus:border-gold"
        >
          {sections.map((s) => (
            <option key={s.id} value={s.id}>
              {s.icon}  {s.label}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop: sidebar nav */}
      <nav className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-4 space-y-1 rounded-2xl border border-gold-soft bg-white p-2">
          {sections.map((s, i) => {
            const activeSec = s.id === section;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSection(s.id)}
                className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition ${
                  activeSec
                    ? "bg-emerald text-white shadow-sm"
                    : "text-emerald hover:bg-background"
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-lg text-sm ${
                    activeSec ? "bg-white/20" : "bg-background"
                  }`}
                >
                  {s.icon}
                </span>
                <span className="flex-1">{s.label}</span>
                <span
                  className={`text-xs ${activeSec ? "text-white/70" : "text-foreground/30"}`}
                >
                  {i + 1}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Active section content */}
      <div className="min-w-0 flex-1 space-y-6">
        <div className="flex items-center gap-2 lg:hidden">
          <span className="text-lg">{current.icon}</span>
          <h2 className="font-display text-xl font-semibold text-emerald">
            {current.label}
          </h2>
        </div>
        {current.content}
      </div>
    </div>
  );
}

function PersonFields({
  label,
  person,
  onChange,
  nameStyle,
  onNameStyleChange,
}: {
  label: string;
  person: InvitationData["groom"];
  onChange: (p: InvitationData["groom"]) => void;
  nameStyle?: TextStyle;
  onNameStyleChange?: (s: TextStyle) => void;
}) {
  return (
    <div className="rounded-lg border border-gold-soft/60 p-3">
      <p className="mb-2 text-sm font-semibold text-emerald">{label}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <Input
            placeholder="Name"
            value={person.name}
            onChange={(v) => onChange({ ...person, name: v })}
          />
          {onNameStyleChange && (
            <TextStyleControls value={nameStyle} onChange={onNameStyleChange} />
          )}
        </div>
        <Input
          placeholder="Parents"
          value={person.parents}
          onChange={(v) => onChange({ ...person, parents: v })}
        />
        <Input
          placeholder="Education"
          value={person.education}
          onChange={(v) => onChange({ ...person, education: v })}
        />
        <Input
          placeholder="Profession"
          value={person.profession}
          onChange={(v) => onChange({ ...person, profession: v })}
        />
      </div>
    </div>
  );
}

function TextStyleControls({
  value,
  onChange,
}: {
  value?: TextStyle;
  onChange: (s: TextStyle) => void;
}) {
  const v = value ?? {};
  const set = (patch: Partial<TextStyle>) => onChange({ ...v, ...patch });
  const touched = !!(v.size || v.bold || v.font || v.color);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close the popover on an outside click.
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const btn =
    "flex h-7 min-w-7 items-center justify-center rounded border border-gold-soft px-1.5 text-xs font-medium text-emerald hover:bg-background";

  return (
    <div ref={ref} className="relative mt-1.5">
      {/* Compact trigger — full controls stay tucked away until needed. */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition ${
          touched
            ? "border-gold bg-gold/10 text-emerald"
            : "border-gold-soft text-foreground/55 hover:bg-background"
        }`}
      >
        <span className="font-display text-sm leading-none">Aa</span>
        <span>Style</span>
        {touched && (
          <span
            className="h-2.5 w-2.5 rounded-full ring-1 ring-black/10"
            style={{ background: v.color || "#a9833f" }}
          />
        )}
        <span className="text-[9px] text-foreground/40">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="absolute left-0 top-full z-30 mt-1 flex flex-wrap items-center gap-1.5 rounded-lg border border-gold-soft bg-white p-2 shadow-xl">
          <button type="button" onClick={() => set({ size: (v.size ?? 0) - 1 })} className={btn} aria-label="Smaller">
            A−
          </button>
          <span className="w-7 text-center text-xs text-foreground/60">
            {(v.size ?? 0) > 0 ? `+${v.size}` : v.size ?? 0}
          </span>
          <button type="button" onClick={() => set({ size: (v.size ?? 0) + 1 })} className={btn} aria-label="Bigger">
            A+
          </button>
          <button
            type="button"
            onClick={() => set({ bold: !v.bold })}
            className={`${btn} ${v.bold ? "bg-gold/15 ring-1 ring-gold/40" : ""}`}
            aria-label="Bold"
          >
            <strong>B</strong>
          </button>
          <select
            value={v.font ?? "default"}
            onChange={(e) => set({ font: e.target.value })}
            className="h-7 rounded border border-gold-soft bg-white px-1.5 text-xs text-emerald"
            aria-label="Font"
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
          <input
            type="color"
            value={v.color || "#2d3a23"}
            onChange={(e) => set({ color: e.target.value })}
            className="h-7 w-8 cursor-pointer rounded border border-gold-soft bg-white"
            aria-label="Text colour"
          />
          {touched && (
            <button type="button" onClick={() => onChange({})} className="px-1 text-xs font-medium text-gold hover:underline">
              reset
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Merge a per-field text style into data.fieldStyles[key]. */
function setFieldStyle(
  setData: React.Dispatch<React.SetStateAction<InvitationData>>,
  key: string,
  s: TextStyle,
) {
  setData((d) => ({ ...d, fieldStyles: { ...d.fieldStyles, [key]: s } }));
}

/** Move a timeline event from one position to another, keeping each event's
 *  index-keyed per-field styles (mainEvents.N.*) attached to it. */
function reorderMainEvents(
  setData: React.Dispatch<React.SetStateAction<InvitationData>>,
  from: number,
  to: number,
) {
  setData((d) => {
    const evs = [...d.mainEvents];
    if (
      from < 0 ||
      from >= evs.length ||
      to < 0 ||
      to >= evs.length ||
      from === to
    )
      return d;
    const [moved] = evs.splice(from, 1);
    evs.splice(to, 0, moved);
    // order[newIndex] = oldIndex
    const order = Array.from({ length: d.mainEvents.length }, (_, i) => i);
    const [mo] = order.splice(from, 1);
    order.splice(to, 0, mo);
    const oldFs = d.fieldStyles || {};
    const newFs: NonNullable<InvitationData["fieldStyles"]> = {};
    for (const [k, val] of Object.entries(oldFs)) {
      if (!/^mainEvents\.\d+\./.test(k)) newFs[k] = val;
    }
    order.forEach((oldIdx, newIdx) => {
      const prefix = `mainEvents.${oldIdx}.`;
      for (const [k, val] of Object.entries(oldFs)) {
        if (k.startsWith(prefix)) {
          newFs[`mainEvents.${newIdx}.${k.slice(prefix.length)}`] = val;
        }
      }
    });
    return { ...d, mainEvents: evs, fieldStyles: newFs };
  });
}

function TimelineEditor({
  events,
  onChange,
  onReorder,
  fieldStyles,
  onFieldStyle,
}: {
  events: TimelineEvent[];
  onChange: (e: TimelineEvent[]) => void;
  onReorder: (from: number, to: number) => void;
  fieldStyles?: InvitationData["fieldStyles"];
  onFieldStyle: (key: string, s: TextStyle) => void;
}) {
  const [expanded, setExpanded] = useState<Set<number>>(new Set());
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);

  function update(i: number, patch: Partial<TimelineEvent>) {
    onChange(events.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }
  function toggle(i: number) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }
  return (
    <Group title="Program timeline">
      {events.map((ev, i) => (
        <div
          key={i}
          onDragOver={(e) => {
            if (dragIndex === null) return;
            e.preventDefault();
            setOverIndex(i);
          }}
          onDrop={(e) => {
            e.preventDefault();
            if (dragIndex !== null && dragIndex !== i) onReorder(dragIndex, i);
            setDragIndex(null);
            setOverIndex(null);
          }}
          className={`space-y-3 rounded-lg border p-3 ${
            overIndex === i && dragIndex !== null && dragIndex !== i
              ? "border-gold border-dashed bg-gold/5"
              : "border-gold-soft/60"
          } ${dragIndex === i ? "opacity-50" : ""}`}
        >
          {/* Header: drag handle + title + collapse toggle */}
          <div className="flex items-center gap-2">
            <span
              draggable
              onDragStart={(e) => {
                setDragIndex(i);
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(i));
              }}
              onDragEnd={() => {
                setDragIndex(null);
                setOverIndex(null);
              }}
              title="Drag to reorder"
              className="cursor-grab select-none px-1 text-foreground/40 active:cursor-grabbing"
              aria-label="Drag to reorder"
            >
              ⠿
            </span>
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={expanded.has(i)}
              className="flex flex-1 items-center justify-between gap-2 text-left"
            >
              <span className="truncate text-sm font-semibold text-emerald">
                {ev.title?.trim() || `Event ${i + 1}`}
                {(ev.day || ev.date) && (
                  <span className="ml-2 font-normal text-foreground/45">
                    {[ev.day, ev.date].filter(Boolean).join(" · ")}
                  </span>
                )}
              </span>
              <span className="text-[10px] text-foreground/40">
                {expanded.has(i) ? "▲" : "▼"}
              </span>
            </button>
          </div>
          {expanded.has(i) && (
          <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-3">
            <StyledField
              label="Day"
              placeholder="Day"
              value={ev.day}
              onChange={(v) => update(i, { day: v })}
              styleKey={`mainEvents.${i}.day`}
              fieldStyles={fieldStyles}
              onFieldStyle={onFieldStyle}
            />
            <StyledField
              label="Date"
              placeholder="Date"
              value={ev.date}
              onChange={(v) => update(i, { date: v })}
              styleKey={`mainEvents.${i}.date`}
              fieldStyles={fieldStyles}
              onFieldStyle={onFieldStyle}
            />
            <StyledField
              label="Time"
              placeholder="Time"
              value={ev.time}
              onChange={(v) => update(i, { time: v })}
              styleKey={`mainEvents.${i}.time`}
              fieldStyles={fieldStyles}
              onFieldStyle={onFieldStyle}
            />
          </div>
          <StyledField
            label="Line before title (optional)"
            placeholder="e.g. The ritual of"
            value={ev.preTitle ?? ""}
            onChange={(v) => update(i, { preTitle: v })}
            styleKey={`mainEvents.${i}.preTitle`}
            fieldStyles={fieldStyles}
            onFieldStyle={onFieldStyle}
          />
          <StyledField
            label="Title"
            placeholder="Title"
            value={ev.title}
            onChange={(v) => update(i, { title: v })}
            styleKey={`mainEvents.${i}.title`}
            fieldStyles={fieldStyles}
            onFieldStyle={onFieldStyle}
          />
          <StyledField
            label="Venue / location name"
            placeholder="Venue / location name"
            value={ev.venue ?? ""}
            onChange={(v) => update(i, { venue: v })}
            styleKey={`mainEvents.${i}.venue`}
            fieldStyles={fieldStyles}
            onFieldStyle={onFieldStyle}
          />
          <Field label="Google Maps link (optional)">
            <Input
              value={ev.venueMapUrl ?? ""}
              onChange={(v) => update(i, { venueMapUrl: v })}
              placeholder="https://maps.google.com/..."
            />
          </Field>
          <StyledField
            label="Note"
            placeholder="Note"
            value={ev.note}
            onChange={(v) => update(i, { note: v })}
            styleKey={`mainEvents.${i}.note`}
            fieldStyles={fieldStyles}
            onFieldStyle={onFieldStyle}
          />
          <div className="mt-3 flex items-center gap-3">
            <label className="text-sm font-medium text-emerald">
              Card background colour
            </label>
            <input
              type="color"
              value={ev.cardColor || "#F1E5DA"}
              onChange={(e) => update(i, { cardColor: e.target.value })}
              className="h-9 w-12 cursor-pointer rounded border border-gold-soft bg-white"
              aria-label="Card background colour"
            />
            <span className="text-xs text-foreground/50">
              {ev.cardColor || "template default"}
            </span>
            {ev.cardColor && (
              <button
                type="button"
                onClick={() => update(i, { cardColor: undefined })}
                className="text-xs font-medium text-gold hover:underline"
              >
                Reset
              </button>
            )}
          </div>
          <div className="mt-3">
            <UploadField
              kind="image"
              label="Photo (optional)"
              value={ev.image ?? ""}
              onChange={(v) => update(i, { image: v })}
            />
          </div>
          <RemoveBtn onClick={() => onChange(events.filter((_, idx) => idx !== i))} />
          </div>
          )}
        </div>
      ))}
      <AddBtn
        onClick={() => {
          setExpanded((prev) => new Set(prev).add(events.length));
          onChange([...events, { day: "", date: "", time: "", title: "", note: "" }]);
        }}
      >
        + Add timeline event
      </AddBtn>
    </Group>
  );
}

/** A labelled text input with its own per-field text-style controls. */
function StyledField({
  label,
  value,
  onChange,
  placeholder,
  styleKey,
  fieldStyles,
  onFieldStyle,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  styleKey: string;
  fieldStyles?: InvitationData["fieldStyles"];
  onFieldStyle: (key: string, s: TextStyle) => void;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-emerald">
        {label}
      </label>
      <Input value={value} onChange={onChange} placeholder={placeholder} />
      <TextStyleControls
        value={fieldStyles?.[styleKey]}
        onChange={(sv) => onFieldStyle(styleKey, sv)}
      />
    </div>
  );
}

function PreEventEditor({
  events,
  onChange,
}: {
  events: PreEvent[];
  onChange: (e: PreEvent[]) => void;
}) {
  function update(i: number, patch: Partial<PreEvent>) {
    onChange(events.map((e, idx) => (idx === i ? { ...e, ...patch } : e)));
  }
  return (
    <Group title="Pre-wedding events">
      {events.map((ev, i) => (
        <div key={i} className="rounded-lg border border-gold-soft/60 p-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <Input placeholder="Date" value={ev.date} onChange={(v) => update(i, { date: v })} />
            <Input placeholder="Time" value={ev.time} onChange={(v) => update(i, { time: v })} />
            <Input placeholder="Title" value={ev.title} onChange={(v) => update(i, { title: v })} />
            <Input placeholder="Location" value={ev.location} onChange={(v) => update(i, { location: v })} />
          </div>
          <RemoveBtn onClick={() => onChange(events.filter((_, idx) => idx !== i))} />
        </div>
      ))}
      <AddBtn
        onClick={() =>
          onChange([...events, { date: "", time: "", title: "", location: "" }])
        }
      >
        + Add pre-wedding event
      </AddBtn>
    </Group>
  );
}

/* ----------------------------- Inbox ----------------------------- */

function Inbox({ rsvps }: { rsvps: Rsvp[] }) {
  if (!rsvps.length) {
    return (
      <div className="rounded-2xl border border-dashed border-gold-soft bg-white p-12 text-center text-foreground/60">
        No RSVPs yet. Share your published invitation to start collecting
        responses.
      </div>
    );
  }
  const yes = rsvps.filter((r) => r.attending).length;
  return (
    <div>
      <div className="mb-4 flex gap-4 text-sm">
        <span className="rounded-lg bg-emerald/10 px-3 py-1.5 text-emerald">
          Attending: {yes}
        </span>
        <span className="rounded-lg bg-red-50 px-3 py-1.5 text-red-600">
          Declined: {rsvps.length - yes}
        </span>
      </div>
      <div className="space-y-3">
        {rsvps.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-gold-soft bg-white p-4"
          >
            <div className="flex items-center justify-between">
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
              <p className="mt-1 text-sm text-foreground/70">{r.message}</p>
            )}
            <p className="mt-1 text-xs text-foreground/40">
              {new Date(r.created_at).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- UI atoms ----------------------------- */

const inputCls =
  "w-full rounded-lg border border-gold-soft bg-white px-3 py-2 text-sm outline-none focus:border-gold";

function Input({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={inputCls}
    />
  );
}

function Textarea({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <textarea
      value={value}
      rows={3}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className={inputCls}
    />
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-gold-soft bg-white p-5">
      <h3 className="mb-4 font-display text-xl font-semibold text-emerald">
        {title}
      </h3>
      <div className="space-y-3">{children}</div>
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-emerald">
        {label}
      </span>
      {children}
    </label>
  );
}

function AddBtn({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-lg border border-dashed border-gold px-3 py-2 text-sm font-medium text-gold hover:bg-gold/5"
    >
      {children}
    </button>
  );
}

function RemoveBtn({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-2 text-xs font-medium text-red-500 hover:underline"
    >
      Remove
    </button>
  );
}
