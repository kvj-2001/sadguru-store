import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { safeHref } from '../utils/format';

export default function HeroSlideshow({
  slides = [],
  layout = 'wide',
  intervalMs = 4000,
  autoplay = true,
  lang = 'en',
}) {
  const activeSlides = slides
    .filter((s) => s && s.is_active !== false && s.image_url)
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef(null);

  const count = activeSlides.length;

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  useEffect(() => {
    if (!autoplay || paused || count <= 1) return;
    const ms = Math.max(2000, Number(intervalMs) || 4000);
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
    }, ms);
    return () => clearInterval(timer);
  }, [autoplay, paused, count, intervalMs]);

  if (count === 0) return null;

  const goPrev = () => setIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setIndex((prev) => (prev + 1) % count);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 40) {
      if (diff > 0) goNext();
      else goPrev();
    }
    touchStartX.current = null;
  };

  const layoutClass =
    layout === 'square' ? 'is-square' : layout === 'standard' ? 'is-standard' : 'is-wide';

  const current = activeSlides[index] || activeSlides[0];
  const title = lang === 'te' ? current.title_te || current.title_en : current.title_en || current.title_te;
  const subtitle =
    lang === 'te' ? current.subtitle_te || current.subtitle_en : current.subtitle_en || current.subtitle_te;
  const hasOverlayText = Boolean(title || subtitle);

  const SlideImage = (
    <img
      key={current.id || index}
      src={current.image_url}
      alt={title || `Featured slide ${index + 1}`}
      className="slideshow-img"
    />
  );

  const safeLink = safeHref(current.link_url);
  return (
    <section className="section slideshow-section" aria-label="Featured Highlights">
      <div className="container">
        <div
          className={`slideshow-frame ${layoutClass}`}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {safeLink ? (
            <a
              href={safeLink}
              target={safeLink.startsWith('http') ? '_blank' : undefined}
              rel={safeLink.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="slideshow-link"
            >
              {SlideImage}
            </a>
          ) : (
            SlideImage
          )}

          {hasOverlayText && (
            <div className="slideshow-caption">
              {title && <h3>{title}</h3>}
              {subtitle && <p>{subtitle}</p>}
            </div>
          )}

          {count > 1 && (
            <>
              <button
                type="button"
                className="slideshow-nav prev"
                onClick={goPrev}
                aria-label="Previous slide"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                className="slideshow-nav next"
                onClick={goNext}
                aria-label="Next slide"
              >
                <ChevronRight size={22} />
              </button>

              <div className="slideshow-controls">
                <div className="slideshow-dots" role="tablist" aria-label="Slide selector">
                  {activeSlides.map((s, idx) => (
                    <button
                      type="button"
                      key={s.id || idx}
                      role="tab"
                      aria-selected={idx === index}
                      aria-label={`Slide ${idx + 1}`}
                      className={`slideshow-dot ${idx === index ? 'active' : ''}`}
                      onClick={() => setIndex(idx)}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="slideshow-pause-btn"
                  onClick={() => setPaused((v) => !v)}
                  aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                  title={paused ? 'Play' : 'Pause'}
                >
                  {paused ? <Play size={13} /> : <Pause size={13} />}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
