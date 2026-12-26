import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';
import { pointerLight } from '../lib/visual.js';
import { Media } from './Editorial.jsx';

export function Hero() {
  const { name, hero, role } = portfolio;
  const [firstName, ...lastNames] = name.split(' ');
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero" tabIndex={-1} {...pointerLight}>
      <div className="hero-media">
        <div className="hero-photo"><Media image={hero.photo} cover={hero.cover} width={800} height={1000} eager /></div>
        <div className="hero-light" />
      </div>
      <div className="shell hero-copy">
        <h1 id="hero-title">
          <span className="line"><span>{firstName}</span></span>{' '}
          <span className="line"><em>{lastNames.join(' ')}</em></span>
        </h1>
        <p className="hero-role hero-in">{role}</p>
        <p className="hero-headline hero-in">{hero.headline}</p>
        <p className="hero-description hero-in">{hero.description}</p>
        <div className="hero-actions hero-in">
          <a className="button button-primary" href="#projetos">Explorar projetos <ArrowDown size={17} aria-hidden="true" /></a>
          <a className="button button-text" href="#contato">Entrar em contato</a>
        </div>
      </div>
    </section>
  );
}

export function About() {
  const { about } = portfolio;
  const facts = [
    ['Interesses', about.interests],
    ['Objetivos', about.goals],
    ['Formação', about.education],
    ['Trajetória', about.experience],
  ].filter(([, value]) => value);
  const words = about.intro.split(' ');

  return (
    <section id="sobre" aria-labelledby="about-title" className="about theme-light section-space" tabIndex={-1}>
      <div className="shell about-grid">
        <figure className="about-figure" data-reveal="image">
          <div className="about-media">
            <Media image={about.photo} cover={about.cover} width={680} height={800} sizes="(min-width: 768px) 38vw, 88vw" />
          </div>
        </figure>
        <div className="about-copy">
          <h2 id="about-title" data-reveal>Prazer, eu sou Arthur.</h2>
          <p className="about-intro" style={{ '--words': words.length }}>
            {words.map((word, index) => <span key={index} style={{ '--i': index }}>{word} </span>)}
          </p>
          <p className="about-approach" data-reveal>{about.approach}</p>
          <dl className="about-facts" data-reveal>
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

export function Skills() {
  return (
    <section id="competencias" aria-labelledby="skills-title" className="skills theme-light section-space" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading" data-reveal>
          <h2 id="skills-title">Tecnologias e ferramentas</h2>
          <p>Tecnologias que estudo e com as quais exploro diferentes etapas do desenvolvimento de software. As que trazem o nome de um projeto levam até ele.</p>
        </div>
        <div className="skill-index">
          {portfolio.skills.map(({ group, items }) => (
            <div className="skill-group" key={group} data-reveal>
              <h3>{group}</h3>
              <ul>
                {items.map((item, index) => {
                  const project = portfolio.projects.find(({ technologies }) => technologies.includes(item));
                  return (
                    <li key={item} style={{ '--i': index }}>
                      {project ? (
                        <a href={`#project-${project.id}`} aria-label={`${item}, usado em ${project.name}`}>
                          {item}<small>{project.name} <ArrowUpRight size={12} aria-hidden="true" /></small>
                        </a>
                      ) : item}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
