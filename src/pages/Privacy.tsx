import { Link } from "react-router-dom";
import { PageHeader } from "../components/ui";
import { church } from "../lib/church";

// Draft POPIA notice. The pastor (and ideally someone familiar with POPIA) should confirm
// the Information Officer, the retention periods and the wording before launch.

const sections: { title: string; body: React.ReactNode }[] = [
  {
    title: "Who we are",
    body: (
      <>
        <p>
          {church.name} (“Gate DC”, “we”) is responsible for the personal information collected through this website. Our
          Information Officer is the senior elder, {church.leaders[0].name}.
        </p>
        <p>
          You can reach us at <a className="link" href={`mailto:${church.contact.email}`}>{church.contact.email}</a>,{" "}
          {church.contact.phones[0]}, or {church.contact.postal}.
        </p>
      </>
    ),
  },
  {
    title: "What we collect and why",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Member accounts:</strong> your name, email address, an optional cellphone number and your access level. We
          use these to give you access to the members' area and to contact you about church life.
        </li>
        <li>
          <strong>Prayer requests:</strong> your name (optional), what you ask prayer for, who you chose to share it with, and
          a phone number or email if you ask us to contact you. We use these only to pray for you and to follow up if you
          asked us to.
        </li>
        <li>
          <strong>Email preferences:</strong> which notifications you've turned on, so we only email you about what you chose.
        </li>
      </ul>
    ),
  },
  {
    title: "Prayer requests are sensitive",
    body: (
      <p>
        A prayer request can reveal your beliefs, health or family circumstances. The law treats this as special personal
        information, so we only keep it with your consent and we only share it as you chose: with the pastors alone, or with
        the pastors and a small prayer team. We never publish prayer requests or share them outside the church.
      </p>
    ),
  },
  {
    title: "Children",
    body: (
      <p>
        Sunday School pages are written for parents. We don't collect children's details through this website. We only show
        photos of children with their parents' permission. If you'd like a photo of your child removed, contact us and we'll
        take it down.
      </p>
    ),
  },
  {
    title: "Where your information is kept",
    body: (
      <p>
        The website runs on Google Firebase. Your information is stored on Google's servers, which may be outside South
        Africa, under Google's security and data-protection commitments. Only the pastors and the people they give access to
        can see members' details and prayer requests.
      </p>
    ),
  },
  {
    title: "How long we keep it",
    body: (
      <ul className="list-disc space-y-2 pl-5">
        <li>Prayer requests are deleted automatically 12 months after they were sent. You can delete yours sooner.</li>
        <li>Member accounts are kept while you're part of the church, until you delete your account or ask us to.</li>
      </ul>
    ),
  },
  {
    title: "Cookies and other services",
    body: (
      <p>
        We don't use advertising or tracking cookies. Your browser stores a small amount of information to keep you signed
        in. When you play a service video, it comes from YouTube in privacy-enhanced mode. The map on the Visit page comes
        from Google Maps. Both services have their own privacy policies.
      </p>
    ),
  },
  {
    title: "Your rights",
    body: (
      <>
        <p>
          You can ask to see the information we hold about you, ask us to correct or delete it, or withdraw your consent at
          any time. Members can change their details, turn off emails and delete their prayer requests or whole account from{" "}
          <Link to="/members/account" className="link">
            My account
          </Link>
          .
        </p>
        <p>
          If you're unhappy with how we've handled your information, please talk to us first. You may also complain to the
          Information Regulator at{" "}
          <a className="link" href="https://inforegulator.org.za" target="_blank" rel="noreferrer">
            inforegulator.org.za
          </a>
          .
        </p>
      </>
    ),
  },
];

export default function Privacy() {
  return (
    <>
      <PageHeader
        title="Privacy notice"
        intro="How Gate DC looks after the personal information you share through this website, in line with the Protection of Personal Information Act (POPIA)."
      />
      <div className="wrap py-12">
        <p className="text-[15px] text-muted">Last updated December 2026</p>
        <div className="mt-6 max-w-prose divide-y divide-line">
          {sections.map((s) => (
            <section key={s.title} className="space-y-3 py-7 first:pt-0">
              <h2 className="text-2xl text-ink">{s.title}</h2>
              <div className="space-y-3 text-[17px] leading-relaxed">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
