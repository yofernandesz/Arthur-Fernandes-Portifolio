import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, Check, Copy, Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { portfolio, sections } from '../data/portfolio.js';
import { Brand } from './Header.jsx';

const { email, linkedin, instagram, github } = portfolio.contact;
const handle = (url) => url && new URL(url).pathname.split('/').filter(Boolean).at(-1);
const channels = [
  { label: 'LinkedIn', url: linkedin, detail: portfolio.name, Icon: Linkedin },
  { label: 'Instagram', url: instagram, detail: `@${handle(instagram)}`, Icon: Instagram },
  { label: 'GitHub', url: github, detail: `@${handle(github)}`, Icon: Github },
].filter(({ url }) => url);

function CopyEmail() {
  const [status, setStatus] = useState('');

  useEffect(() => {
    if (!status) return undefined;
    const timer = window.setTimeout(() => setStatus(''), 2500);
    return () => window.clearTimeout(timer);
  }, [status]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus('E-mail copiado');
    } catch {
      setStatus('Selecione o endereço para copiar');
    }
  }

  const Icon = status === 'E-mail copiado' ? Check : Copy;
  return (
    <>
      <button className="button button-text" type="button" onClick={copy}>
        <Icon size={16} aria-hidden="true" /> {status || 'Copiar e-mail'}
      </button>
      <span className="visually-hidden" role="status">{status}</span>
    </>
  );
}

export function Contact() {
  return (
    <section id="contato" aria-labelledby="contact-title" className="contact section-space" tabIndex={-1}>
      <div className="shell contact-inner">
        <div className="contact-lead" data-reveal>
          <h2 id="contact-title">Vamos construir algo juntos?</h2>
          <p>Escreva para conversar sobre projetos e oportunidades.</p>
        </div>
        <div className="contact-channels" data-reveal>
          {email && (
            <div className="contact-email">
              <a className="contact-address" href={`mailto:${email}`}>{email.split('@')[0]}<wbr />@{email.split('@')[1]}</a>
              <div className="contact-actions">
                <a className="button button-primary" href={`mailto:${email}`}><Mail size={17} aria-hidden="true" /> Enviar e-mail</a>
                <CopyEmail />
              </div>
            </div>
          )}
          <ul className="contact-links">
            {channels.map(({ label, url, detail, Icon }) => (
              <li key={label}>
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label}, ${detail} (nova aba)`}>
                  <Icon size={22} strokeWidth={1.6} aria-hidden="true" />
                  <strong>{label}</strong><span>{detail}</span>
                  <ArrowUpRight size={20} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell footer-inner">
        <Brand />
        <nav aria-label="Rodapé" className="footer-nav">
          {sections.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
        </nav>
        <a href="#inicio" className="back-top">Voltar ao topo <ArrowUp size={17} aria-hidden="true" /></a>
        <p>© {new Date().getFullYear()} {portfolio.name}. Todos os direitos reservados.</p>
      </div>
    </footer>
  );
}
