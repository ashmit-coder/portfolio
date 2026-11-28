import { links, experience, projects, also, CONTACT_EMAIL } from "./data";
import { Contours, Elevation } from "./Trail";
import Shelf from "./Shelf";
import { FlashSheet, Emblem } from "./Flash";
import Dog from "./Dog";

const ext = { target: "_blank", rel: "noopener noreferrer" };

function Section({ label, children }) {
  return (
    <section className="section">
      <h2 className="label">{label}</h2>
      <div>{children}</div>
    </section>
  );
}

export default function App() {
  return (
    <div className="site">
      <main className="page">
        <Dog />
        <FlashSheet />
        <header className="intro">
          <Contours />
          <p className="kicker mono">Bengaluru · 12.97° N, 77.59° E</p>
          <h1>Ashmit Jagtap</h1>
          <p className="lede">
            Software engineer. I build the quiet parts — payments, pipelines, and
            the systems that keep them running. Off the keyboard, I&rsquo;m out on
            the trails.
          </p>
          <Elevation />
          <nav className="links">
            <a href={links.resume} {...ext}>Resume</a>
            <a href={links.github} {...ext}>GitHub</a>
            <a href={links.linkedin} {...ext}>LinkedIn</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>Email</a>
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
                  <li key={p}>{p}</li>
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
              <p>{p.blurb}</p>
              <p className="proj-links mono">
                {p.code && <a href={p.code} {...ext}>Code</a>}
                {p.live && <a href={p.live} {...ext}>Live</a>}
              </p>
            </article>
          ))}
        </Section>
  
        <Section label="Also">
          <ul className="plain">
            {also.map((a) => (
              <li key={a}>{a}</li>
            ))}
            <li>
              Off-screen: trail running and sports. If it&rsquo;s not on{" "}
              <a href={links.strava} {...ext}>Strava</a>, it didn&rsquo;t happen.
            </li>
          </ul>
        </Section>
  
        <Section label="Shelf">
          <Shelf />
        </Section>
  
        <Section label="Contact">
          <div id="contact">
            <p className="muted">Write to me. I read everything.</p>
            <a className="email" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL} <span className="arrow">→</span>
            </a>
          </div>
        </Section>
  
        <Emblem />
  
        <footer className="footer">
          <blockquote>
            “Death smiles at us all; all a man can do is smile back.”
            <cite>— Maximus, Gladiator</cite>
          </blockquote>
          <span className="muted mono">© {new Date().getFullYear()}</span>
        </footer>
      </main>
    </div>
  );
}
