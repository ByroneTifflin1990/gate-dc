import pastors from "../assets/photos/pastors-21.webp";
import randolph from "../assets/photos/randolph.webp";
import { PageHeader } from "../components/ui";
import { church } from "../lib/church";

export default function About() {
  const [pastor, rene] = church.leaders;
  return (
    <>
      <PageHeader
        title="About Gate DC"
        tone="blue"
        intro={`${church.name} is a family-centred church with an apostolic-prophetic emphasis, planted in Durban in ${church.founded}.`}
      />

      <section className="wrap grid gap-12 py-16 lg:grid-cols-[1fr_1fr] lg:items-center">
        <figure>
          <img src={pastors} alt="Randolph and Rene Barnwell blowing out the candles on the church's 21st anniversary cake" className="aspect-[4/3] w-full rounded-[2rem] object-cover" />
          <figcaption className="mt-3 text-[15px] text-muted">Randolph and Rene celebrating 21 years of the church.</figcaption>
        </figure>
        <div className="max-w-prose space-y-5 text-lg">
          <h2 className="section-title">Our story</h2>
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

      <section className="bg-blue text-white">
        <div className="wrap grid gap-10 py-16 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 className="text-4xl sm:text-5xl">Our mandate</h2>
            <p className="mt-3 max-w-sm text-white/80">What we believe God has called this house to.</p>
          </div>
          <ul>
            {church.mandate.map((m) => (
              <li key={m} className="border-t border-white/30 py-4 text-xl font-display tracking-tight sm:text-2xl">
                {m}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap py-16">
        <h2 className="section-title">What we stand on</h2>
        <dl className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {church.values.map((v, i) => (
            <div key={v.name} className={`border-t-4 pt-4 ${["border-blue", "border-hibiscus", "border-sun", "border-lagoon"][i % 4]}`}>
              <dt className="text-2xl font-display tracking-tight text-ink">{v.name}</dt>
              <dd className="mt-2 text-muted">{v.text}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-sun-soft">
        <div className="wrap grid gap-12 py-16 lg:grid-cols-[auto_1fr] lg:items-start">
          <img src={randolph} alt="Pastor Randolph Barnwell" className="aspect-square w-56 rounded-full object-cover object-top ring-8 ring-sun sm:w-64" />
          <div>
            <h2 className="section-title">Leadership</h2>
            <article className="mt-6">
              <h3 className="text-2xl text-ink">{pastor.name}</h3>
              <p className="text-sun-deep">{pastor.role}</p>
              <p className="mt-3 max-w-prose text-muted">{pastor.bio}</p>
            </article>
            <article className="mt-8">
              <h3 className="text-2xl text-ink">{rene.name}</h3>
              <p className="text-sun-deep">{rene.role}</p>
              <p className="mt-3 max-w-prose text-muted">{rene.bio}</p>
            </article>
          </div>
        </div>
      </section>
    </>
  );
}
