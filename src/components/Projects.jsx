import { ArrowUpRight, GitBranch } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';
import { Media, SectionLabel } from './Editorial.jsx';

function Project({ project, index }) {
  const { id, name, description, category, technologies, challenge, solution, featured, image, cover, screenshots, demo, repository } = project;
  const portraitScreen = image?.screenshot && image.height > image.width;

  return (
    <article className={`project${featured ? ' project-featured' : ''}`} aria-labelledby={`project-${id}`}
      data-reveal style={{ '--delay': `${index % 3 * 90}ms` }}>
      <figure className="project-figure">
        <div className={`project-image${image?.screenshot ? ' project-image-screen' : ''}${portraitScreen ? ' project-image-portrait' : ''}`}>
          <Media image={image} cover={cover} width={1040} height={693} />
        </div>
        <figcaption>{image ? image.caption ?? name : 'Imagem conceitual'}</figcaption>
      </figure>
      <div className="project-content">
        <p className="project-category">{category}</p>
        <h3 id={`project-${id}`}>{name}</h3>
        <p>{description}</p>
        {technologies.length > 0 && <ul className="tags" aria-label={`Tecnologias de ${name}`}>
          {technologies.map((technology) => <li key={technology}>{technology}</li>)}
        </ul>}
        {(demo || repository) && <div className="project-links">
          {demo && <a className="project-demo" href={demo} target="_blank" rel="noopener noreferrer" aria-label={`Ver demonstração de ${name} (nova aba)`}>
            Ver demonstração <ArrowUpRight size={16} aria-hidden="true" />
          </a>}
          {repository && <a href={repository} target="_blank" rel="noopener noreferrer" aria-label={`Repositório de ${name} (nova aba)`}>
            <GitBranch size={16} aria-hidden="true" /> Repositório <ArrowUpRight size={16} aria-hidden="true" />
          </a>}
        </div>}
        {(challenge || solution) && (
          <details className="project-details">
            <summary>Desafio e solução</summary>
            <dl>
              {challenge && <div><dt>Desafio</dt><dd>{challenge}</dd></div>}
              {solution && <div><dt>Solução</dt><dd>{solution}</dd></div>}
            </dl>
          </details>
        )}
        {screenshots?.length > 0 && (
          <details className="project-details project-screens">
            <summary>Ver telas do {name}</summary>
            <div className={`project-screens-grid${portraitScreen ? ' project-screens-grid-portrait' : ''}`}>
              {screenshots.map((screenshot) => (
                <figure key={screenshot.src}>
                  <Media image={screenshot} />
                  <figcaption>{screenshot.caption}</figcaption>
                </figure>
              ))}
            </div>
          </details>
        )}
      </div>
    </article>
  );
}

export function Projects() {
  return (
    <section id="projetos" aria-labelledby="projects-title" className="projects section-space" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading" data-reveal>
          <div><SectionLabel>Portfólio</SectionLabel><h2 id="projects-title">Projetos <em>selecionados.</em></h2></div>
          <p>Experimentos e aplicações em que exploro ideias de desenvolvimento web e mobile.</p>
        </div>
        <div className="projects-grid">
          {portfolio.projects.map((project, index) => <Project key={project.id} project={project} index={index} />)}
        </div>
      </div>
    </section>
  );
}
