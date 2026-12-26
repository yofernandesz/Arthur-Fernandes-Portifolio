export const assetUrl = (path) => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

export function preloadMedia(images) {
  images.forEach(({ src }) => { new Image().src = assetUrl(src); });
}

// Publica a posição do cursor (-0.5 a 0.5) como --px e --py para o CSS usar.
// Toque e caneta ficam de fora: neles não existe um cursor a seguir.
export const pointerLight = {
  onPointerMove(event) {
    if (event.pointerType !== 'mouse') return;
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--px', ((event.clientX - left) / width - 0.5).toFixed(3));
    event.currentTarget.style.setProperty('--py', ((event.clientY - top) / height - 0.5).toFixed(3));
  },
  onPointerLeave(event) {
    event.currentTarget.style.removeProperty('--px');
    event.currentTarget.style.removeProperty('--py');
  },
};
