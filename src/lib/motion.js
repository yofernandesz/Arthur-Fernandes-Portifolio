const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

export const prefersStill = () => motionQuery.matches;

export const subscribeToMotion = (notify) => {
  motionQuery.addEventListener('change', notify);
  return () => motionQuery.removeEventListener('change', notify);
};
