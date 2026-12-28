import { useTranslation } from 'react-i18next';
import { FaWhatsapp } from 'react-icons/fa';
import { FiMail, FiArrowUpRight } from 'react-icons/fi';
import { EMAIL } from '../layout/SidebarHeader';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal';

function Contacto() {
  const { t } = useTranslation();

  return (
    <section id="contact" className="v5-section" aria-label={t('secciones.contacto')}>
      <div className="v5-section-heading">
        <h2>{t('secciones.contacto')}</h2>
      </div>

      <ScrollReveal animation="fade-up" duration={0.65}>
        <h3 className="v5-contact-title">
          {t('contacto.headline1')} {t('contacto.headline2')}
        </h3>
        <p className="v5-contact-text">{t('contacto.sub')}</p>

        <div className="v5-contact-links">
          <a
            href="https://wa.me/584126316308"
            target="_blank"
            rel="noopener noreferrer"
            className="v5-contact-btn v5-contact-btn--primary"
            aria-label="WhatsApp"
          >
            <FaWhatsapp size={17} aria-hidden="true" />
            <span>WhatsApp</span>
            <FiArrowUpRight className="v5-arrow" size={15} aria-hidden="true" />
          </a>

          <a
            href={`https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}&su=Contacto%20desde%20tu%20Portafolio&body=Hola%20Nelson%2C%0A%0A`}
            target="_blank"
            rel="noopener noreferrer"
            className="v5-contact-btn"
            aria-label={t('contacto.emailBtn')}
          >
            <FiMail size={17} aria-hidden="true" />
            <span>{t('contacto.emailBtn')}</span>
            <FiArrowUpRight className="v5-arrow" size={15} aria-hidden="true" />
          </a>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default Contacto;
