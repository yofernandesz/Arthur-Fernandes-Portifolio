import { ArrowDownRight, ArrowUpRight, Cloud, CodeXml, Database, GitBranch, LayoutPanelTop } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';
import { Media, SectionLabel } from './Editorial.jsx';

export function Hero() {
  const { name, hero, role } = portfolio;
  return (
    <section id="inicio" aria-labelledby="hero-title" className="hero" tabIndex={-1}>
      <div className="shell hero-inner">
        <div className="hero-copy">
          <p className="hero-role hero-in">{role}</p>
          <h1 className="hero-in" id="hero-title">{name.split(' ')[0]}<br /><em>{name.split(' ').slice(1).join(' ')}.</em></h1>
          <p className="hero-subtitle hero-in">{hero.headline}</p>
          <p className="hero-description hero-in">{hero.description}</p>
          <div className="hero-actions hero-in">
            <a className="button button-primary" href="#projetos">Explorar projetos <ArrowUpRight size={17} aria-hidden="true" /></a>
            <a className="button button-text" href="#sobre">Sobre mim <ArrowDownRight size={16} aria-hidden="true" /></a>
          </div>
        </div>
        <figure className="hero-figure hero-in">
          <div className="portrait-frame">
            <div className="portrait-media">
              <Media image={hero.photo} cover={hero.cover} width={800} height={1000} eager />
            </div>
          </div>
          <figcaption>{hero.photo ? name : 'Estudo de luz e arquitetura'}</figcaption>
        </figure>
      </div>
    </section>
  );
}

export function About() {
  const { about, name } = portfolio;
  const facts = [
    ['Interesses', about.interests],
    ['Objetivos', about.goals],
    ['Formação', about.education],
    ['Trajetória', about.experience],
  ].filter(([, value]) => value);

  return (
    <section id="sobre" aria-labelledby="about-title" className="about section-space" tabIndex={-1}>
      <div className="shell about-grid">
        <figure className="about-figure" data-reveal="image">
          <div className="about-media">
            <Media image={about.photo} cover={about.cover} width={680} height={800} />
          </div>
          <figcaption>{about.photo ? name : 'Estudo de forma e textura'}</figcaption>
        </figure>
        <div className="about-copy" data-reveal="slide">
          <SectionLabel>Sobre mim</SectionLabel>
          <h2 id="about-title">Prazer, eu sou <em>Arthur.</em></h2>
          <p>{about.intro}</p>
          <p>{about.approach}</p>
          <dl className="about-facts">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}

const skillIcons = { layout: LayoutPanelTop, code: CodeXml, database: Database, branch: GitBranch, cloud: Cloud };
const skillEmojis = {
  JavaScript: '✨',
  Django: '🌐',
  Python: '🐍',
  Java: '☕',
  PHP: '🐘',
  'C++': '⚙️',
  SQLite: '📁',
  MySQL: '🐬',
  Supabase: '⚡',
  MongoDB: '🍃',
  NeonDB: '💡',
};

export function Skills() {
  return (
    <section id="competencias" aria-labelledby="skills-title" className="skills section-space" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading" data-reveal>
          <div><SectionLabel>Competências</SectionLabel><h2 id="skills-title">Tecnologias <em>e ferramentas.</em></h2></div>
          <p>Tecnologias que estudo e com as quais exploro diferentes etapas do desenvolvimento de software.</p>
        </div>
        <div className="skills-grid">
          {portfolio.skills.map(({ group, icon, items }, index) => {
            const Icon = skillIcons[icon] ?? CodeXml;
            return (
              <article className="skill-group" key={group} data-reveal style={{ '--delay': `${index * 65}ms` }}>
                <Icon size={23} strokeWidth={1.4} aria-hidden="true" />
                <h3>{group}</h3>
                <ul className="tags">
                  {items.map((item) => (
                    <li key={item}>
                      {skillEmojis[item] && <span className="skill-emoji" aria-hidden="true">{skillEmojis[item]}</span>}
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
