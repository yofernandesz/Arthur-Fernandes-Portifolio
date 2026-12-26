import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';

const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const subscribeToMotion = (notify) => {
  motionQuery.addEventListener('change', notify);
  return () => motionQuery.removeEventListener('change', notify);
};
const prefersStill = () => motionQuery.matches;

const DRAG_THRESHOLD = 6;

// Move a faixa em laço contínuo. A velocidade sempre converge aos poucos para o alvo:
// parar no cursor, soltar um arraste e acelerar com a rolagem usam a mesma transição.
function useDrift(direction, still) {
  const windowRef = useRef(null);
  const trackRef = useRef(null);
  const drift = useRef({ offset: 0, speed: 0, width: 0, hovered: false, focused: false, drag: null, dragged: false });
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    if (still) return undefined;
    const state = drift.current;
    const view = windowRef.current;
    const track = trackRef.current;
    let frame = 0;
    let last = 0;
    let lastScroll = window.scrollY;

    function step(now) {
      const elapsed = Math.min((now - last) / 1000, 0.05);
      last = now;
      const scrollSpeed = elapsed ? Math.abs(window.scrollY - lastScroll) / elapsed : 0;
      lastScroll = window.scrollY;

      if (!state.drag) {
        const cruise = Math.min(view.clientWidth * 0.03 + 18, 62);
        const target = state.hovered || state.focused ? 0 : direction * (cruise + Math.min(scrollSpeed * 0.12, 160));
        state.speed += (target - state.speed) * (1 - Math.exp(-elapsed * 4));
        if (!state.focused) state.offset += state.speed * elapsed;
      }
      if (state.width) {
        const position = ((state.offset % state.width) + state.width) % state.width;
        track.style.transform = `translate3d(${-position}px, 0, 0)`;
      }
      frame = window.requestAnimationFrame(step);
    }

    const resize = new ResizeObserver(() => {
      state.width = track.firstElementChild.getBoundingClientRect().width;
      if (state.width) setCopies(Math.ceil(view.clientWidth / state.width) + 1);
    });
    resize.observe(view);
    resize.observe(track.firstElementChild);

    // Fora da tela, nada é calculado.
    const visibility = new IntersectionObserver(([entry]) => {
      window.cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      lastScroll = window.scrollY;
      frame = window.requestAnimationFrame(step);
    });
    visibility.observe(view);

    return () => {
      window.cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      track.style.transform = '';
      Object.assign(state, { hovered: false, focused: false, drag: null });
    };
  }, [direction, still]);

  function release() {
    drift.current.drag = null;
  }

  const handlers = still ? {} : {
    onPointerEnter: (event) => { if (event.pointerType === 'mouse') drift.current.hovered = true; },
    onPointerLeave: () => { drift.current.hovered = false; },
    onPointerDown(event) {
      if (event.button !== 0) return;
      const state = drift.current;
      state.dragged = false;
      state.speed = 0;
      state.drag = { start: event.clientX, x: event.clientX, time: event.timeStamp };
    },
    onPointerMove(event) {
      const state = drift.current;
      if (!state.drag) return;
      if (!state.dragged) {
        if (Math.abs(event.clientX - state.drag.start) < DRAG_THRESHOLD) return;
        state.dragged = true;
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      const moved = state.drag.x - event.clientX;
      const elapsed = Math.max(event.timeStamp - state.drag.time, 1) / 1000;
      state.offset += moved;
      state.speed = Math.max(-1400, Math.min(1400, moved / elapsed));
      Object.assign(state.drag, { x: event.clientX, time: event.timeStamp });
    },
    onPointerUp: release,
    onPointerCancel: release,
    onDragStart: (event) => event.preventDefault(),
    // Terminar um arraste sobre um link não deve abri-lo.
    onClickCapture(event) {
      if (drift.current.dragged) event.preventDefault();
      drift.current.dragged = false;
    },
    // Pelo teclado, a faixa para e traz o item em foco para o centro.
    onFocus(event) {
      if (!event.target.matches(':focus-visible')) return;
      const state = drift.current;
      const item = event.target.closest('li');
      const centered = item.offsetLeft - (windowRef.current.clientWidth - item.offsetWidth) / 2;
      state.focused = true;
      state.speed = 0;
      state.offset = Math.max(0, Math.min(centered, state.width - 1));
    },
    onBlur: () => { drift.current.focused = false; },
  };

  return { windowRef, trackRef, copies: still ? 1 : copies, handlers };
}

function SkillItem({ item, index, clone }) {
  const project = portfolio.projects.find(({ technologies }) => technologies.includes(item));
  return (
    <li style={{ '--i': index }}>
      {project ? (
        <a href={`#project-${project.id}`} tabIndex={clone ? -1 : undefined}>
          {item}<small><span className="visually-hidden">, usado em </span>{project.name} <ArrowUpRight size={12} aria-hidden="true" /></small>
        </a>
      ) : item}
    </li>
  );
}

function SkillLane({ group, items, direction, still }) {
  const { windowRef, trackRef, copies, handlers } = useDrift(direction, still);
  return (
    <div className="skill-group" data-reveal>
      <h3 className="shell">{group}</h3>
      <div className="skill-window" ref={windowRef} {...handlers}>
        <div className="skill-track" ref={trackRef}>
          {Array.from({ length: copies }, (_, copy) => (
            <ul key={copy} aria-hidden={copy > 0 || undefined}>
              {items.map((item, index) => <SkillItem key={item} item={item} index={index} clone={copy > 0} />)}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Skills() {
  const reducedMotion = useSyncExternalStore(subscribeToMotion, prefersStill);
  const [stopped, setStopped] = useState(false);
  const still = reducedMotion || stopped;

  return (
    <section id="competencias" aria-labelledby="skills-title" className="skills theme-light section-space" tabIndex={-1}>
      <div className="shell section-heading" data-reveal>
        <h2 id="skills-title">Tecnologias e ferramentas</h2>
        <div>
          <p>Tecnologias que estudo e com as quais exploro diferentes etapas do desenvolvimento de software. As que trazem o nome de um projeto levam até ele.</p>
          {!reducedMotion && (
            <button className="button button-text skill-toggle" type="button" onClick={() => setStopped(!stopped)}>
              {stopped ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              {stopped ? 'Retomar movimento' : 'Parar e ver a lista'}
            </button>
          )}
        </div>
      </div>
      <div className="skill-lanes" data-still={still || undefined}>
        {portfolio.skills.map(({ group, items }, index) => (
          <SkillLane key={group} group={group} items={items} direction={index % 2 ? -1 : 1} still={still} />
        ))}
      </div>
    </section>
  );
}
