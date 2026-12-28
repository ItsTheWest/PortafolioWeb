import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollReveal } from '../ScrollReveal/ScrollReveal';

export const Footer: React.FC = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <ScrollReveal animation="fade-up" duration={0.6}>
      <footer className="v5-footer">
        <p>{t('footer.texto', { name: 'NewForgerDev', year })}</p>
      </footer>
    </ScrollReveal>
  );
};

export default Footer;
