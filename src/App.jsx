import { useEffect, useRef, useState } from 'react';
import { Header, ScrollNavigation } from './components/Header.jsx';
import { About, Hero, Skills } from './components/Profile.jsx';
import { Projects } from './components/Projects.jsx';
import { Contact, Footer } from './components/Contact.jsx';
import { sections } from './data/portfolio.js';

export default function App() {
  const [active, setActive] = useState(sections[0].id);
  const [scrolled, setScrolled] = useState(false);
  const progress = useRef(null);

  useEffect(() => {
    const landmarks = sections.map(({ id }) => document.getElementById(id));
    const heroMedia = landmarks[0].querySelector('.portrait-media');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function measure() {
      frame = 0;
      const { scrollY, innerHeight } = window;
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      const atBottom = maxScroll > 0 && scrollY >= maxScroll - 2;
      const marker = Math.min(innerHeight * 0.33, 260);
      const current = atBottom ? landmarks.at(-1) :
        landmarks.findLast((section) => section.getBoundingClientRect().top <= marker);
      setActive(current?.id ?? landmarks[0].id);
      setScrolled(scrollY > 12);
      progress.current.style.transform = `scaleX(${maxScroll > 0 ? scrollY / maxScroll : 0})`;

      if (!reducedMotion.matches && scrollY <= innerHeight) {
        heroMedia.style.setProperty('--drift', `${Math.min(scrollY * 0.045, 18)}px`);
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
      const initialSection = landmarks.find(({ id }) => `#${id}` === window.location.hash);
      initialSection?.scrollIntoView({ behavior: 'instant' });
    }

    scheduleMeasure();

    const reveal = 'IntersectionObserver' in window && new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        target.classList.add('is-visible');
        observer.unobserve(target);
      });
    }, { threshold: 0.08 });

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
      <Header active={active === 'competencias' ? 'sobre' : active} scrolled={scrolled} />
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
