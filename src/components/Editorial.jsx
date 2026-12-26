import { assetUrl } from '../lib/visual.js';

export function Media({ image, cover, width, height, sizes, eager = false }) {
  const asset = image ?? (cover && { src: cover, alt: '', width, height });
  if (!asset) return null;

  const picture = (
    <img src={assetUrl(asset.src)} alt={asset.alt} width={asset.width ?? width} height={asset.height ?? height}
      srcSet={asset.small && `${assetUrl(asset.small.src)} ${asset.small.width}w, ${assetUrl(asset.src)} ${asset.width}w`}
      sizes={asset.small && sizes}
      loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined}
      decoding="async" />
  );

  // Enquadramento próprio para telas estreitas; cada ponto de corte é o mesmo do CSS.
  return asset.mobile ? (
    <picture><source media={`(max-width: ${asset.mobileUntil ?? 899}px)`} srcSet={assetUrl(asset.mobile)} />{picture}</picture>
  ) : picture;
}
