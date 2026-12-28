import { useEffect, useState } from 'react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

export const Typewriter: FC = () => {
  const { t, i18n } = useTranslation();
  const velocidad = 70;
  const pausa = 2000;
  const [indice, setIndice] = useState(0);
  const [texto, setTexto] = useState('');
  const [borrando, setBorrando] = useState(false);

  const palabras = [
    t('perfil.typewriter.0'),
    t('perfil.typewriter.1'),
  ];

  useEffect(() => {
    setTexto('');
    setIndice(0);
    setBorrando(false);
  }, [i18n.language]);

  useEffect(() => {
    const palabraActual = palabras[indice];
    let timeout: number;

    if (!borrando && texto.length < palabraActual.length) {
      timeout = window.setTimeout(() => {
        setTexto(palabraActual.slice(0, texto.length + 1));
      }, velocidad);
    } else if (borrando && texto.length > 0) {
      timeout = window.setTimeout(() => {
        setTexto(palabraActual.slice(0, texto.length - 1));
      }, velocidad / 3);
    } else if (!borrando && texto.length === palabraActual.length) {
      timeout = window.setTimeout(() => {
        setBorrando(true);
      }, pausa);
    } else if (borrando && texto.length === 0) {
      timeout = window.setTimeout(() => {
        setBorrando(false);
        setIndice((indice + 1) % palabras.length);
      }, velocidad);
    }

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texto, borrando, indice, i18n.language]);

  return (
    <span className="typewriter">
      <span>{texto}</span>
      <span className="cursor" aria-hidden="true">|</span>
    </span>
  );
};

export default Typewriter;
