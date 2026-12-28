import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { socialLinks } from './SidebarHeader';

interface MobileMenuProps {
  activeSection: string;
}

const MobileMenu: React.FC<MobileMenuProps> = ({ activeSection }) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const currentLang = i18n.language?.startsWith('en') ? 'en' : 'es';

  const navItems = [
    { id: 'about', label: t('nav.sobremi') },
    { id: 'experience', label: t('nav.experiencia') },
    { id: 'projects', label: t('nav.proyectos') },
    { id: 'contact', label: t('nav.contacto') },
  ];

  // Bloquear scroll compensando el ancho de la barra para que el icono no salte
  useEffect(() => {
    const bar = barRef.current;
    if (isOpen) {
      const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
      document.body.style.overflow = 'hidden';
      document.body.style.paddingRight = scrollbarWidth > 0 ? `${scrollbarWidth}px` : '';
      if (bar) {
        bar.style.paddingRight = scrollbarWidth > 0 ? `${20 + scrollbarWidth}px` : '';
      }
    } else {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      if (bar) {
        bar.style.paddingRight = '';
      }
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.paddingRight = '';
      if (bar) {
        bar.style.paddingRight = '';
      }
    };
  }, [isOpen]);

  // Cerrar con Escape o al pasar a escritorio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const mq = window.matchMedia('(min-width: 1024px)');
    const onMediaChange = (e: MediaQueryListEvent) => {
      if (e.matches) setIsOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    mq.addEventListener('change', onMediaChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      mq.removeEventListener('change', onMediaChange);
    };
  }, []);

  const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    setIsOpen(false);
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    if (barRef.current) barRef.current.style.paddingRight = '';
    window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 220);
  };

  return (
    <>
      <div ref={barRef} className="v5-mbar">
        <a
          href="#about"
          className="v5-logo-link"
          aria-label="nfdev"
          onClick={(e) => {
            e.preventDefault();
            setIsOpen(false);
            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
            if (barRef.current) barRef.current.style.paddingRight = '';
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        >
          <img src="/img/brand/logo-nfdev.png" alt="nfdev" className="v5-logo-img" />
        </a>

        <div className="v5-mbar-actions">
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

          <button
            type="button"
            className="v5-burger"
            aria-label={isOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={isOpen}
            aria-controls="v5-mnav"
            onClick={() => setIsOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div
        id="v5-mnav"
        className={`v5-mnav${isOpen ? ' is-open' : ''}`}
        aria-hidden={!isOpen}
      >
        <div className="v5-mnav-ly v5-mnav-ly1" aria-hidden="true" />
        <div className="v5-mnav-ly v5-mnav-ly2" aria-hidden="true" />
        <div className="v5-mnav-ly v5-mnav-ly3" aria-hidden="true" />

        <div className="v5-mnav-panel">
          <nav className="v5-mnav-list" aria-label="Menú móvil">
            {navItems.map((item, i) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`v5-mnav-item${isActive ? ' is-active' : ''}`}
                  style={{ ['--i' as string]: i }}
                  onClick={(e) => handleNavigate(e, item.id)}
                  tabIndex={isOpen ? 0 : -1}
                >
                  <em>0{i + 1}</em>
                  <span className="v5-mnav-mask">
                    <span className="v5-mnav-label">{item.label}</span>
                  </span>
                </a>
              );
            })}
          </nav>

          <div className="v5-mnav-foot">
            <ul className="v5-mnav-socials" aria-label="Social media">
              {socialLinks.map((social) => (
                <li key={social.name}>
                  <a
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="v5-social-link"
                    aria-label={social.name}
                    title={social.name}
                    tabIndex={isOpen ? 0 : -1}
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </>
  );
};

export default MobileMenu;
