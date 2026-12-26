import { useEffect, useRef, useState } from 'react';
import { Gift } from 'lucide-react';
import { prefersStill } from '../lib/motion.js';
import { ProjectMedia } from './ProjectMedia.jsx';

const DRAG_THRESHOLD = 6;
const ease = (k) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

// Laço do For You: `pull` vai de 0 (atado) a 1 (desfeito) e encolhe as alças enquanto as pontas crescem.
function Bow({ pull }) {
  const slack = Math.max(1 - pull, 0.02);
  const loop = (side) => {
    const at = (x, y) => `${(x * side * slack).toFixed(1)},${(y * (0.35 + 0.65 * slack)).toFixed(1)}`;
    return (
      <g key={side}>
        <path fill={`url(#bow-${side < 0 ? 'a' : 'b'})`} d={`M0,-10 C${at(38, -62)} ${at(112, -112)} ${at(160, -82)} C${at(196, -56)} ${at(186, 34)} ${at(150, 48)} C${at(108, 62)} ${at(44, 34)} 0,12Z`} />
        <path fill="url(#bow-inside)" d={`M${at(34, -8)} C${at(70, -46)} ${at(116, -72)} ${at(142, -56)} C${at(160, -40)} ${at(152, 12)} ${at(132, 20)} C${at(100, 26)} ${at(66, 12)} ${at(34, -2)}Z`} />
        <path fill="none" stroke="#ffc2da" strokeOpacity=".6" strokeWidth="2" strokeLinecap="round" d={`M${at(30, -38)} C${at(70, -82)} ${at(118, -104)} ${at(154, -78)}`} />
      </g>
    );
  };
  const tail = (side, length) => {
    const spread = 74 * side * (1 - 0.55 * pull);
    const end = length + 57.6 * pull;
    const at = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
    return (
      <path key={`tail${side}`} fill={`url(#bow-${side < 0 ? 'b' : 'a'})`}
        d={`M${at(-12 * side, 4)} C${at(6 * side, end * 0.35)} ${at(spread * 0.5, end * 0.5)} ${at(spread - 20 * side, end)} L${at(spread + 6 * side, end - 15)} L${at(spread + 28 * side, end - 8)} C${at(spread * 0.85 + 16 * side, end * 0.5)} ${at(30 * side, end * 0.3)} ${at(14 * side, 2)}Z`} />
    );
  };

  return (
    <svg viewBox="-200 -130 400 400" aria-hidden="true">
      <defs>
        <linearGradient id="bow-a" x2="1" y2="1">
          <stop offset="0" stopColor="#ff86b7" /><stop offset=".35" stopColor="#e0347f" /><stop offset=".6" stopColor="#ff6fa9" /><stop offset="1" stopColor="#a3155a" />
        </linearGradient>
        <linearGradient id="bow-b" x1="1" x2="0" y2="1">
          <stop offset="0" stopColor="#f7679f" /><stop offset=".4" stopColor="#c9236c" /><stop offset=".65" stopColor="#ff7db1" /><stop offset="1" stopColor="#8d0f4b" />
        </linearGradient>
        <linearGradient id="bow-inside" x2="0" y2="1"><stop offset="0" stopColor="#5c0732" /><stop offset="1" stopColor="#a8195d" /></linearGradient>
      </defs>
      {tail(-1, 150)}{tail(1, 176)}{loop(-1)}{loop(1)}
      <g transform={`scale(${(0.55 + 0.45 * (1 - pull)).toFixed(2)})`}>
        <path fill="url(#bow-a)" d="M-25,-23 C-12,-31 14,-31 26,-22 C33,-6 32,12 25,25 C10,32 -12,32 -25,24 C-32,10 -32,-8 -25,-23Z" />
        <path fill="none" stroke="#8d0f4b" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" d="M-12,-24 C-17,-6 -15,10 -10,25 M9,-25 C13,-8 13,8 8,26" />
      </g>
    </svg>
  );
}

const WINGS = [['#8fb4f2', '#4a63b8'], ['#b79bf5', '#5b38b8'], ['#dfe6ff', '#7286c9'], ['#f59cc4', '#b01b62']];
const FLIGHTS = Array.from({ length: 10 }, (_, index) => {
  const angle = (index / 10) * Math.PI * 2 + (index % 3) * 0.2;
  return {
    '--x': `${(Math.cos(angle) * 58).toFixed(1)}cqw`,
    '--y': `${(Math.sin(angle) * 58 - 14).toFixed(1)}cqh`,
    '--turn': `${Math.round(Math.cos(angle) * 40)}deg`,
    '--size': (0.55 + (index % 4) * 0.2).toFixed(2),
    '--i': index,
  };
});

function Butterflies() {
  return (
    <div className="butterflies" aria-hidden="true">
      {FLIGHTS.map((flight, index) => {
        const [upper, lower] = WINGS[index % WINGS.length];
        const wing = (
          <g className="butterfly-wing">
            <path fill={upper} d="M1,0 C8,-24 34,-32 36,-17 C37,-5 18,2 1,2Z" />
            <path fill={lower} d="M1,1 C14,2 29,9 24,21 C18,30 5,17 1,3Z" />
          </g>
        );
        return (
          <svg key={flight['--i']} viewBox="-40 -36 80 72" style={flight}>
            {wing}<g transform="scale(-1 1)">{wing}</g>
            <path d="M0,-9V13" stroke="#1b1440" strokeWidth="2.6" strokeLinecap="round" />
          </svg>
        );
      })}
    </div>
  );
}

// Puxar o laço (toque, arraste ou teclado) desfaz a fita e abre o cetim sobre a tela real do projeto.
export function GiftStage({ project, onPreview }) {
  const [phase, setPhase] = useState('wrapped'); // wrapped · moving · open
  const [pull, setPull] = useState(0);
  const [live, setLive] = useState(false);
  const [released, setReleased] = useState(false);
  const canvas = useRef(null);
  const control = useRef(null);
  const cloth = useRef({ paint: null, open: 0, untied: 0, tween: 0, drag: null, dragged: false, visible: false });
  const wrapped = phase !== 'open';

  // O tecido só é desenhado com o palco na tela e o presente fechado.
  useEffect(() => {
    if (!wrapped) return undefined;
    const state = cloth.current;
    const element = canvas.current;
    let frame = 0;
    let gone = false;

    // Com movimento reduzido, um único quadro basta.
    function draw() {
      state.paint?.(prefersStill() ? 4 : performance.now() / 1000, state.open, state.untied);
    }
    function step() {
      draw();
      if (!prefersStill()) frame = window.requestAnimationFrame(step);
    }
    function lose() {
      window.cancelAnimationFrame(frame);
      state.paint = null;
      setLive(false);
    }
    async function start() {
      if (!state.paint) {
        const { createSatin } = await import('../lib/satin.js');
        if (gone) return;
        state.paint = createSatin(element);
        if (!state.paint) return;
      }
      setLive(true);
      window.cancelAnimationFrame(frame);
      if (state.visible) step();
    }

    const visibility = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      window.cancelAnimationFrame(frame);
      if (entry.isIntersecting) start().catch(() => setLive(false));
    }, { rootMargin: '120px' });
    visibility.observe(element);
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    element.addEventListener('webglcontextlost', lose);

    return () => {
      gone = true;
      window.cancelAnimationFrame(frame);
      visibility.disconnect();
      resize.disconnect();
      element.removeEventListener('webglcontextlost', lose);
    };
  }, [wrapped]);

  useEffect(() => {
    const state = cloth.current;
    return () => window.cancelAnimationFrame(state.tween);
  }, []);

  function tween(duration, step) {
    const state = cloth.current;
    window.cancelAnimationFrame(state.tween);
    return new Promise((resolve) => {
      const start = performance.now();
      (function next() {
        const k = Math.min(1, (performance.now() - start) / duration);
        step(ease(k));
        if (k < 1) state.tween = window.requestAnimationFrame(next);
        else resolve();
      }());
    });
  }

  async function unwrap() {
    if (phase !== 'wrapped') return;
    const state = cloth.current;
    setPhase('moving');
    if (!prefersStill()) {
      const from = pull;
      await tween(500 * (1 - from) + 80, (k) => setPull(from + (1 - from) * k));
      setReleased(true);
      await tween(550, (k) => { state.untied = k; });
      await tween(1500, (k) => {
        state.open = k;
        canvas.current.parentElement.style.setProperty('--open', k);
      });
    }
    setPhase('open');
    // O laço some ao abrir: o foco segue para o botão que embrulha de novo.
    control.current?.focus({ preventScroll: true });
  }

  async function wrap() {
    const state = cloth.current;
    const still = prefersStill();
    setReleased(false);
    setPull(still ? 0 : 1);
    Object.assign(state, still ? { open: 0, untied: 0 } : { open: 1, untied: 1 });
    setPhase(still ? 'wrapped' : 'moving');
    if (!still) {
      await tween(1200, (k) => {
        state.open = 1 - k;
        canvas.current.parentElement.style.setProperty('--open', 1 - k);
      });
      await tween(750, (k) => {
        state.untied = 1 - k;
        setPull(1 - k);
      });
      setPhase('wrapped');
    }
  }

  function letGo(event) {
    const state = cloth.current;
    if (!state.drag) return;
    state.drag = null;
    if (!state.dragged || phase !== 'wrapped') return;
    if (event.type === 'pointerup' && pull > 0.4) {
      unwrap();
      return;
    }
    const from = pull;
    tween(300, (k) => setPull(from * (1 - k)));
  }

  // Os dois botões valem para toque, mouse e teclado; o laço também aceita ser arrastado.
  const drag = {
    onPointerDown(event) {
      if (event.button !== 0 || phase !== 'wrapped') return;
      Object.assign(cloth.current, { drag: { x: event.clientX, y: event.clientY }, dragged: false });
    },
    onPointerMove(event) {
      const state = cloth.current;
      if (!state.drag || phase !== 'wrapped') return;
      const distance = Math.hypot(event.clientX - state.drag.x, event.clientY - state.drag.y);
      if (!state.dragged) {
        if (distance < DRAG_THRESHOLD) return;
        state.dragged = true;
        window.cancelAnimationFrame(state.tween);
        event.currentTarget.setPointerCapture(event.pointerId);
      }
      setPull(Math.min(0.95, distance / (event.currentTarget.clientWidth * 0.6)));
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
    // O arraste já decidiu o que fazer; toque simples, Enter e espaço abrem.
    onClick(event) {
      const { dragged } = cloth.current;
      cloth.current.dragged = false;
      if (!dragged || event.detail === 0) unwrap();
    },
  };

  return (
    <figure className="project-figure" data-reveal="stage">
      <div className="project-stage gift-stage">
        <div className="gift-content" inert={wrapped}>
          <ProjectMedia image={project.image} onPreview={onPreview} />
        </div>
        <div className={`gift-wrap${live ? ' is-live' : ''}${released ? ' is-released' : ''}`} hidden={!wrapped}>
          <canvas ref={canvas} aria-hidden="true" />
          <button className={`gift-bow${pull > 0 ? ' is-pulled' : ''}`} type="button" aria-disabled={phase === 'moving' || undefined}
            aria-label="Puxar a fita e abrir o presente" {...drag}>
            <Bow pull={pull} />
            <span aria-hidden="true">Puxe a fita</span>
          </button>
        </div>
        {released && <Butterflies />}
      </div>
      <div className="gift-control">
        <p>{wrapped ? 'Puxe o laço para abrir, como faz quem recebe o presente.' : 'Presente aberto: a lua daquela noite e o tempo juntos desde então.'}</p>
        <button className="button button-text" type="button" ref={control} aria-disabled={phase === 'moving' || undefined}
          onClick={wrapped ? unwrap : wrap}>
          <Gift size={16} aria-hidden="true" /> {wrapped ? 'Abrir o presente' : 'Embrulhar de novo'}
        </button>
      </div>
    </figure>
  );
}
