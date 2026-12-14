import { PageHeader } from "../components/ui";
import { church } from "../lib/church";

export default function About() {
  return (
    <>
      <PageHeader
        title="About Gate DC"
        intro={`${church.name} is a family-centred church with an apostolic-prophetic emphasis, planted in Durban in ${church.founded}.`}
      />

      <section className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="section-title">Our story</h2>
        <div className="max-w-prose space-y-4 text-lg">
          <p>
            Randolph and Rene Barnwell planted the church in {church.founded} as {church.formerName}. In {church.renamed} it
            was renamed {church.name}, joining the wider Gate Ministries family.
          </p>
          <p>
            Our foundations are love, covenant, integrity and righteousness. We put the teaching of God's Word at the centre,
            alongside worship and song, and we resource the household with study manuals, books and teaching series.
          </p>
          <p>
            Pastor Randolph is accountable to {church.oversight.name}, apostle and senior elder of{" "}
            <a className="link" href={church.oversight.url} target="_blank" rel="noreferrer">
              {church.oversight.church}
            </a>
            .
          </p>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="wrap grid gap-10 py-14 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="section-title">Our mandate</h2>
            <p className="mt-3 max-w-sm text-muted">What we believe God has called this house to.</p>
          </div>
          <ul className="space-y-4">
            {church.mandate.map((m) => (
              <li key={m} className="flex gap-4 border-b border-line pb-4 font-display text-xl text-ink last:border-0 sm:text-2xl">
                <span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-gold" aria-hidden />
                {m}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="section-title">What we stand on</h2>
        <dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {church.values.map((v) => (
            <div key={v.name} className="border-t-2 border-gold pt-4">
              <dt className="font-display text-2xl text-ink">{v.name}</dt>
              <dd className="mt-2 text-muted">{v.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-ink text-white">
        <div className="wrap py-14 sm:py-16">
          <h2 className="text-3xl sm:text-4xl">Leadership</h2>
          <div className="mt-10 grid gap-12 md:grid-cols-2">
            {church.leaders.map((l) => (
              <article key={l.name}>
                {/* Portrait goes here once photos are supplied */}
                <div className="mb-6 aspect-[4/5] max-w-[260px] rounded-arch border border-gold/40 bg-ink-2" aria-hidden />
                <h3 className="text-3xl">{l.name}</h3>
                <p className="text-gold-soft">{l.role}</p>
                <p className="mt-3 max-w-prose text-white/75">{l.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
