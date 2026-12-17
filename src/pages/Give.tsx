import { Copy } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "../components/ui";
import { useSettings } from "../hooks/useData";
import { church } from "../lib/church";

export default function Give() {
  const { settings: s } = useSettings();
  const rows: [string, string][] = [
    ["Bank", s.givingBank],
    ["Account name", s.givingAccountName],
    ["Account number", s.givingAccountNumber],
    ["Branch code", s.givingBranchCode],
    ["Reference", s.givingReference],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <PageHeader
        title="Give"
        tone="lagoon"
        intro="Giving is how we partner together in the work God has given this house. Thank you for sowing into it."
      />
      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1.2fr_1fr]">
        <section className="panel border-t-4 border-lagoon p-6 sm:p-8">
          <h2 className="text-3xl text-ink">Tithes and offerings by EFT</h2>
          <dl className="mt-6 divide-y divide-line">
            {rows.map(([k, v]) => (
              <CopyRow key={k} label={k} value={v} />
            ))}
          </dl>
          {!s.givingAccountNumber && (
            <p className="mt-4 text-[15px] text-muted">
              For the account number, call {church.contact.phones[0]} or email{" "}
              <a className="link" href={`mailto:${church.contact.email}`}>
                {church.contact.email}
              </a>
              .
            </p>
          )}
        </section>
        <aside className="space-y-8">
          {(s.paypalUrl || s.givingSwiftCode) && (
            <div>
              <h2 className="text-2xl text-ink">Giving from outside South Africa</h2>
              {s.givingSwiftCode && (
                <>
                  <p className="mt-2 text-muted">Send an international transfer to the same account, using this Swift code.</p>
                  <dl className="mt-1">
                    <CopyRow label="Swift code" value={s.givingSwiftCode} />
                  </dl>
                </>
              )}
              {s.paypalUrl && (
                <>
                  <p className="mt-2 text-muted">{s.givingSwiftCode ? "Or give to the ministry through PayPal." : "You can give to the ministry through PayPal."}</p>
                  <a href={s.paypalUrl} target="_blank" rel="noreferrer" className="btn-blue mt-4">
                    Give with PayPal
                  </a>
                </>
              )}
            </div>
          )}
          <div className="border-l-2 border-blue pl-5">
            <p className="font-display text-xl text-ink">
              “Let him that is taught in the word communicate unto him that teacheth in all good things.”
            </p>
            <p className="mt-1 text-sm text-muted">Galatians 6:6 (KJV)</p>
          </div>
        </aside>
      </div>
    </>
  );
}

function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const placeholder = /^your\b/i.test(value); // e.g. "Your name": nothing to copy
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <dt className="text-sm text-muted">{label}</dt>
        <dd className="text-lg font-semibold text-ink">{value}</dd>
      </div>
      {!placeholder && <button
        className="btn-quiet text-sm"
        onClick={() => {
          navigator.clipboard?.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        }}
        aria-label={`Copy ${label}`}
      >
        <Copy className="h-4 w-4" aria-hidden /> {copied ? "Copied" : "Copy"}
      </button>}
    </div>
  );
}
