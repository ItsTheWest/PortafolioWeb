import React from 'react';
import { useTranslation } from 'react-i18next';
import { FaGithub, FaLinkedin, FaWhatsapp, FaEnvelope, FaFileAlt } from 'react-icons/fa';
import { Typewriter } from '../Perfil/Perfil';

export const EMAIL = 'nelsonjosue0407@gmail.com';
export const CV_URL = '/documents/CV-NelsonFigueroa-2026.pdf';

interface SidebarHeaderProps {
  activeSection: string;
}

export const socialLinks = [
  { name: 'GitHub', url: 'https://github.com/ItsTheWest', icon: <FaGithub /> },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/in/figueroa2007', icon: <FaLinkedin /> },
  { name: 'WhatsApp', url: 'https://wa.me/584126316308', icon: <FaWhatsapp /> },
  {
    name: 'Email',
    url: `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=Contacto%20desde%20tu%20Portafolio`,
    icon: <FaEnvelope />,
  },
  { name: 'CV', url: CV_URL, icon: <FaFileAlt /> },
];

const SidebarHeader: React.FC<SidebarHeaderProps> = ({ activeSection }) => {
  const { t, i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('en') ? 'en' : 'es';

  const navItems = [
    { id: 'about', label: t('nav.sobremi') },
    { id: 'experience', label: t('nav.experiencia') },
    { id: 'projects', label: t('nav.proyectos') },
    { id: 'contact', label: t('nav.contacto') },
  ];

  const handleScrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <header className="v5-header">
      <div className="v5-header-top">
        <div className="v5-brand-bar v5-enter" style={{ ['--d' as string]: '0ms' }}>
          <a
            href="#about"
            className="v5-logo-link"
            aria-label="nfdev"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <img src="/img/brand/logo-nfdev.png" alt="nfdev" className="v5-logo-img" />
          </a>

          <div className="v5-lang-toggle" role="group" aria-label={t('nav.idiomas')}>
            <button
              type="button"
              className={`v5-lang-btn${currentLang === 'es' ? ' is-active' : ''}`}
              onClick={() => i18n.changeLanguage('es')}
              aria-pressed={currentLang === 'es'}
            >
              ES
            </button>
            <button
              type="button"
              className={`v5-lang-btn${currentLang === 'en' ? ' is-active' : ''}`}
              onClick={() => i18n.changeLanguage('en')}
              aria-pressed={currentLang === 'en'}
            >
              EN
            </button>
          </div>
        </div>

        <h1 className="v5-name v5-enter" style={{ ['--d' as string]: '60ms' }}>
          <a
            href="#about"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            Nelson Figueroa
          </a>
        </h1>

        <h2 className="v5-role v5-enter" style={{ ['--d' as string]: '120ms' }}>
          <Typewriter />
        </h2>

        <div className="v5-stats v5-enter" style={{ ['--d' as string]: '180ms' }} aria-label="Resumen de experiencia">
          <div className="v5-stat">
            <span className="v5-stat-value">
              2<span className="v5-stat-plus">+</span>
            </span>
            <span className="v5-stat-label">{t('stats.experiencia')}</span>
          </div>
          <div className="v5-stat">
            <span className="v5-stat-value">
              15<span className="v5-stat-plus">+</span>
            </span>
            <span className="v5-stat-label">{t('stats.proyectos')}</span>
          </div>
        </div>

        <ul className="v5-socials v5-enter" style={{ ['--d' as string]: '220ms' }} aria-label="Social media">
          {socialLinks.map((social) => (
            <li key={social.name}>
              <a
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className="v5-social-link"
                aria-label={social.name}
                title={social.name}
              >
                {social.icon}
              </a>
            </li>
          ))}
        </ul>

        <nav className="v5-nav v5-enter" style={{ ['--d' as string]: '260ms' }} aria-label="In-page jump links">
          <ul className="v5-nav-list">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className={`v5-nav-link${isActive ? ' is-active' : ''}`}
                    onClick={(e) => handleScrollTo(e, item.id)}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    <span className="v5-nav-indicator" aria-hidden="true" />
                    <span className="v5-nav-text">{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default SidebarHeader;
