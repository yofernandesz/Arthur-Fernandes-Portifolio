import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, GitBranch, X, ZoomIn } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';
import { Media, SectionLabel } from './Editorial.jsx';

function ProjectMedia({ image, cover, className, onPreview }) {
  const media = <Media image={image} cover={cover} width={1040} height={693} />;

  if (!onPreview || !image) {
    return className ? <div className={className}>{media}</div> : media;
  }

  return (
    <button className={`project-enlarge${className ? ` ${className}` : ''}`} type="button"
      aria-label={`Ampliar ${image.caption}`} aria-haspopup="dialog"
      onClick={(event) => onPreview(image, event.currentTarget)}>
      {media}
      <span className="project-enlarge-icon" aria-hidden="true"><ZoomIn size={18} /></span>
    </button>
  );
}

function Project({ project, index, onPreview }) {
  const { id, name, description, category, technologies, challenge, solution, featured, image, cover, screenshots, demo, repository } = project;
  const portraitScreen = image?.screenshot && image.height > image.width;

  return (
    <article className={`project${featured ? ' project-featured' : ''}`} aria-labelledby={`project-${id}`}
      data-reveal style={{ '--delay': `${index % 3 * 90}ms` }}>
      <figure className="project-figure">
        <ProjectMedia image={image} cover={cover} onPreview={onPreview}
          className={`project-image${image?.screenshot ? ' project-image-screen' : ''}${portraitScreen ? ' project-image-portrait' : ''}`} />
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
                  <ProjectMedia image={screenshot} onPreview={onPreview} />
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
  const [preview, setPreview] = useState(null);
  const previewDialog = useRef(null);
  const previewTrigger = useRef(null);

  useEffect(() => {
    if (preview) previewDialog.current.showModal();
  }, [preview]);

  function openPreview(image, trigger) {
    previewTrigger.current = trigger;
    setPreview(image);
  }

  function closePreview() {
    setPreview(null);
    previewTrigger.current?.focus({ preventScroll: true });
    previewTrigger.current = null;
  }

  return (
    <section id="projetos" aria-labelledby="projects-title" className="projects section-space" tabIndex={-1}>
      <div className="shell">
        <div className="section-heading" data-reveal>
          <div><SectionLabel>Portfólio</SectionLabel><h2 id="projects-title">Projetos <em>selecionados.</em></h2></div>
          <p>Experimentos e aplicações em que exploro ideias de desenvolvimento web e mobile.</p>
        </div>
        <div className="projects-grid">
          {portfolio.projects.map((project, index) => (
            <Project key={project.id} project={project} index={index}
              onPreview={project.enlargeScreenshots ? openPreview : undefined} />
          ))}
        </div>
      </div>
      <dialog className="project-preview" ref={previewDialog} aria-labelledby="project-preview-title" onClose={closePreview}>
        <div className="project-preview-header">
          <h2 id="project-preview-title">{preview?.caption}</h2>
          <form method="dialog">
            <button type="submit" aria-label="Fechar imagem ampliada"><X size={22} aria-hidden="true" /></button>
          </form>
        </div>
        {preview && <Media image={preview} eager />}
      </dialog>
    </section>
  );
}
