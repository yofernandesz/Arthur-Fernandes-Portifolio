import { useRef, useState } from 'react';
import { portfolio, sections } from '../data/portfolio.js';

export function Brand({ onClick }) {
  return (
    <a className="brand" href="#inicio" onClick={onClick}>
      <span className="brand-mark" aria-hidden="true">{portfolio.monogram}</span>
      <span className="brand-name">{portfolio.name}</span>
    </a>
  );
}

export function Header({ active, scrolled }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);

  function closeOnEscape(event) {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      toggle.current?.focus();
    }
  }

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${open ? ' menu-open' : ''}`}
      onKeyDown={closeOnEscape}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      <div className="shell header-inner">
        <Brand onClick={() => setOpen(false)} />
        <button className="menu-toggle" type="button" ref={toggle}
          aria-expanded={open} aria-controls="main-nav" aria-label={open ? 'Fechar menu' : 'Abrir menu'}
          onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
        <nav aria-label="Principal" id="main-nav" className="main-nav">
          {sections.map(({ id, label }, index) => (
            <a key={id} className={id === 'contato' ? 'nav-contact' : undefined}
              href={`#${id}`} aria-current={active === id ? 'location' : undefined}
              style={{ '--i': index }} onClick={() => setOpen(false)}>
              <span>{label}</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function ScrollNavigation({ active }) {
  return (
    <nav className="scroll-nav" aria-label="Seções">
      {sections.map(({ id, label }) => (
        <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
          <span>{label}</span>
        </a>
      ))}
    </nav>
  );
}
