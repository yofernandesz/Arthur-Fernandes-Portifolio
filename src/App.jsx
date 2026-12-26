import { useEffect, useRef, useState } from 'react';
import { Header, ScrollNavigation } from './components/Header.jsx';
import { About, Hero } from './components/Profile.jsx';
import { Skills } from './components/Skills.jsx';
import { Projects } from './components/Projects.jsx';
import { Contact, Footer } from './components/Contact.jsx';
import { sections } from './data/portfolio.js';

export default function App() {
  const [active, setActive] = useState(sections[0].id);
  const [scrolled, setScrolled] = useState(false);
  const progress = useRef(null);

  useEffect(() => {
    const landmarks = sections.map(({ id }) => document.getElementById(id));
    const heroMedia = landmarks[0].querySelector('.hero-media');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function measure() {
      frame = 0;
      const { scrollY, innerHeight } = window;
      const root = document.documentElement;
      const maxScroll = root.scrollHeight - innerHeight;
      const atBottom = maxScroll > 0 && scrollY >= maxScroll - 2;
      const marker = Math.min(innerHeight * 0.33, 260);
      const current = atBottom ? landmarks.at(-1) :
        landmarks.findLast((section) => section.getBoundingClientRect().top <= marker);
      setActive(current?.id ?? landmarks[0].id);
      setScrolled(scrollY > 12);
      // O índice lateral fica sobre fundos claros e escuros: acompanha o que está atrás dele.
      const behind = landmarks.findLast((section) => section.getBoundingClientRect().top <= innerHeight / 2);
      root.dataset.tone = behind?.matches('.theme-light, .contact') ? 'light' : 'dark';
      progress.current.style.transform = `scaleX(${maxScroll > 0 ? scrollY / maxScroll : 0})`;

      if (!reducedMotion.matches && scrollY <= innerHeight) {
        heroMedia.style.setProperty('--drift', `${Math.round(scrollY * 0.16)}px`);
      }
    }

    function scheduleMeasure() {
      if (!frame) frame = window.requestAnimationFrame(measure);
    }

    const resize = new ResizeObserver(scheduleMeasure);
    resize.observe(document.body);
    window.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure, { passive: true });

    if (window.scrollY === 0) {
      const initialSection = document.getElementById(window.location.hash.slice(1));
      initialSection?.scrollIntoView({ behavior: 'instant' });
    }

    scheduleMeasure();

    const reveal = 'IntersectionObserver' in window && new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add('is-visible');
        observer.unobserve(target);
      });
    }, { threshold: 0.12 });

    if (reveal) {
      document.querySelectorAll('[data-reveal]').forEach((element) => {
        element.classList.add('will-reveal');
        reveal.observe(element);
      });
    }

    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', scheduleMeasure);
      window.removeEventListener('scroll', scheduleMeasure);
      resize.disconnect();
      if (reveal) reveal.disconnect();
    };
  }, []);

  return (
    <>
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Header active={active} scrolled={scrolled} />
      <div className="scroll-progress" ref={progress} aria-hidden="true" />
      <ScrollNavigation active={active} />
      <main id="conteudo" tabIndex={-1}>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
