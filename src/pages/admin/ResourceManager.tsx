import { Paperclip, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { Empty, ErrorNote, Spinner, friendlyError } from "../../components/ui";
import { api } from "../../data";
import { useCollection } from "../../hooks/useData";
import type { Attachment, CollectionMap, CollectionName } from "../../lib/types";

export type Field =
  | { name: string; label: string; type: "text" | "url" | "date" | "datetime" | "textarea"; required?: boolean; hint?: string; upload?: "public" | "members" }
  | { name: string; label: string; type: "select"; options: [string, string][]; hint?: string }
  | { name: string; label: string; type: "checkbox"; hint?: string }
  | { name: string; label: string; type: "attachments"; hint?: string; folder: (values: Record<string, unknown>) => "public" | "members" };

type Row<K extends CollectionName> = CollectionMap[K];

export function ResourceManager<K extends Exclude<CollectionName, "users" | "prayerRequests">>({
  col,
  title,
  intro,
  noun,
  fields,
  defaults,
  summary,
  emptyText,
  emptyTitle,
  extra,
}: {
  col: K;
  title: string;
  intro: string;
  noun: string;
  fields: Field[];
  defaults: () => Record<string, unknown>;
  summary: (row: Row<K>) => ReactNode;
  emptyText?: string;
  emptyTitle?: string;
  /** Rendered under the list; gets a way to open the form with values filled in. */
  extra?: (startWith: (values: Record<string, unknown>) => void, rows: Row<K>[]) => ReactNode;
}) {
  const { rows, loading, error, reload } = useCollection(col);
  const [editing, setEditing] = useState<{ id?: string; values: Record<string, unknown> } | null>(null);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState("");
  const [flash, setFlash] = useState("");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const formRef = useRef<HTMLDivElement>(null);

  function open(id?: string, values?: Record<string, unknown>) {
    setFormError("");
    setEditing({ id, values: values ?? defaults() });
    setTimeout(() => {
      formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      formRef.current?.querySelector<HTMLElement>("input, select, textarea")?.focus({ preventScroll: true });
    }, 30);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const missing = fields.find((f) => "required" in f && f.required && !String(editing.values[f.name] ?? "").trim());
    if (missing) return setFormError(`Add the ${missing.label.toLowerCase()}.`);
    setBusy(true);
    setFormError("");
    try {
      const { id: _id, ...values } = editing.values as { id?: string };
      void _id;
      if (editing.id) await api.update(col, editing.id, values as Partial<Row<K>>);
      else await api.create(col, { ...values, createdAt: Date.now() } as Omit<Row<K>, "id">);
      setFlash(editing.id ? `${noun} saved` : `${noun} published`);
      setEditing(null);
      reload();
    } catch (err) {
      setFormError(friendlyError(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string, label: string) {
    setConfirmId(null);
    try {
      await api.remove(col, id);
      setFlash(`Deleted “${label}”`);
      reload();
    } catch (err) {
      setFlash(friendlyError(err));
    }
  }

  const set = (name: string, v: unknown) => setEditing((e) => (e ? { ...e, values: { ...e.values, [name]: v } } : e));

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-[1.75rem] text-ink sm:text-[2rem]">{title}</h1>
          <p className="mt-1 max-w-prose text-muted">{intro}</p>
        </div>
        {!editing && (
          <button className="btn-blue" onClick={() => open()}>
            <Plus className="h-4 w-4" aria-hidden /> New {noun.toLowerCase()}
          </button>
        )}
      </div>

      {flash && (
        <p className="anim-pop mt-5 flex items-center justify-between rounded-ctl border border-lagoon/30 bg-lagoon-soft px-4 py-2.5 text-[15px] text-lagoon-deep" role="status">
          {flash}
          <button onClick={() => setFlash("")} aria-label="Dismiss">
            <X className="h-4 w-4" />
          </button>
        </p>
      )}

      {editing && (
        <div ref={formRef} className="anim-drop mt-6 scroll-mt-24">
          <form onSubmit={save} className="panel space-y-5 p-6" noValidate>
            <h2 className="text-2xl text-ink">{editing.id ? `Edit ${noun.toLowerCase()}` : `New ${noun.toLowerCase()}`}</h2>
            <div className="grid gap-5 md:grid-cols-2">
              {fields.map((f) => (
                <FieldInput key={f.name} field={f} values={editing.values} set={set} />
              ))}
            </div>
            {formError && <ErrorNote>{formError}</ErrorNote>}
            <div className="flex flex-wrap gap-3">
              <button className="btn-blue" disabled={busy}>
                {busy ? "Saving…" : editing.id ? "Save changes" : `Publish ${noun.toLowerCase()}`}
              </button>
              <button type="button" className="btn-quiet" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="mt-8">
        {error && <ErrorNote>{error}</ErrorNote>}
        {loading ? (
          <Spinner />
        ) : rows.length === 0 ? (
          <Empty title={emptyTitle ?? `No ${noun.toLowerCase()}s yet`}>{emptyText ?? `Choose “New ${noun.toLowerCase()}” to add the first one.`}</Empty>
        ) : (
          <div className="panel overflow-hidden">
          <div className="hidden grid-cols-[1fr_auto] border-b border-ink/10 bg-paper px-5 py-2.5 text-[13px] font-medium text-muted sm:grid">
            <span>{noun}</span>
            <span className="pr-2">{rows.length} total</span>
          </div>
          <ul className="divide-y divide-ink/10">
            {rows.map((r) => {
              const row = r as Row<K> & { id: string; title?: string };
              return (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-paper/60">
                  <div className="min-w-0">
                    <p className="font-semibold text-ink">{row.title}</p>
                    <div className="meta mt-0.5">{summary(row)}</div>
                  </div>
                  {confirmId === row.id ? (
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Confirm delete">
                      <span className="text-sm text-muted">Delete for good?</span>
                      <button className="btn btn-sm bg-red-700 text-white hover:bg-red-800" onClick={() => remove(row.id, row.title ?? noun)}>
                        Delete
                      </button>
                      <button className="btn-quiet text-sm" onClick={() => setConfirmId(null)}>
                        Keep it
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-1">
                      <button className="btn-quiet text-sm" onClick={() => open(row.id, { ...row })}>
                        <Pencil className="h-4 w-4" aria-hidden /> Edit
                      </button>
                      <button className="btn-quiet text-sm text-red-700 hover:bg-red-50" onClick={() => setConfirmId(row.id)}>
                        <Trash2 className="h-4 w-4" aria-hidden /> Delete
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          </div>
        )}
      </div>
      {extra?.((values) => open(undefined, { ...defaults(), ...values }), rows)}
    </div>
  );
}

function FieldInput({ field: f, values, set }: { field: Field; values: Record<string, unknown>; set: (n: string, v: unknown) => void }) {
  const id = `f-${f.name}`;
  const v = values[f.name];
  const wide = f.type === "textarea" || f.type === "attachments" || f.type === "url";
  return (
    <div className={wide ? "md:col-span-2" : ""}>
      {f.type === "checkbox" ? (
        <label className="flex items-center gap-2.5 font-semibold">
          <input type="checkbox" checked={!!v} onChange={(e) => set(f.name, e.target.checked)} className="h-4 w-4 accent-[#2B3BD8]" />
          {f.label}
        </label>
      ) : (
        <label className="label" htmlFor={id}>
          {f.label}
        </label>
      )}
      {f.type === "select" && (
        <select id={id} className="field" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)}>
          {f.options.map(([val, label]) => (
            <option key={val} value={val}>
              {label}
            </option>
          ))}
        </select>
      )}
      {f.type === "textarea" && (
        <textarea id={id} className="field min-h-[120px]" value={String(v ?? "")} onChange={(e) => set(f.name, e.target.value)} />
      )}
      {(f.type === "text" || f.type === "url" || f.type === "date" || f.type === "datetime") && (
        <div className="flex gap-2">
          <input
            id={id}
            type={f.type === "date" ? "date" : f.type === "datetime" ? "datetime-local" : f.type === "url" ? "url" : "text"}
            className="field"
            value={String(v ?? "")}
            onChange={(e) => set(f.name, e.target.value)}
            placeholder={f.type === "url" ? "https://" : undefined}
          />
          {f.type === "url" && f.upload && api.canUpload && <UploadButton folder={f.upload} onDone={(a) => set(f.name, a.url)} />}
        </div>
      )}
      {f.type === "attachments" && (
        <AttachmentsInput value={(v as Attachment[]) ?? []} onChange={(a) => set(f.name, a)} folder={f.folder(values)} />
      )}
      {"hint" in f && f.hint && <p className="hint">{f.hint}</p>}
    </div>
  );
}

function UploadButton({ folder, onDone, label = "Upload" }: { folder: "public" | "members"; onDone: (a: Attachment) => void; label?: string }) {
  const input = useRef<HTMLInputElement>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState("");
  return (
    <>
      <input
        ref={input}
        type="file"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          setErr("");
          setPct(0);
          try {
            const url = await api.upload(folder, file, setPct);
            onDone({ name: file.name, url });
          } catch (x) {
            setErr(friendlyError(x));
          } finally {
            setPct(null);
            e.target.value = "";
          }
        }}
      />
      <button type="button" className="btn shrink-0 border border-ink/10 text-ink hover:bg-paper" onClick={() => input.current?.click()} disabled={pct !== null}>
        <Upload className="h-4 w-4" aria-hidden /> {pct !== null ? `${pct}%` : label}
      </button>
      {err && <span className="text-sm text-red-700">{err}</span>}
    </>
  );
}

function AttachmentsInput({ value, onChange, folder }: { value: Attachment[]; onChange: (a: Attachment[]) => void; folder: "public" | "members" }) {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("");
  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="space-y-2">
          {value.map((a, i) => (
            <li key={a.url + i} className="flex items-center justify-between gap-3 rounded-lg border border-ink/10 px-3 py-2">
              <span className="flex min-w-0 items-center gap-2 truncate">
                <Paperclip className="h-4 w-4 shrink-0 text-sea" aria-hidden /> {a.name}
              </span>
              <button type="button" className="text-sm text-red-700" onClick={() => onChange(value.filter((_, j) => j !== i))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-wrap gap-2">
        {api.canUpload && <UploadButton folder={folder} label="Upload a file" onDone={(a) => onChange([...value, a])} />}
        <input className="field min-w-[10rem] flex-1" placeholder="File name, e.g. Lesson sheet" value={name} onChange={(e) => setName(e.target.value)} aria-label="Link name" />
        <input className="field min-w-[12rem] flex-[2]" placeholder="Or paste a link (Google Drive, Dropbox)" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Link address" />
        <button
          type="button"
          className="btn border border-ink/10 text-ink hover:bg-paper"
          onClick={() => {
            if (!url.trim()) return;
            onChange([...value, { name: name.trim() || "Download", url: url.trim() }]);
            setName("");
            setUrl("");
          }}
        >
          Add link
        </button>
      </div>
    </div>
  );
}
