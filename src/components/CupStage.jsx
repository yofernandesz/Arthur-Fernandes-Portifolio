import { useEffect, useRef, useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { pointerLight } from '../lib/visual.js';
import { ProjectMedia } from './ProjectMedia.jsx';

// Desenhos do configurador do Soares Açaí, centrados em 0,0.
const PIECES = {
  morango: (
    <>
      <path d="M0 21C-15 13-19-4-11-13-5-18 5-18 11-13 19-4 15 13 0 21Z" fill="#D3202F" />
      <path d="M0 15C-9 9-12-3-7-9-3-12 3-12 7-9 12-3 9 9 0 15Z" fill="#F2707A" />
      <path d="M0 9C-4 5-5-2-3-6-1-8 1-8 3-6 5-2 4 5 0 9Z" fill="#FFE1DC" />
      <path d="M-11-13C-7-20 7-20 11-13 6-11 3-14 0-10-3-14-6-11-11-13Z" fill="#6FA32B" />
    </>
  ),
  banana: (
    <>
      <ellipse rx="18" ry="15" cy="2.5" fill="#D9B24F" />
      <ellipse rx="18" ry="15" fill="#FBE7A6" />
      <ellipse rx="13" ry="10.5" fill="#FFF3C9" />
      {[0, 120, 240].map((angle) => <ellipse key={angle} cy="-4" rx="1.6" ry="2.6" fill="#A9823A" transform={`rotate(${angle})`} />)}
    </>
  ),
  kiwi: (
    <>
      <circle r="17" fill="#8A6A35" /><circle r="15" fill="#8FBF35" /><circle r="5" fill="#F1F5CF" />
      {Array.from({ length: 10 }, (_, index) => <ellipse key={index} cy="-8.5" rx="1" ry="2" fill="#1D2410" transform={`rotate(${index * 36})`} />)}
    </>
  ),
  granola: (
    <>
      <path d="M-14 4Q-16-7-5-8 6-13 13-4 17 6 6 9-6 13-14 4Z" fill="#B7793A" />
      <ellipse cx="-6" cy="-1" rx="6" ry="4" fill="#E3B26B" transform="rotate(-20)" />
      <ellipse cx="5" cy="2" rx="6" ry="3.6" fill="#EFC98A" transform="rotate(30)" />
      <circle cx="3" cy="-5" r="2.6" fill="#7A4718" />
    </>
  ),
};

// Cada ingrediente tem lugares fixos: tirar um não desloca os outros. De trás para a frente.
const SLOTS = [
  ['kiwi', 122, 70, -12], ['banana', 180, 70, 14], ['morango', 150, 58, 4],
  ['banana', 98, 92, -20], ['granola', 206, 94, 18], ['kiwi', 170, 86, -10], ['granola', 132, 88, 8],
  ['morango', 76, 114, -26], ['kiwi', 226, 116, 24], ['morango', 192, 112, 16], ['banana', 152, 110, 0], ['granola', 112, 118, 10],
];

const INGREDIENTS = [
  { id: 'morango', label: 'Morango' },
  { id: 'banana', label: 'Banana' },
  { id: 'kiwi', label: 'Kiwi' },
  { id: 'granola', label: 'Granola' },
  { id: 'creme', label: 'Creme de Ninho' },
  { id: 'leite', label: 'Leite condensado' },
];

const HEAP = 'M40 132C36 104 62 100 74 86 88 60 118 62 136 48 158 34 184 50 196 64 220 66 230 84 236 98 260 104 264 118 260 132 230 158 70 158 40 132Z';
const inState = (active) => (active ? ' is-in' : '');
const listNames = new Intl.ListFormat('pt-BR');

function Cup({ chosen, poured }) {
  const has = (id) => poured && chosen.includes(id);
  const names = INGREDIENTS.filter(({ id }) => chosen.includes(id)).map(({ label }) => label.toLowerCase());

  return (
    <svg className="cup" viewBox="0 0 300 420" role="img"
      aria-label={`Copo ilustrado de açaí ${names.length ? `com ${listNames.format(names)}` : 'puro'}`}>
      <defs>
        <clipPath id="cup-body"><path d="M38 132Q150 158 262 132L228 388Q226 402 208 403H92Q74 402 72 388Z" /></clipPath>
        <linearGradient id="cup-shade">
          <stop offset="0" stopColor="#12001f" stopOpacity=".42" /><stop offset=".2" stopColor="#fff" stopOpacity=".2" />
          <stop offset=".34" stopColor="#fff" stopOpacity="0" /><stop offset=".74" stopColor="#12001f" stopOpacity="0" />
          <stop offset="1" stopColor="#12001f" stopOpacity=".5" />
        </linearGradient>
        <radialGradient id="cup-gloss" cx=".36" cy=".16" r=".95">
          <stop offset="0" stopColor="#fff" stopOpacity=".34" /><stop offset=".4" stopColor="#fff" stopOpacity=".04" />
          <stop offset="1" stopColor="#12001f" stopOpacity=".45" />
        </radialGradient>
      </defs>
      {/* A troca de nome da animação faz o copo balançar de novo a cada escolha. */}
      <g className={`cup-shake cup-shake-${chosen.length % 2}`}>
        <g clipPath="url(#cup-body)">
          <rect x="30" y="100" width="240" height="320" fill="#4A1152" />
          <path className={`cup-cream${inState(has('creme'))}`} d="M0 206C70 187 112 232 150 210S222 188 300 217V262C222 240 190 282 150 258S70 276 0 250Z" fill="#FCF1DA" />
          <path className={`cup-cream${inState(has('creme'))}`} d="M0 316C70 335 112 294 150 313S222 336 300 305V350C222 372 190 330 150 352S70 338 0 362Z" fill="#FCF1DA" />
          <rect x="30" y="100" width="240" height="320" fill="url(#cup-shade)" />
        </g>
        <path d={HEAP} fill="#4A1152" />
        <path d={HEAP} fill="url(#cup-gloss)" />
        <path d="M84 98Q124 76 160 84T224 104M112 68Q144 52 180 66" fill="none" stroke="#fff" strokeOpacity=".16" strokeWidth="5" strokeLinecap="round" />
        <g className={`cup-drizzle${inState(has('leite'))}`} fill="none" stroke="#F6E7C4" strokeLinecap="round" strokeLinejoin="round">
          <path pathLength="1" d="M58 112Q84 74 104 92T142 62Q160 50 166 74T206 78Q226 86 240 116" strokeWidth="10" />
          <path pathLength="1" d="M92 118V164" strokeWidth="9" />
          <path pathLength="1" d="M176 122V190" strokeWidth="9" />
          <path pathLength="1" d="M226 112V148" strokeWidth="9" />
        </g>
        {SLOTS.map(([id, x, y, angle], index) => (
          <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle}) scale(1.4)`}>
            <g className={`topping${inState(has(id))}`} style={{ '--i': index % 4 }}>
              <ellipse cy="13" rx="16" ry="5" fill="#12001f" opacity=".24" />{PIECES[id]}
            </g>
          </g>
        ))}
        <path d="M36 132Q150 160 264 132L229 389Q227 405 208 406H92Q73 405 71 389Z" fill="#fff" fillOpacity=".06" stroke="#fff" strokeOpacity=".5" strokeWidth="2.5" />
        <path d="M34 129Q150 160 266 129" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="5" strokeLinecap="round" />
        <path d="M55 172L79 366" stroke="#fff" strokeOpacity=".5" strokeWidth="8" strokeLinecap="round" />
        <path d="M241 200L227 296" stroke="#fff" strokeOpacity=".22" strokeWidth="5" strokeLinecap="round" />
      </g>
    </svg>
  );
}

// O visitante monta o copo como no cardápio: os ingredientes caem, o creme sobe e a calda escorre.
export function CupStage({ project, onPreview }) {
  const [chosen, setChosen] = useState(['morango', 'banana', 'leite']);
  const [poured, setPoured] = useState(!('IntersectionObserver' in window));
  const stage = useRef(null);

  // A primeira montagem espera o copo aparecer na tela.
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setPoured(true);
      observer.disconnect();
    }, { threshold: 0.35 });
    observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);

  function toggle(id) {
    setChosen((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  return (
    <figure className="project-figure" data-reveal="stage">
      <div className="project-stage" ref={stage} {...pointerLight}>
        <Cup chosen={chosen} poured={poured} />
        <ProjectMedia image={project.image} onPreview={onPreview} className="project-image" />
      </div>
      <div className="cup-control" role="group" aria-labelledby="cup-control-label">
        <p id="cup-control-label">Monte o copo</p>
        <div className="cup-options">
          {INGREDIENTS.map(({ id, label }) => {
            const active = chosen.includes(id);
            return (
              <button key={id} type="button" aria-pressed={active} onClick={() => toggle(id)}>
                {active ? <Check size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}{label}
              </button>
            );
          })}
        </div>
      </div>
    </figure>
  );
}
