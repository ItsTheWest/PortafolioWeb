import React from 'react';
import { useTranslation } from 'react-i18next';
import { FiArrowUpRight } from 'react-icons/fi';
import { CV_URL } from '../layout/SidebarHeader';
import { ScrollReveal, useScrollReveal } from '../ScrollReveal/ScrollReveal';

type ExperienceItem = {
  title: string;
  company: string;
  date: string;
  description: string;
};

/** Resalta frases clave marcadas con **texto** usando subrayado sutil. */
const renderHighlightedText = (text: string): React.ReactNode => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <span key={i} className="v5-keyword">
          {part.slice(2, -2)}
        </span>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
};

interface ExperienceCardProps {
  exp: ExperienceItem;
  index: number;
}

const ExperienceCard: React.FC<ExperienceCardProps> = ({ exp, index }) => {
  const { ref, isVisible } = useScrollReveal<HTMLLIElement>();

  return (
    <li
      ref={ref}
      className={`v5-card-item v5-card-reveal${isVisible ? ' is-revealed' : ''}`}
      style={{ transitionDelay: isVisible ? '0ms' : `${index * 80}ms` }}
    >
      <div className="v5-card-left">
        <header className="v5-date" aria-label={exp.date}>
          {exp.date}
        </header>
      </div>

      <div className="v5-card-right">
        <h3 className="v5-card-heading">
          <span className="v5-card-title">
            <span>
              {exp.title}
              <span className="v5-company-sep"> · </span>
              {exp.company}
            </span>
            <FiArrowUpRight className="v5-arrow" size={16} aria-hidden="true" />
          </span>
        </h3>

        <p className="v5-card-desc">{renderHighlightedText(exp.description)}</p>
      </div>
    </li>
  );
};

const Experiencia: React.FC = () => {
  const { t } = useTranslation();
  const experiences = t('experiencia', { returnObjects: true }) as ExperienceItem[];
  const list = Array.isArray(experiences) ? experiences : [];

  return (
    <section id="experience" className="v5-section" aria-label={t('secciones.experiencia')}>
      <div className="v5-section-heading">
        <h2>{t('secciones.experiencia')}</h2>
      </div>

      <ol className="v5-card-list">
        {list.map((exp, index) => (
          <ExperienceCard key={index} exp={exp} index={index} />
        ))}
      </ol>

      <ScrollReveal animation="fade-up" duration={0.6}>
        <a
          href={CV_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="v5-action-link"
        >
          <span>{t('experiencia_cv')}</span>
          <FiArrowUpRight className="v5-arrow" size={17} aria-hidden="true" />
        </a>
      </ScrollReveal>
    </section>
  );
};

export default Experiencia;
