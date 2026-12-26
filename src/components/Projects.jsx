import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, GitBranch, X, ZoomIn } from 'lucide-react';
import { portfolio } from '../data/portfolio.js';
import { pointerLight, preloadMedia } from '../lib/visual.js';
import { Media } from './Editorial.jsx';

const isPortrait = (image) => image?.height > image?.width;

function ProjectMedia({ image, cover, className, onPreview }) {
  const media = <Media key={image?.src} image={image} cover={cover} width={1040} height={693} />;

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

// O visitante muda a luz do ambiente e vê a captura real correspondente do aplicativo.
function LightControl({ levels, level, onChange }) {
  const { lux, caption } = levels[level];
  const format = (value) => value.toLocaleString('pt-BR');
  return (
    <div className="light-control">
      <label htmlFor="light-level">Mude a luz do ambiente</label>
      <input id="light-level" type="range" min="0" max={levels.length - 1} step="1" value={level}
        aria-valuetext={`${format(lux)} lux, ${caption.split(' · ').at(-1)}`}
        onPointerEnter={() => preloadMedia(levels)} onFocus={() => preloadMedia(levels)}
        onChange={(event) => onChange(Number(event.target.value))} />
      <div className="light-scale" aria-hidden="true">
        {levels.map((item, index) => (
          <span key={item.lux} className={index === level ? 'is-current' : undefined}>{format(item.lux)} lux</span>
        ))}
      </div>
    </div>
  );
}

function Project({ project, onPreview }) {
  const { id, name, description, category, technologies, challenge, solution, featured, image, cover, screenshots = [], demo, repository } = project;
  const levels = [image, ...screenshots].filter((item) => item?.lux).sort((a, b) => a.lux - b.lux);
  const [level, setLevel] = useState(() => levels.indexOf(image));
  const shown = levels[level] ?? image;
  const companion = screenshots.find((item) => item.companion);

  return (
    <article className={`project project-${id}${featured ? ' project-featured' : ''}`} aria-labelledby={`project-${id}`}>
      <figure className="project-figure" data-reveal="stage">
        <div className="project-stage" style={levels.length ? { '--light': level / (levels.length - 1) } : undefined} {...pointerLight}>
          <ProjectMedia image={shown} cover={cover} onPreview={onPreview}
            className={`project-image${isPortrait(image) ? ' project-image-portrait' : ''}`} />
          {companion && <div className="project-companion"><Media image={{ ...companion, alt: '' }} /></div>}
        </div>
        {levels.length > 1 && <LightControl levels={levels} level={level} onChange={setLevel} />}
        {!image && <figcaption>Imagem conceitual</figcaption>}
      </figure>
      <div className="project-content" data-reveal>
        <div className="project-summary">
          <h3 id={`project-${id}`} tabIndex={-1}>{name}</h3>
          <p className="project-category">{category}</p>
          <p className="project-description">{description}</p>
          {technologies.length > 0 && <ul className="tags" aria-label={`Tecnologias de ${name}`}>
            {technologies.map((technology) => <li key={technology}>{technology}</li>)}
          </ul>}
          {(demo || repository) && <div className="project-links">
            {demo && <a className="button button-primary" href={demo} target="_blank" rel="noopener noreferrer" aria-label={`Ver demonstração de ${name} (nova aba)`}>
              Ver demonstração <ArrowUpRight size={17} aria-hidden="true" />
            </a>}
            {repository && <a className="button button-text" href={repository} target="_blank" rel="noopener noreferrer" aria-label={`Repositório de ${name} (nova aba)`}>
              <GitBranch size={16} aria-hidden="true" /> Repositório
            </a>}
          </div>}
        </div>
        <div className="project-more">
          {(challenge || solution) && (
            <details className="project-details">
              <summary>Desafio e solução</summary>
              <dl>
                {challenge && <div><dt>Desafio</dt><dd>{challenge}</dd></div>}
                {solution && <div><dt>Solução</dt><dd>{solution}</dd></div>}
              </dl>
            </details>
          )}
          {screenshots.length > 0 && (
            <details className="project-details project-screens">
              <summary>Ver telas do {name}</summary>
              <div className={`project-screens-grid${isPortrait(image) ? ' project-screens-grid-portrait' : ''}`}>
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
          <h2 id="projects-title">Projetos selecionados</h2>
          <p>Experimentos e aplicações em que exploro ideias de desenvolvimento web e mobile.</p>
        </div>
        <div className="projects-list">
          {portfolio.projects.map((project) => (
            <Project key={project.id} project={project}
              onPreview={project.enlargeScreenshots ? openPreview : undefined} />
          ))}
        </div>
      </div>
      <dialog className={`project-preview${isPortrait(preview) ? '' : ' project-preview-wide'}`} ref={previewDialog}
        aria-labelledby="project-preview-title" onClose={closePreview}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="project-preview-inner">
          <div className="project-preview-header">
            <h2 id="project-preview-title">{preview?.caption}</h2>
            <form method="dialog">
              <button type="submit" aria-label="Fechar imagem ampliada"><X size={22} aria-hidden="true" /></button>
            </form>
          </div>
          {preview && <Media image={preview} eager />}
        </div>
      </dialog>
    </section>
  );
}
