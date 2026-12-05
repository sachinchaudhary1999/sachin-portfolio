import { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiExternalLink, FiGithub } from "react-icons/fi";
import Section from "../components/Section";
import BrowserFrame from "../components/BrowserFrame";
import { categories, projects } from "../data/projects";

const FILTER_FROM = 5; // show category filters once there are this many projects

function Featured({ p, index }) {
  return (
    <li
      data-reveal
      style={{ "--reveal-delay": `${Math.min(index * 70, 210)}ms` }}
      className="featured-project group/project grid grid-cols-1 gap-6 rounded-2xl border border-line bg-surface p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-xl focus-within:border-accent/60 sm:p-6 lg:grid-cols-[1.15fr_0.95fr] lg:items-stretch lg:gap-9 lg:p-7"
    >
      <Link to={`/projects/${p.slug}`} aria-label={`${p.title} case study`} className="project-shot block min-w-0 rounded-xl transition-opacity hover:opacity-95 lg:flex lg:h-full lg:w-full">
        <BrowserFrame src={p.image} alt={`${p.title} screenshot`} url={p.webapp} tall={p.imageTall} fillHeight className="project-browser" />
      </Link>
      <div className="flex min-w-0 flex-col py-1 lg:py-2">
        <p className="project-index font-mono text-xs uppercase tracking-[0.16em] text-muted">
          <span className="font-medium text-accent">{String(p.order ?? index + 1).padStart(2, "0")}</span>
          <span aria-hidden="true" className="mx-2 text-line">/</span>
          Selected project
        </p>
        <p className="mt-5 flex items-center gap-2 text-xs font-medium uppercase tracking-[0.12em] text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" /> {p.status}
        </p>
        <h3 className="mt-2 font-display text-2xl leading-tight sm:text-[1.75rem]"><Link to={`/projects/${p.slug}`} className="rounded-sm transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{p.title}</Link></h3>
        <p className="mt-2 text-base leading-relaxed text-ink/90">{p.tagline}</p>
        <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.9375rem]">{p.summary}</p>
        {p.stats.length > 0 && (
          <dl className="mt-4 flex gap-6">
            {p.stats.map((s) => (
              <div key={s.label}>
                <dt className="sr-only">{s.label}</dt>
                <dd className="text-sm text-muted"><span className="text-base font-semibold text-ink">{s.value}</span> {s.label}</dd>
              </div>
            ))}
          </dl>
        )}
        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Technologies">
          {p.tags.slice(0, 7).map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
        <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
          <Link to={`/projects/${p.slug}`} className="btn btn-primary">Case study <FiArrowRight aria-hidden="true" /></Link>
          <a href={p.webapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">Live demo <FiExternalLink aria-hidden="true" /></a>
          <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} source code on GitHub`} className="btn btn-ghost !px-3"><FiGithub aria-hidden="true" /></a>
        </div>
      </div>
    </li>
  );
}

function Compact({ p }) {
  return (
    <li className="min-w-0">
      <Link to={`/projects/${p.slug}`} className="group/card block h-full rounded-xl border border-line bg-surface p-4 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-lg">
        <BrowserFrame src={p.image} alt={`${p.title} screenshot`} url={p.webapp} tall={p.imageTall} className="!rounded-lg" />
        <h3 className="mt-4 text-base group-hover/card:text-accent">{p.title}</h3>
        <p className="mt-1 text-sm text-muted">{p.tagline}</p>
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies">
          {p.tags.slice(0, 4).map((t) => <li key={t} className="chip">{t}</li>)}
        </ul>
      </Link>
    </li>
  );
}

export default function Projects() {
  const [cat, setCat] = useState("All");
  const showFilter = projects.length >= FILTER_FROM && categories.length > 1;
  const visible = projects.filter((p) => cat === "All" || p.category === cat);
  const featured = visible.filter((p) => p.featured);
  const more = visible.filter((p) => !p.featured);

  return (
    <Section id="projects" title="Projects" intro="Full-stack apps with real auth, payments and admin tooling. Each has a case study." revealContent={false}>
      {showFilter && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Filter projects by type">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              aria-pressed={cat === c}
              className={`rounded-md border px-3 py-1.5 text-sm transition-colors ${cat === c ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface text-muted hover:text-ink"}`}
            >
              {c}
            </button>
          ))}
        </div>
      )}

      {featured.length > 0 && <ol className="space-y-5">{featured.map((p, index) => <Featured key={p.slug} p={p} index={index} />)}</ol>}

      {more.length > 0 && (
        <div className={featured.length ? "mt-14 border-t border-line pt-10" : ""}>
          {featured.length > 0 && <h3 className="mb-5 text-lg">More projects</h3>}
          <ul className="grid gap-5 sm:grid-cols-2">{more.map((p) => <Compact key={p.slug} p={p} />)}</ul>
        </div>
      )}

      {visible.length === 0 && <p className="text-muted">No projects in this category yet.</p>}
    </Section>
  );
}
