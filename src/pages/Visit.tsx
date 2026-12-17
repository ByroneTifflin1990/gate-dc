import { FileDown } from "lucide-react";
import { ClockGlyph, MailGlyph, PhoneGlyph, PinGlyph } from "../components/Glyphs";
import { PageHeader } from "../components/ui";
import { church } from "../lib/church";

export default function Visit() {
  const s = church.service;
  return (
    <>
      <PageHeader
        title="Plan your Sunday"
        tone="sun"
        intro="You're welcome just as you are. Here's where to find us and what to expect."
      />
      <div className="wrap grid gap-12 py-12 lg:grid-cols-[1fr_1.2fr]">
        <div className="space-y-8">
          <Fact icon={<ClockGlyph size={30} accent="sun" />} title={`${s.day}s at ${s.time}`}>
            Worship, teaching from the Word, and time to connect afterwards.
          </Fact>
          <Fact icon={<PinGlyph size={30} accent="hibiscus" />} title={s.venue}>
            {s.place}. {s.note}
            <a href={s.directionsPdf} target="_blank" rel="noreferrer" className="link mt-2 flex items-center gap-1.5">
              <FileDown className="h-4 w-4" aria-hidden /> Download directions (PDF)
            </a>
          </Fact>
          <Fact icon={<PhoneGlyph size={30} accent="lagoon" />} title="Call us">
            {church.contact.phones.map((p) => (
              <a key={p} className="link mr-4" href={`tel:${p.replace(/\s/g, "")}`}>
                {p}
              </a>
            ))}
          </Fact>
          <Fact icon={<MailGlyph size={30} accent="blue" />} title="Email">
            <a className="link" href={`mailto:${church.contact.email}`}>
              {church.contact.email}
            </a>
          </Fact>
        </div>
        <div className="overflow-hidden rounded-card border border-ink/10 bg-white">
          <iframe
            title="Map to UKZN Howard College"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&z=16&output=embed`}
            className="h-[380px] w-full lg:h-full lg:min-h-[440px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <section id="house-churches" className="scroll-mt-20 bg-lagoon-soft">
        <div className="wrap py-14 sm:py-16">
          <h2 className="section-title">House churches</h2>
          <p className="mt-3 max-w-prose text-muted">
            {church.houseChurches.rhythm}, in homes across the city. {church.houseChurches.note} Call or email us and we'll
            connect you with the host nearest you.
          </p>
          <ul className="mt-8 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            {church.houseChurches.areas.map((a) => (
              <li key={a} className="border-t-4 border-lagoon pt-3 font-display text-2xl text-ink">
                {a}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

function Fact({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-5 border-t border-ink/10 pt-6 first:border-t-0 first:pt-0">
      <span className="shrink-0 text-ink" aria-hidden>
        {icon}
      </span>
      <div>
        <h2 className="display text-xl text-ink sm:text-2xl">{title}</h2>
        <div className="mt-1 text-muted">{children}</div>
      </div>
    </div>
  );
}
