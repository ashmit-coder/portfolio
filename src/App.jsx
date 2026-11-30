// Layout only. All the words and links live in src/content/*.json.
import profile from "./content/profile.json";
import experience from "./content/experience.json";
import projects from "./content/projects.json";
import education from "./content/education.json";
import certs from "./content/certs.json";
import also from "./content/also.json";
import { Contours, Elevation } from "./Trail";
import Shelf from "./Shelf";
import { FlashSheet, Emblem } from "./Flash";
import Dog from "./Dog";

const ext = { target: "_blank", rel: "noopener noreferrer" };
const { links, email } = profile;

function Section({ label, children }) {
  return (
    <section className="section">
      <h2 className="label">{label}</h2>
      <div>{children}</div>
    </section>
  );
}

// Plain text where [label](https://url) becomes a link.
function Rich({ text }) {
  return text.split(/(\[[^\]]+\]\([^)\s]+\))/).map((part, i) => {
    const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    return m ? <a key={i} href={m[2]} {...ext}>{m[1]}</a> : part;
  });
}

export default function App() {
  return (
    <div className="site">
      <main className="page">
        <Dog />
        <FlashSheet />
        <header className="intro">
          <Contours />
          <p className="kicker mono">{profile.kicker}</p>
          <h1>{profile.name}</h1>
          <p className="lede"><Rich text={profile.lede} /></p>
          <Elevation />
          <nav className="links">
            {links.resume && <a href={links.resume} {...ext}>Resume</a>}
            {links.github && <a href={links.github} {...ext}>GitHub</a>}
            {links.linkedin && <a href={links.linkedin} {...ext}>LinkedIn</a>}
            <a href={`mailto:${email}`}>Email</a>
          </nav>
        </header>

        <Section label="Work">
          {experience.map((job) => (
            <article className="entry" key={job.org}>
              <div className="entry-head">
                <h3>
                  {job.url ? <a href={job.url} {...ext}>{job.org}</a> : job.org}{" "}
                  <span className="muted">— {job.role}</span>
                </h3>
                <span className="muted mono">{job.period}</span>
              </div>
              <ul>
                {job.points.map((p) => (
                  <li key={p}><Rich text={p} /></li>
                ))}
              </ul>
            </article>
          ))}
        </Section>

        <Section label="Projects">
          {projects.map((p) => (
            <article className="entry" key={p.name}>
              <div className="entry-head">
                <h3>{p.name}</h3>
                <span className="muted mono">{p.stack}</span>
              </div>
              <p><Rich text={p.blurb} /></p>
              <p className="proj-links mono">
                {p.code && <a href={p.code} {...ext}>Code</a>}
                {p.live && <a href={p.live} {...ext}>Live</a>}
              </p>
            </article>
          ))}
        </Section>

        {education.length > 0 && (
          <Section label="Education">
            {education.map((e) => (
              <article className="entry" key={e.school + e.degree}>
                <div className="entry-head">
                  <h3>
                    {e.url ? <a href={e.url} {...ext}>{e.school}</a> : e.school}{" "}
                    <span className="muted">— {e.degree}</span>
                  </h3>
                  <span className="muted mono">{e.period}</span>
                </div>
                {e.note && <p><Rich text={e.note} /></p>}
              </article>
            ))}
          </Section>
        )}

        {certs.length > 0 && (
          <Section label="Certs">
            <ul className="plain">
              {certs.map((c) => (
                <li className="cert" key={c.name}>
                  {c.url ? <a href={c.url} {...ext}>{c.name}</a> : c.name}
                  {c.period && <span className="muted mono">{c.period}</span>}
                </li>
              ))}
            </ul>
          </Section>
        )}

        <Section label="Also">
          <ul className="plain">
            {also.map((a) => (
              <li key={a}><Rich text={a} /></li>
            ))}
          </ul>
        </Section>

        <Section label="Shelf">
          <Shelf />
        </Section>

        <Section label="Contact">
          <div id="contact">
            <p className="muted">{profile.contactNote}</p>
            <a className="email" href={`mailto:${email}`}>
              {email} <span className="arrow">→</span>
            </a>
          </div>
        </Section>

        <Emblem />

        <footer className="footer">
          <blockquote>
            “{profile.quote.text}”
            <cite>— {profile.quote.by}</cite>
          </blockquote>
          <span className="muted mono">© {new Date().getFullYear()}</span>
        </footer>
      </main>
    </div>
  );
}
