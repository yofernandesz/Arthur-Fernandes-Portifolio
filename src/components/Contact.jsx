import { ArrowUp, ArrowUpRight, Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { portfolio, sections } from '../data/portfolio.js';
import { Brand } from './Header.jsx';
import { SectionLabel } from './Editorial.jsx';

const { email, linkedin, instagram, github } = portfolio.contact;
const channels = [
  { label: 'E-mail', url: email && `mailto:${email}`, Icon: Mail },
  { label: 'LinkedIn', url: linkedin, Icon: Linkedin },
  { label: 'Instagram', url: instagram, Icon: Instagram },
  { label: 'GitHub', url: github, Icon: Github },
].filter(({ url }) => url);

function ContactLinks() {
  return (
    <ul className="contact-links">
      {channels.map(({ label, url, Icon: ChannelIcon }) => {
        const Icon = ChannelIcon;
        const external = !url.startsWith('mailto:');
        return (
          <li key={label}>
            <a href={url} target={external ? '_blank' : undefined}
              rel={external ? 'noopener noreferrer' : undefined}
              aria-label={external ? `${label} (nova aba)` : label}>
              <Icon size={17} aria-hidden="true" /> {label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

export function Contact() {
  return (
    <section id="contato" aria-labelledby="contact-title" className="contact section-space" tabIndex={-1}>
      <div className="shell contact-inner" data-reveal>
        <SectionLabel number="05">Contato</SectionLabel>
        <h2 id="contact-title">Vamos construir <em>algo juntos?</em></h2>
        <p>Se você tem uma ideia, uma oportunidade ou quer conversar sobre tecnologia, entre em contato.</p>
        <ContactLinks />
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer-top">
          <div><Brand /><p>{portfolio.role}</p></div>
          <nav aria-label="Rodapé" className="footer-nav">
            {sections.map(({ id, label }) => <a key={id} href={`#${id}`}>{label}</a>)}
          </nav>
          <ContactLinks />
          <a href="#inicio" className="back-top" aria-label="Voltar ao topo"><ArrowUp size={20} aria-hidden="true" /></a>
        </div>
        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} {portfolio.name}. Todos os direitos reservados.</p>
          <p lang="en">Designed &amp; Developed by {portfolio.name}.</p>
        </div>
      </div>
    </footer>
  );
}
