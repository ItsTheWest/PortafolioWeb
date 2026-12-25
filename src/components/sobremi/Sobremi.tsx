import { useTranslation } from 'react-i18next';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal';

function Sobremi() {
  const { t } = useTranslation();

  return (
    <section id="about" className="v5-section" aria-label={t('secciones.sobremi')}>
      <div className="v5-section-heading">
        <h2>{t('secciones.sobremi')}</h2>
      </div>

      <ScrollReveal animation="fade-up" duration={0.65} delay={0.05}>
        <div className="v5-about-text">
          <p>{t('sobremi.Parrafo1')}</p>
          <p>{t('sobremi.Parrafo2')}</p>
        </div>
      </ScrollReveal>
    </section>
  );
}

export default Sobremi;
