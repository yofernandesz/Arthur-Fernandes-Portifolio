import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { portfolio } from './src/data/portfolio.js';

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

export default defineConfig(({ mode }) => {
  const { PORTFOLIO_URL } = loadEnv(mode, process.cwd(), 'PORTFOLIO_');
  const siteUrl = PORTFOLIO_URL ? new URL(PORTFOLIO_URL) : null;
  if (siteUrl && (
    siteUrl.protocol !== 'https:' || siteUrl.username || siteUrl.password || siteUrl.search || siteUrl.hash
  )) {
    throw new Error('PORTFOLIO_URL deve ser uma URL HTTPS pública sem credenciais, consulta ou fragmento.');
  }
  const base = siteUrl ? siteUrl.pathname.replace(/\/?$/, '/') : '/';
  const pageUrl = siteUrl ? new URL(base, siteUrl).href : '';
  const { name, role, seo } = portfolio;
  const title = `${name} | ${role}`;
  const assetPath = (path) => `${base}${path.replace(/^\//, '')}`;
  const imageUrl = seo.image ? `${siteUrl?.origin ?? ''}${assetPath(seo.image.src)}` : '';

  const heroImage = portfolio.hero.photo ?? { src: portfolio.hero.cover };
  const heroPreloads = heroImage.mobile
    ? [[heroImage.mobile, '(max-width: 899px)'], [heroImage.src, '(min-width: 900px)']]
    : [[heroImage.src]];

  return {
    base,
    plugins: [
      react(),
      {
        name: 'portfolio-metadata',
        transformIndexHtml(html, { server }) {
          const tags = [
            `<title>${escapeHtml(title)}</title>`,
            `<link rel="icon" href="${escapeHtml(assetPath(seo.favicon))}" />`,
            ...heroPreloads.map(([src, media]) => `<link rel="preload" href="${escapeHtml(assetPath(src))}" as="image"${media ? ` media="${media}"` : ''} fetchpriority="high" />`),
            `<link rel="preload" href="${escapeHtml(assetPath('/fonts/playfair.woff2'))}" as="font" type="font/woff2" crossorigin />`,
            `<meta name="description" content="${escapeHtml(seo.description)}" />`,
            '<meta property="og:type" content="website" />',
            '<meta property="og:locale" content="pt_BR" />',
            `<meta property="og:title" content="${escapeHtml(title)}" />`,
            `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
            `<meta name="twitter:card" content="${imageUrl ? 'summary_large_image' : 'summary'}" />`,
          ];
          if (!server) {
            tags.unshift(`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'" />`);
          }
          if (pageUrl) {
            tags.push(
              `<link rel="canonical" href="${escapeHtml(pageUrl)}" />`,
              `<meta property="og:url" content="${escapeHtml(pageUrl)}" />`,
            );
          }
          if (imageUrl) {
            tags.push(
              `<meta name="twitter:image" content="${escapeHtml(imageUrl)}" />`,
              `<meta property="og:image" content="${escapeHtml(imageUrl)}" />`,
              `<meta property="og:image:alt" content="${escapeHtml(seo.image.alt)}" />`,
              `<meta property="og:image:width" content="${escapeHtml(seo.image.width)}" />`,
              `<meta property="og:image:height" content="${escapeHtml(seo.image.height)}" />`,
            );
          }
          return html.replace('<!-- portfolio:metadata -->', tags.join('\n    '));
        },
      },
    ],
  };
});
