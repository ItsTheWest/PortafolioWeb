import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'react-i18next';
import SkeletonImage from '../common/SkeletonImage';
import {
  FiArrowUpRight,
  FiChevronDown,
  FiExternalLink,
  FiGithub,
} from 'react-icons/fi';
import { FaStar } from 'react-icons/fa';
import { ScrollReveal, useScrollReveal } from '../ScrollReveal/ScrollReveal';
import './ProyectoModal.css';

// ─── Types ────────────────────────────────────────────────────────────────────

export type ProjectCategory = 'sistemas' | 'plataformas' | 'landing' | 'apps';

export type Tech = {
  name: string;
  icon: React.ReactNode;
};

export type Proyecto = {
  title: string;
  subtitle: string;
  description: string;
  category: ProjectCategory;
  tech: Tech[];
  image: string;
  /** Optional array of images for the carousel. Falls back to [image] if not set. */
  images?: string[];
  /** Optional single video URL — use videos[] for multiple. */
  videoUrl?: string;
  /** Optional array of video URLs for a multi-video carousel. Takes precedence over videoUrl. */
  videos?: string[];
  githubUrl?: string;
  liveUrl?: string;
  /** Optional longer body shown only inside the modal */
  longDescription?: string;
  /** Badge / status label, e.g. "En Desarrollo" */
  status?: string;
  /** Optional image fit mode for project cover: 'cover' (default) or 'contain' */
  imageFit?: 'cover' | 'contain';
  /** Marks flagship projects shown first with a star badge */
  featured?: boolean;
};

// ─── Carousel arrows & dots ───────────────────────────────────────────────────

const ChevronLeft = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronRight = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M9 18l6-6-6-6" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// ─── Modal ────────────────────────────────────────────────────────────────────

const renderModalDescription = (content: string) => {
  if (!content) return null;

  const rawLines = content.split('\n').map((l) => l.trim()).filter(Boolean);
  const introParagraphs: string[] = [];
  const bulletItems: { title: string; body: string }[] = [];

  for (const line of rawLines) {
    if (line.startsWith('•') || line.startsWith('-') || line.startsWith('*')) {
      const clean = line.replace(/^[•\-*]\s*/, '');
      const colonIndex = clean.indexOf(':');
      if (colonIndex > 0) {
        bulletItems.push({
          title: clean.slice(0, colonIndex + 1),
          body: clean.slice(colonIndex + 1).trim(),
        });
      } else {
        bulletItems.push({
          title: '',
          body: clean,
        });
      }
    } else {
      introParagraphs.push(line);
    }
  }

  return (
    <div className="pm-description-container">
      {introParagraphs.length > 0 && (
        <div className="pm-description-intro">
          {introParagraphs.map((p, idx) => (
            <p key={idx} className="pm-description-p">
              {p}
            </p>
          ))}
        </div>
      )}

      {bulletItems.length > 0 && (
        <ul className="pm-feature-list">
          {bulletItems.map((item, idx) => (
            <li key={idx} className="pm-feature-item">
              <span className="pm-feature-bullet" aria-hidden="true" />
              <div className="pm-feature-content">
                {item.title && (
                  <span className="pm-feature-title">{item.title} </span>
                )}
                <span className="pm-feature-text">{item.body}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

interface ModalProps {
  proyecto: Proyecto;
  onClose: () => void;
}

const ProyectoModal: React.FC<ModalProps> = ({ proyecto, onClose }) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [visible, setVisible] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [currentVideo, setCurrentVideo] = useState(0);
  const [imageLoading, setImageLoading] = useState(true);

  // Derive the effective video list: prefer videos[] array, fall back to single videoUrl
  const videoList: string[] = proyecto.videos && proyecto.videos.length > 0
    ? proyecto.videos
    : proyecto.videoUrl
      ? [proyecto.videoUrl]
      : [];
  const hasVideo = videoList.length > 0;
  const hasMultipleVideos = videoList.length > 1;

  // Build slide list: images
  const imageSlides: string[] = proyecto.images && proyecto.images.length > 0
    ? proyecto.images
    : [proyecto.image];
  const totalSlides = imageSlides.length;
  // Carousel is only active/visible when NOT showing the video, and there are multiple images
  const showCarousel = totalSlides > 1 && !showVideo;

  const goToSlide = (index: number) => {
    if (index < 0) setCurrentSlide(totalSlides - 1);
    else if (index >= totalSlides) setCurrentSlide(0);
    else setCurrentSlide(index);
  };

  const goToVideo = (index: number) => {
    if (index < 0) setCurrentVideo(videoList.length - 1);
    else if (index >= videoList.length) setCurrentVideo(0);
    else setCurrentVideo(index);
  };

  // Reset imageLoading whenever the slide changes or view mode changes
  useEffect(() => {
    setImageLoading(true);
  }, [currentSlide, showVideo]);

  // Reset video index when switching to/from video mode
  useEffect(() => {
    if (!showVideo) setCurrentVideo(0);
  }, [showVideo]);

  // Trigger enter animation after mount
  useEffect(() => {
    const id = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  });

  // Lock scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  const handleClose = useCallback(() => {
    setVisible(false);
    setTimeout(onClose, 320);
  }, [onClose]);

  const copyLink = () => {
    if (proyecto.liveUrl) {
      navigator.clipboard.writeText(proyecto.liveUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const modalContent = (
    <div
      className={`pm-overlay${visible ? ' pm-overlay--visible' : ''}`}
      onClick={(e) => e.target === e.currentTarget && handleClose()}
      role="dialog"
      aria-modal="true"
      aria-label={`Detalles del proyecto: ${proyecto.title}`}
    >
      <div className={`pm-panel${visible ? ' pm-panel--visible' : ''}`}>

        {/* ── Sticky top bar ── */}
        <div className="pm-topbar">
          <div className="pm-topbar-meta">
            <p className="pm-subtitle">{proyecto.subtitle}</p>
            {proyecto.featured && (
              <span className="v5-featured-badge">
                <FaStar size={10} aria-hidden="true" />
                <span>{t('proyectos.destacadoBadge')}</span>
              </span>
            )}
            {proyecto.status && (
              <span className="pm-status-badge">{proyecto.status}</span>
            )}
          </div>
          <button
            className="pm-close"
            onClick={handleClose}
            aria-label={t('proyectos.modal.cerrar')}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5l10 10" stroke="currentColor" strokeWidth="1.9"
                strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* ── Hero / Carousel ── */}
        <div className="pm-hero-wrapper">
          <div className="pm-hero">
            {/* Loading Shimmer Spinner (only for images) */}
            {!showVideo && imageLoading && (
              <div className="pm-hero-skeleton">
                <div className="pm-skeleton-shimmer" />
                <div className="pm-skeleton-spinner">
                  <svg className="pm-spinner-svg" viewBox="0 0 50 50">
                    <circle className="pm-spinner-path" cx="25" cy="25" r="20" fill="none" strokeWidth="4"></circle>
                  </svg>
                </div>
              </div>
            )}

            {/* ── Video carousel or image carousel ── */}
            {showVideo ? (
              <div className="pm-video-carousel">
                <video
                  key={videoList[currentVideo]}
                  src={videoList[currentVideo]}
                  className="pm-hero-video"
                  controls
                  autoPlay
                  playsInline
                  preload="metadata"
                />
                {/* Multi-video nav */}
                {hasMultipleVideos && (
                  <>
                    <button
                      className="pm-carousel-btn pm-carousel-btn--prev"
                      onClick={(e) => { e.stopPropagation(); goToVideo(currentVideo - 1); }}
                      aria-label="Video anterior"
                    >
                      <ChevronLeft />
                    </button>
                    <button
                      className="pm-carousel-btn pm-carousel-btn--next"
                      onClick={(e) => { e.stopPropagation(); goToVideo(currentVideo + 1); }}
                      aria-label="Siguiente video"
                    >
                      <ChevronRight />
                    </button>
                    <div className="pm-carousel-dots">
                      {videoList.map((_, i) => (
                        <button
                          key={i}
                          className={`pm-carousel-dot${i === currentVideo ? ' pm-carousel-dot--active' : ''}`}
                          onClick={(e) => { e.stopPropagation(); goToVideo(i); }}
                          aria-label={`Video ${i + 1}`}
                        />
                      ))}
                    </div>
                    <span className="pm-video-counter">{currentVideo + 1} / {videoList.length}</span>
                  </>
                )}
              </div>
            ) : (
              <img
                src={imageSlides[currentSlide]}
                alt={`${proyecto.title} - ${currentSlide + 1}`}
                className={`pm-hero-img ${imageLoading ? 'pm-img-loading' : 'pm-img-loaded'}`}
                onLoad={() => setImageLoading(false)}
                loading="lazy"
              />
            )}

            <div className="pm-hero-gradient" />

            {/* Floating Video/Gallery Toggle Button */}
            {hasVideo && (
              <button
                className="pm-video-toggle-btn"
                onClick={(e) => { e.stopPropagation(); setShowVideo(!showVideo); }}
                aria-label={showVideo ? t('proyectos.modal.verGaleria') : t('proyectos.modal.verVideo')}
              >
                {showVideo ? (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                      <circle cx="8.5" cy="8.5" r="1.5" />
                      <polyline points="21 15 16 10 5 21" />
                    </svg>
                    <span>{t('proyectos.modal.verGaleria')}</span>
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                    <span>
                      {hasMultipleVideos
                        ? `${t('proyectos.modal.verVideos')} (${videoList.length})`
                        : t('proyectos.modal.verVideo')}
                    </span>
                  </>
                )}
              </button>
            )}

            {/* Image carousel controls (only in gallery mode) */}
            {showCarousel && (
              <>
                <button
                  className="pm-carousel-btn pm-carousel-btn--prev"
                  onClick={(e) => { e.stopPropagation(); goToSlide(currentSlide - 1); }}
                  aria-label="Imagen anterior"
                >
                  <ChevronLeft />
                </button>
                <button
                  className="pm-carousel-btn pm-carousel-btn--next"
                  onClick={(e) => { e.stopPropagation(); goToSlide(currentSlide + 1); }}
                  aria-label="Siguiente imagen"
                >
                  <ChevronRight />
                </button>

                {/* Dot indicators */}
                <div className="pm-carousel-dots">
                  {Array.from({ length: totalSlides }).map((_, i) => (
                    <button
                      key={i}
                      className={`pm-carousel-dot${i === currentSlide ? ' pm-carousel-dot--active' : ''}`}
                      onClick={(e) => { e.stopPropagation(); goToSlide(i); }}
                      aria-label={`Imagen ${i + 1}`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* ── Body ── */}
        <div className="pm-body">
          <div className="pm-header">
            <h2 className="pm-title">{proyecto.title}</h2>
          </div>

          {renderModalDescription(proyecto.longDescription || proyecto.description)}

          {/* Tech stack */}
          <div className="pm-section">
            <h3 className="pm-section-label">{t('proyectos.modal.stack')}</h3>
            <div className="pm-tech-list">
              {proyecto.tech.map((tech, i) => (
                <span key={i} className="pm-tech-chip">
                  <span className="pm-tech-icon">{tech.icon}</span>
                  <span>{tech.name}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Actions */}
          {(proyecto.githubUrl || proyecto.liveUrl) && (
            <div className="pm-actions">
              {proyecto.liveUrl && proyecto.liveUrl !== proyecto.githubUrl && (
                <a
                  href={proyecto.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-btn pm-btn--primary"
                  aria-label={t('proyectos.visitarSitio')}
                >
                  <FiExternalLink size={16} aria-hidden="true" />
                  <span>{t('proyectos.visitarSitio')}</span>
                </a>
              )}
              {proyecto.githubUrl && (
                <a
                  href={proyecto.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="pm-btn pm-btn--secondary"
                  aria-label={t('proyectos.modal.verGithub')}
                >
                  <FiGithub size={16} aria-hidden="true" />
                  <span>{t('proyectos.modal.verGithub')}</span>
                </a>
              )}
              {proyecto.liveUrl && (
                <button
                  type="button"
                  onClick={copyLink}
                  className={`pm-btn pm-btn--secondary${copied ? ' pm-btn--copied' : ''}`}
                  aria-label={copied ? t('proyectos.modal.copiado') : t('proyectos.modal.copiarLink')}
                >
                  {copied ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="2.5"
                          strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{t('proyectos.modal.copiado')}</span>
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
                          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
                          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span>{t('proyectos.modal.copiarLink')}</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

// ─── Project Card (layout v5 group-hover list) ───────────────────────────────

const coverOf = (p: Proyecto) => (p.images && p.images.length > 0 ? p.images[0] : p.image);

const splitTitleTail = (title: string): [string, string] => {
  const trimmed = title.trim();
  const lastSpace = trimmed.lastIndexOf(' ');
  if (lastSpace === -1) return ['', trimmed];
  return [trimmed.slice(0, lastSpace + 1), trimmed.slice(lastSpace + 1)];
};

interface ProjectItemProps {
  proyecto: Proyecto;
  index: number;
  onOpen: () => void;
}

const ProjectItem: React.FC<ProjectItemProps> = ({ proyecto, index, onOpen }) => {
  const { t } = useTranslation();
  const { ref, isVisible } = useScrollReveal<HTMLLIElement>();
  const isContain = proyecto.imageFit === 'contain';
  const visibleTech = proyecto.tech.slice(0, 6);
  const extraCount = proyecto.tech.length - visibleTech.length;
  const hasLiveSite = Boolean(proyecto.liveUrl && proyecto.liveUrl !== proyecto.githubUrl);
  const [titleStart, titleLastWord] = splitTitleTail(proyecto.title);

  return (
    <li
      ref={ref}
      className={`v5-card-item v5-card-item--clickable v5-card-reveal${isVisible ? ' is-revealed' : ''}`}
      style={{ transitionDelay: isVisible ? '0ms' : `${(index % 2) * 80}ms` }}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={`${t('proyectos.verDetalles')}: ${proyecto.title}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
    >
      <div className="v5-card-left v5-card-left--thumb">
        <div className={`v5-thumb${isContain ? ' v5-thumb--contain' : ''}`}>
          <SkeletonImage src={coverOf(proyecto)} alt={proyecto.title} loading="lazy" />
        </div>
      </div>

      <div className="v5-card-right">
        <h3 className="v5-card-heading">
          <span className="v5-card-title">
            {titleStart}
            <span className="v5-nowrap">
              {titleLastWord}
              <FiArrowUpRight className="v5-arrow" size={15} aria-hidden="true" />
            </span>
          </span>
          {proyecto.status && (
            <span className="v5-status-pill">{proyecto.status}</span>
          )}
        </h3>

        <div className="v5-card-meta-row">
          {proyecto.featured && (
            <span className="v5-featured-badge">
              <FaStar size={10} aria-hidden="true" />
              <span>{t('proyectos.destacadoBadge')}</span>
            </span>
          )}
          <p className="v5-card-subtitle">{proyecto.subtitle}</p>
        </div>
        <p className="v5-card-desc">{proyecto.description}</p>

        {(proyecto.githubUrl || hasLiveSite) && (
          <div className="v5-inline-links">
            {proyecto.githubUrl && (
              <a
                href={proyecto.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v5-inline-link"
                aria-label={`GitHub: ${proyecto.title}`}
                onClick={(e) => e.stopPropagation()}
              >
                <FiGithub size={13} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            {hasLiveSite && (
              <a
                href={proyecto.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="v5-inline-link"
                aria-label={`${t('proyectos.visitarSitio')}: ${proyecto.title}`}
                onClick={(e) => e.stopPropagation()}
              >
                <FiExternalLink size={13} aria-hidden="true" />
                <span>{t('proyectos.visitarSitio')}</span>
              </a>
            )}
          </div>
        )}

        <ul className="v5-pills" aria-label="Technologies used">
          {visibleTech.map((tech) => (
            <li key={tech.name} className="v5-pill">
              <span className="v5-pill-icon" aria-hidden="true">
                {tech.icon}
              </span>
              <span>{tech.name}</span>
            </li>
          ))}
          {extraCount > 0 && (
            <li className="v5-pill v5-pill--muted">+{extraCount}</li>
          )}
        </ul>
      </div>
    </li>
  );
};

// ─── Section container with category filters & subsections ───────────────────

const CATEGORY_ORDER: ProjectCategory[] = ['sistemas', 'plataformas', 'landing', 'apps'];
const MAX_PER_CATEGORY = 2;

interface ProyectosGridProps {
  proyectos: Proyecto[];
}

export const ProyectosGrid: React.FC<ProyectosGridProps> = ({ proyectos }) => {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<Proyecto | null>(null);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({});

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const groups = CATEGORY_ORDER
    .map((cat) => ({
      id: cat,
      items: proyectos
        .filter((p) => p.category === cat)
        .sort((a, b) => (a.featured ? 0 : 1) - (b.featured ? 0 : 1)),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      <div className="v5-project-groups">
        {groups.map((group) => {
          const isExpanded = Boolean(expandedGroups[group.id]);
          const hasHidden = group.items.length > MAX_PER_CATEGORY;
          const hiddenCount = group.items.length - MAX_PER_CATEGORY;
          const shownItems =
            isExpanded || !hasHidden
              ? group.items
              : group.items.slice(0, MAX_PER_CATEGORY);

          return (
            <div key={group.id} className="v5-project-group">
              <ScrollReveal animation="fade-up" duration={0.55}>
                <div className="v5-group-header">
                  <h3 className="v5-group-title">{t(`proyectos.categorias.${group.id}`)}</h3>
                  <span className="v5-group-count">
                    {String(group.items.length).padStart(2, '0')}
                  </span>
                  <span className="v5-group-line" aria-hidden="true" />
                </div>
              </ScrollReveal>

              <ul className="v5-card-list">
                {shownItems.map((p, idx) => (
                  <ProjectItem
                    key={p.title}
                    proyecto={p}
                    index={idx}
                    onOpen={() => setSelected(p)}
                  />
                ))}
              </ul>

              {hasHidden && (
                <div className="v5-group-more-wrap">
                  <button
                    type="button"
                    className="v5-group-more-btn"
                    aria-expanded={isExpanded}
                    onClick={() => toggleGroup(group.id)}
                  >
                    <span>
                      {isExpanded
                        ? t('proyectos.toggle.less')
                        : t('proyectos.toggle.moreCategory')}
                    </span>
                    {!isExpanded && (
                      <span className="v5-group-more-count">+{hiddenCount}</span>
                    )}
                    <span
                      className={`v5-group-more-chevron${isExpanded ? ' is-expanded' : ''}`}
                      aria-hidden="true"
                    >
                      <FiChevronDown size={15} />
                    </span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selected && (
        <ProyectoModal proyecto={selected} onClose={() => setSelected(null)} />
      )}
    </>
  );
};

// ─── Keep backwards-compat named export ──────────────────────────────────────
export const Proyectos = ProyectosGrid;