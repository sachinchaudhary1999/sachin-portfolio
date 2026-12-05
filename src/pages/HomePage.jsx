import { useEffect } from "react";
import Hero from "../sections/Hero";
import Projects from "../sections/Projects";
import Experience from "../sections/Experience";
import Skills from "../sections/Skills";
import GitHubActivity from "../sections/GitHubActivity";
import Education from "../sections/Education";
import Contact from "../sections/Contact";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

export default function HomePage({ replayToken }) {
  useDocumentTitle(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return undefined;

    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) return undefined;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("reveal-pending");
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -4% 0px" });

    targets.forEach((target) => {
      target.classList.add("reveal-pending");
      observer.observe(target);
    });

    return () => {
      observer.disconnect();
      targets.forEach((target) => target.classList.remove("reveal-pending", "is-visible"));
    };
  }, []);

  return (
    <main id="main">
      <Hero replayToken={replayToken} />
      <Projects />
      <Experience />
      <Skills />
      <GitHubActivity />
      <Education />
      <Contact />
    </main>
  );
}
