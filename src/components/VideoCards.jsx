import { useState, useRef } from 'react';
import { Play, Pause, MapPin, FileText, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function FieldReportCard({ report, onOpenReport }) {
  const { lang } = useLanguage();
  const title = report.title[lang] || report.title.en;
  const summary = report.summary[lang] || report.summary.en;
  const location = report.location[lang] || report.location.en;

  return (
    <article className="ccs-report-card">
      <div className="ccs-report-video-wrap">
        <video controls preload="none" poster={report.poster} playsInline>
          <source src={report.video} type="video/mp4" />
        </video>
      </div>
      <div className="ccs-report-body">
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <span className="pill-tag soft" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <MapPin size={13} /> {location}
          </span>
          <span className="ccs-pill" style={{ padding: '4px 11px', fontSize: '0.76rem', cursor: 'default' }}>
            {report.productTag}
          </span>
        </div>
        <h3 style={{ margin: '10px 0 6px', fontFamily: 'var(--font-head)', fontSize: '1.08rem', color: 'var(--forest)' }}>
          {title}
        </h3>
        <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--muted)', lineHeight: 1.55, flex: 1 }}>
          {summary}
        </p>
        <button
          type="button"
          className="btn btn-outline btn-sm"
          style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: 6 }}
          onClick={() => onOpenReport(report)}
        >
          <FileText size={14} />
          <span>{lang === 'hi' ? 'पूरी फील्ड रिपोर्ट पढ़ें' : 'Read Full Field Report'}</span>
        </button>
      </div>
    </article>
  );
}

export function FieldReportModal({ report, onClose }) {
  const { lang } = useLanguage();
  if (!report) return null;

  return (
    <div className="ccs-modal-backdrop" onClick={onClose}>
      <div className="ccs-modal" style={{ width: 'min(640px, 100%)' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div>
            <span className="pill-tag soft">{report.location[lang] || report.location.en}</span>
            <h3 style={{ margin: '8px 0 0', fontFamily: 'var(--font-head)', color: 'var(--forest)' }}>
              {report.title[lang] || report.title.en}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{ background: 'var(--tint-100)', border: '1px solid var(--line)', borderRadius: 10, padding: 6, cursor: 'pointer' }}
          >
            <X size={18} />
          </button>
        </div>
        <div className="ccs-report-video-wrap" style={{ borderRadius: 16, overflow: 'hidden', marginBottom: 16 }}>
          <video controls autoPlay playsInline poster={report.poster}>
            <source src={report.video} type="video/mp4" />
          </video>
        </div>
        <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--green)', marginBottom: 8 }}>
          {report.productTag}
        </div>
        <p style={{ margin: 0, color: 'var(--ink)', lineHeight: 1.7 }}>
          {report.fullReport[lang] || report.fullReport.en}
        </p>
      </div>
    </div>
  );
}

export function VerticalReelCard({ reel }) {
  const { lang } = useLanguage();
  const videoRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  const reelTitle = reel.title[lang] || reel.title.en;

  return (
    <article className="ccs-reel-card">
      <div className="ccs-reel-frame">
        <video
          ref={videoRef}
          preload="none"
          poster={reel.poster}
          playsInline
          controls={playing}
          onEnded={() => setPlaying(false)}
        >
          <source src={reel.video} type="video/mp4" />
        </video>
        {!playing && (
          <div className="ccs-reel-overlay">
            <button
              type="button"
              className="ccs-reel-play-btn"
              onClick={togglePlay}
              aria-label={`Play ${reelTitle}`}
            >
              <Play size={22} fill="currentColor" />
            </button>
          </div>
        )}
        {playing && (
          <button
            type="button"
            className="ccs-reel-pause-pill"
            onClick={togglePlay}
            aria-label={`Pause ${reelTitle}`}
          >
            <Pause size={13} />
          </button>
        )}
      </div>
      <div className="ccs-reel-meta">
        <span className="pill-tag soft" style={{ marginBottom: 6 }}>
          {reel.tag[lang] || reel.tag.en}
        </span>
        <div style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: '0.92rem', color: 'var(--forest)' }}>
          {reel.title[lang] || reel.title.en}
        </div>
      </div>
    </article>
  );
}
