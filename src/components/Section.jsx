// Two-column section: a sticky heading rail on the left, content on the right.
const SECTION_META = {
  projects: ["01", "Selected work"],
  experience: ["02", "Career path"],
  skills: ["03", "Toolkit"],
  github: ["04", "Code activity"],
  education: ["05", "Education"],
  contact: ["06", "Say hello"],
};

export default function Section({ id, title, intro, children, revealContent = true }) {
  const [number, label] = SECTION_META[id] ?? ["", title];

  return (
    <section id={id} className="portfolio-section scroll-mt-16 border-t border-line py-16 md:py-24" aria-labelledby={`${id}-title`}>
      <div className="container-page grid grid-cols-1 gap-8 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-12 lg:grid-cols-[15rem_minmax(0,1fr)]">
        <header className="md:sticky md:top-24 md:self-start" data-reveal>
          <p className="section-kicker">
            {number && <span className="text-accent">{number}</span>}
            <span aria-hidden="true" className="section-kicker-line" />
            <span>{label}</span>
          </p>
          <h2 id={`${id}-title`} className="mt-2 font-display text-3xl leading-tight md:text-[2rem] lg:text-[2.25rem]">{title}</h2>
          {intro && <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted md:text-[0.9375rem]">{intro}</p>}
        </header>
        <div
          className="min-w-0"
          data-reveal={revealContent ? "" : undefined}
          style={revealContent ? { "--reveal-delay": "90ms" } : undefined}
        >
          {children}
        </div>
      </div>
    </section>
  );
}
