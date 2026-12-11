export function SectionLabel({ children }) {
  return <p className="section-label">{children}</p>;
}

export function Media({ image, cover, width, height, eager = false }) {
  const asset = image ?? (cover && { src: cover, alt: '', width, height });
  return asset ? (
    <img src={`${import.meta.env.BASE_URL}${asset.src.replace(/^\//, '')}`} alt={asset.alt} width={asset.width ?? width} height={asset.height ?? height}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined}
      decoding="async" />
  ) : null;
}
