import { FiDownload, FiGithub, FiLinkedin } from "react-icons/fi";
import { site } from "../data/site";
import StatusDot from "../components/StatusDot";
import RequestFlow from "../components/RequestFlow";
import { useNavigate, useLocation } from "react-router-dom";
import { goToSection } from "../lib";

export default function Hero({ replayToken }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <section id="top" className="hero-scene relative isolate pb-16 pt-28 md:pb-24 md:pt-36" aria-label="Introduction">
      <div aria-hidden="true" className="hero-grid" />
      <div className="container-page relative grid grid-cols-1 items-center gap-12 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] xl:gap-14">
        <div className="min-w-0">
          <div className="rise flex items-center gap-5">
            <img
              src={site.avatar}
              alt={`Portrait of ${site.name}`}
              width="480"
              height="480"
              fetchpriority="high"
              className="hero-avatar h-28 w-28 shrink-0 rounded-full border border-line bg-surface p-1 shadow-lg sm:h-40 sm:w-40"
            />
            <div className="min-w-0">
              <p className="text-lg font-semibold tracking-tight">{site.name}</p>
              <p className="text-sm text-muted">{site.role}</p>
              {site.availability.open && (
                <p className="mt-3 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted">
                  <StatusDot /> {site.availability.text}
                </p>
              )}
            </div>
          </div>

          <p className="hero-eyebrow rise" style={{ animationDelay: "120ms" }}>
            <span aria-hidden="true" className="hero-eyebrow-dot" />
            Full-stack development <span aria-hidden="true">/</span> React + Node.js
          </p>
          <h1 aria-label={site.headline} style={{ animationDelay: "180ms" }} className="rise mt-5 max-w-[14ch] font-display text-[clamp(3rem,5.8vw,4.65rem)] font-semibold leading-[0.99] tracking-[-0.055em]">
            {site.headline}
          </h1>
          <p style={{ animationDelay: "300ms" }} className="rise mt-6 max-w-[46ch] text-base leading-relaxed text-muted sm:text-lg">{site.summary}</p>

          <div style={{ animationDelay: "400ms" }} className="rise mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => goToSection(navigate, pathname, "projects")} className="btn btn-primary">
              View projects
            </button>
            <a href={site.resumeUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <FiDownload aria-hidden="true" /> Résumé
            </a>
            <a href={site.github.url} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className="btn btn-ghost !px-3">
              <FiGithub aria-hidden="true" />
            </a>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className="btn btn-ghost !px-3">
              <FiLinkedin aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="hero-flow-shell rise min-w-0" style={{ animationDelay: "280ms" }}>
          <RequestFlow replayToken={replayToken} />
        </div>
      </div>
    </section>
  );
}
