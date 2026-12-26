import { ZoomIn } from 'lucide-react';
import { Media } from './Editorial.jsx';

export function ProjectMedia({ image, cover, className, onPreview }) {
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
