import React, { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import html2canvas from 'html2canvas';
import { motion } from 'motion/react';
import useMeasure from 'react-use-measure';
import {
  Upload, Download, Loader2, CheckCircle2,
  IndianRupee, ChevronDown, Sparkles, Tag, Type, Image as ImageIcon,
  Undo2, Redo2, Save, Trash2, ZoomIn,
  RotateCcw, Move, Maximize,
  QrCode, FileImage, Settings2, AlertCircle,
} from 'lucide-react';
import { useAuth } from './contexts/AuthContext';
import PosterCanvas from './components/PosterCanvas';
import { THEMES } from './themes';
import {
  DIMENSIONS, TEMPLATES, BADGE_STYLES, BADGE_POSITIONS, BG_PATTERNS, BG_MODES,
  FONT_STYLES, TEXT_EFFECTS, EXPORT_FORMATS, GRADIENT_DIRECTIONS, BUILT_IN_PRESETS,
} from './types';
import type {
  PosterConfig, ThemeKey, DimensionKey, TemplateKey, BadgeStyle, BadgePosition,
  BgPattern, BgMode, FontStyle, TextEffect, ExportFormat, ExportScale, GradientDirection,
  DesignPreset,
} from './types';

/* ── Default Config ── */
const DEFAULT: PosterConfig = {
  shopName: 'KRISHNA MOBILE',
  phone: '9574-111-000',
  instagram: 'krishnamobiile',
  address: 'A-201, YASH PLAZA, OPP. DHANMILL, VARACHHA ROAD, SURAT',
  logoImage: null,
  brand: 'iPhone',
  modelName: '17 Pro Max',
  storage: '256GB',
  price: '1,25,999',
  oldPrice: '',
  emiText: '',
  features: ['Brand New', 'Seal Pack', 'Orange Color', '1 Year Official Apple Store Warranty'],
  phoneImage: null,
  theme: 'minimal_white',
  template: 'classic',
  badgeStyle: 'combined',
  badgePosition: 'bottom-center',
  bgPattern: 'swoosh',
  accentColor: null,
  dimension: '1080x1350',
  bgPhoto: null,
  bgPhotoOpacity: 0.40,
  showBgPattern: true,
  bgMode: 'design',
  gradientDirection: 180,
  modelTextColor: null,
  brandTextColor: null,
  featTextColor: null,
  priceBgColor: null,
  storageBgColor: null,
  footerBgColor: null,
  footerTextColor: null,
  phoneScale: 1.0,
  phoneOffsetX: 0,
  phoneOffsetY: 0,
  phoneRotation: 0,
  logoScale: 1.0,
  fontStyle: 'outfit',
  modelFontSize: 1.0,
  featFontSize: 1.0,
  priceFontSize: 1.0,
  textEffect: 'none',
  watermark: '',
  watermarkOpacity: 0.22,
  watermarkSize: 1.0,
  showRibbon: false,
  ribbonText: 'SPECIAL OFFER',
  ribbonOffsetX: 0,
  ribbonOffsetY: 0,
  transparentFooter: true,
  exportFormat: 'png',
  exportScale: 2,
  jpegQuality: 0.92,
  qrCodeUrl: '',
  showQrCode: false,
};

const ACCENT_PRESETS = [
  '#2563EB', '#7C3AED', '#DB2777', '#DC2626', '#D97706', '#059669', '#0891B2', '#F97316',
  '#4F46E5', '#BE185D', '#B91C1C', '#92400E', '#065F46', '#0C4A6E', '#FFFFFF', '#000000',
];

const STORAGE_OPTS = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB'];
const BG_TOTAL = 51;
const BG_BATCH_SIZE = 12;
const BG_PRELOAD_CHUNK = 4;
const ZOOM_LEVELS = [
  { label: 'Fit', value: 0 },
  { label: '50%', value: 0.5 },
  { label: '75%', value: 0.75 },
  { label: '100%', value: 1 },
];

const PRESETS_KEY = 'poster-studio-presets';

/* ── Undo/Redo Hook ── */
function useHistory(initial: PosterConfig) {
  const [past, setPast] = useState<PosterConfig[]>([]);
  const [present, setPresent] = useState(initial);
  const [future, setFuture] = useState<PosterConfig[]>([]);

  const update = useCallback((patch: Partial<PosterConfig>) => {
    setPresent(prev => {
      setPast(p => [...p.slice(-49), prev]);
      setFuture([]);
      return { ...prev, ...patch };
    });
  }, []);

  const set = useCallback((cfg: PosterConfig) => {
    setPresent(prev => {
      setPast(p => [...p.slice(-49), prev]);
      setFuture([]);
      return cfg;
    });
  }, []);

  const undo = useCallback(() => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast(p => p.slice(0, -1));
    setFuture(f => [present, ...f]);
    setPresent(prev);
  }, [past, present]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture(f => f.slice(1));
    setPast(p => [...p, present]);
    setPresent(next);
  }, [future, present]);

  return { cfg: present, update, set, undo, redo, canUndo: past.length > 0, canRedo: future.length > 0 };
}

/* ── Debounce Hook ── */
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

/* ── Presets localStorage ── */
function loadUserPresets(): DesignPreset[] {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
function saveUserPresets(presets: DesignPreset[]) {
  localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
}

export default function App({ embedded = false }: { embedded?: boolean }) {
  const { cfg, update: up, set: setCfg, undo, redo, canUndo, canRedo } = useHistory(DEFAULT);
  const { canGenerateMore, useCredit, creditsRemaining } = useAuth();
  const [downloading, setDl] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');
  const exportRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0); // 0 = fit
  const [userPresets, setUserPresets] = useState<DesignPreset[]>(loadUserPresets);
  const [measureRef, bounds] = useMeasure();
  const [showBgGallery, setShowBgGallery] = useState(false);
  const [bgVisibleCount, setBgVisibleCount] = useState(BG_BATCH_SIZE);
  const bgPreloadedRef = useRef<Set<string>>(new Set());

  // Collapsible section state
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    images: false, bgmode: false, shop: false, product: false, ribbon: false,
    watermark: false, colors: false, accent: false, phone: false, typography: false,
    size: false, export: false, qrcode: false, presets: true,
  });

  const toggleSection = useCallback((key: string) => {
    setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  }, []);

  useEffect(() => {
    if (showBgGallery) setBgVisibleCount(BG_BATCH_SIZE);
  }, [showBgGallery]);

  // Debounce config for preview (avoids re-render storms on typing)
  const debouncedCfg = useDebouncedValue(cfg, 150);

  const imgUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'phoneImage' | 'logoImage' | 'bgPhoto') => {
    const f = e.target.files?.[0];
    if (f) {
      const reader = new FileReader();
      reader.onload = () => {
        const dataUrl = reader.result as string;
        if (field === 'bgPhoto') {
          up({ [field]: dataUrl, bgMode: 'both' });
        } else {
          up({ [field]: dataUrl });
        }
      };
      reader.readAsDataURL(f);
    }
    e.target.value = '';
  };

  const download = async () => {
    if (!exportRef.current) return;

    // Check if user has credits
    if (!canGenerateMore) {
      setError('No credits remaining. Contact admin to request more.');
      setTimeout(() => setError(''), 3000);
      return;
    }

    // Check if phone image is uploaded
    if (!cfg.phoneImage) {
      setError('Please upload a phone image first');
      setTimeout(() => setError(''), 3000);
      return;
    }

    setDl(true);
    setError('');

    try {
      await document.fonts.ready;
      await new Promise(r => setTimeout(r, 600));
      const { w: pw, h: ph } = DIMENSIONS[cfg.dimension];
      const fmt = EXPORT_FORMATS[cfg.exportFormat];
      const can = await html2canvas(exportRef.current, {
        scale: cfg.exportScale,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
        width: pw,
        height: ph,
      });
      const link = document.createElement('a');
      const quality = cfg.exportFormat === 'jpeg' ? cfg.jpegQuality : undefined;
      link.download = `poster-${cfg.modelName.replace(/\s+/g, '-').toLowerCase()}.${fmt.ext}`;
      link.href = can.toDataURL(fmt.mime, quality);
      link.click();

      // Use credit after successful download
      const creditUsed = await useCredit();
      if (creditUsed) {
        setDone(true);
        setTimeout(() => setDone(false), 3000);
      } else {
        setError('Failed to process credit. Please try again.');
      }
    } catch (e) {
      console.error(e);
      setError('Failed to generate image. Please try again.');
    }
    setDl(false);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) { e.preventDefault(); redo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); download(); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [undo, redo]);

  // Preset management
  const applyPreset = (preset: DesignPreset) => {
    up(preset.config);
  };

  const savePreset = () => {
    const name = prompt('Preset name:');
    if (!name) return;
    const { phoneImage, logoImage, bgPhoto, ...rest } = cfg;
    const newPreset: DesignPreset = { name: `💾 ${name}`, config: rest };
    const updated = [...userPresets, newPreset];
    setUserPresets(updated);
    saveUserPresets(updated);
  };

  const deletePreset = (idx: number) => {
    const updated = userPresets.filter((_, i) => i !== idx);
    setUserPresets(updated);
    saveUserPresets(updated);
  };

  const { w, h } = DIMENSIONS[cfg.dimension];

  // Zoom calculation
  const previewScale = useMemo(() => {
    if (zoom === 0) {
      if (!bounds.width || !bounds.height) return 0.5; // default scale before measurement
      // Account for 24px padding inside .preview-wrapper + some buffer
      const maxW = bounds.width - 40;
      const maxH = bounds.height - 40;
      return Math.min(maxW / w, maxH / h, 1);
    }
    return zoom;
  }, [zoom, w, h, bounds.width, bounds.height]);

  const themeKeys = Object.keys(THEMES) as ThemeKey[];
  const templateKeys = Object.keys(TEMPLATES) as TemplateKey[];
  const badgeKeys = Object.keys(BADGE_STYLES) as BadgeStyle[];
  const bgKeys = Object.keys(BG_PATTERNS) as BgPattern[];
  const bgModeKeys = Object.keys(BG_MODES) as BgMode[];
  const dimKeys = Object.keys(DIMENSIONS) as DimensionKey[];
  const fontKeys = Object.keys(FONT_STYLES) as FontStyle[];
  const textEffectKeys = Object.keys(TEXT_EFFECTS) as TextEffect[];
  const badgePosKeys = Object.keys(BADGE_POSITIONS) as BadgePosition[];
  const exportFmtKeys = Object.keys(EXPORT_FORMATS) as ExportFormat[];
  const bgImageSources = useMemo(
    () => Array.from({ length: BG_TOTAL }, (_, i) => `/${i + 1}.png`),
    [],
  );

  const preloadBgImage = useCallback((src: string) => {
    if (bgPreloadedRef.current.has(src)) return;

    const img = new window.Image();
    img.decoding = 'async';
    img.fetchPriority = 'low';

    const markLoaded = () => {
      bgPreloadedRef.current.add(src);
    };

    img.onload = markLoaded;
    img.src = src;

    if (img.complete) markLoaded();
  }, []);

  useEffect(() => {
    // Optimized preloading: Only preload 24 images total (current + next batch)
    const toPreload = bgImageSources.slice(0, Math.min(bgVisibleCount + BG_BATCH_SIZE, BG_TOTAL));
    toPreload.forEach(preloadBgImage);
  }, [bgVisibleCount, bgImageSources, preloadBgImage]);

  useEffect(() => {
    if (cfg.bgPhoto?.startsWith('/') && !cfg.bgPhoto.startsWith('data:')) {
      preloadBgImage(cfg.bgPhoto);
    }
  }, [cfg.bgPhoto, preloadBgImage]);

  const visibleBgIndexes = useMemo(
    () => Array.from({ length: Math.min(bgVisibleCount, BG_TOTAL) }, (_, i) => i + 1),
    [bgVisibleCount],
  );

  return (
    <div className={`app-shell ${embedded ? 'embedded-shell' : ''}`}>
      {/* ── Navbar ── */}
      {(() => {
        const actions = (
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'nowrap' }}>
            
            {/* Undo/Redo Group */}
            <div style={{ display: 'flex', alignItems: 'center', borderRadius: '10px', backgroundColor: '#12151E', border: '1px solid #252A3A', overflow: 'hidden' }}>
              <button 
                onClick={undo} 
                disabled={!canUndo} 
                style={{ 
                  padding: '8px 12px', background: 'transparent', border: 'none', cursor: canUndo ? 'pointer' : 'not-allowed', color: canUndo ? '#E8EEFF' : '#444', 
                  borderRight: '1px solid #252A3A', transition: 'all 0.2s'
                }} 
                title="Undo (Ctrl+Z)"
              >
                <Undo2 size={14} />
              </button>
              <button 
                onClick={redo} 
                disabled={!canRedo} 
                style={{ 
                  padding: '8px 12px', background: 'transparent', border: 'none', cursor: canRedo ? 'pointer' : 'not-allowed', color: canRedo ? '#E8EEFF' : '#444', 
                  transition: 'all 0.2s'
                }} 
                title="Redo (Ctrl+Y)"
              >
                <Redo2 size={14} />
              </button>
            </div>

            {/* Status Indicators */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.05em', color: '#22C55E', backgroundColor: 'rgba(34, 197, 94, 0.05)', padding: '6px 10px', borderRadius: '8px', border: '1px solid rgba(34, 197, 94, 0.1)' }}>
              <div style={{ width: '6px', height: '6px', borderRadius: '999px', backgroundColor: '#22C55E' }}></div>
              <span>LIVE</span>
            </div>

            {/* Error / Status Messages */}
            {(error || !cfg.phoneImage || (!canGenerateMore && cfg.phoneImage)) && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 'bold' }}>
                <span style={{ 
                  color: error || (!canGenerateMore && cfg.phoneImage) ? '#EF4444' : '#8090B8',
                  maxWidth: '140px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                }}>
                  {error || (!cfg.phoneImage ? 'Upload phone image first' : 'No credits remaining')}
                </span>
              </div>
            )}

            {/* Primary Action Button */}
            <motion.button
              onClick={download}
              disabled={downloading || !cfg.phoneImage || !canGenerateMore}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              style={{
                display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '12px', border: 'none', cursor: (downloading || !cfg.phoneImage || !canGenerateMore) ? 'not-allowed' : 'pointer',
                backgroundColor: done ? '#22C55E' : '#4F7FFF',
                color: '#FFFFFF', fontSize: '13px', fontWeight: 'bold', boxShadow: '0 4px 12px rgba(79, 127, 255, 0.2)',
                opacity: (!cfg.phoneImage || !canGenerateMore) && !downloading ? 0.5 : 1
              }}
            >
              {downloading ? (
                <><Loader2 className="animate-spin" size={16} /> <span style={{display: 'none', sm: 'inline'}}>Generating...</span></>
              ) : done ? (
                <><CheckCircle2 size={16} /> <span style={{display: 'none', sm: 'inline'}}>Finished</span></>
              ) : (
                <><Download size={16} /> <span style={{display: 'none', sm: 'inline'}}>Download</span></>
              )}
            </motion.button>
          </div>
        );

        if (embedded) {
          const portalTarget = document.getElementById('studio-toolbar-portal');
          return portalTarget ? createPortal(actions, portalTarget) : null;
        }

        return (
          <nav className="navbar">
            <div className="navbar-brand">
              <div className="brand-icon"><Sparkles size={16} /></div>
              <div>
                <h1 className="brand-title">Poster Studio</h1>
                <p className="brand-sub">Professional Ad Generator</p>
              </div>
            </div>
            {actions}
          </nav>
        );
      })()}

      <div className="main-layout">
        {/* ══════ LEFT PANEL: Controls ══════ */}
        <div className="left-panel">

          {/* Presets */}
          <Sec id="presets" icon={<Sparkles size={13} />} title="Quick Presets"
            open={openSections.presets} toggle={toggleSection}>
            <div className="preset-row">
              {BUILT_IN_PRESETS.map((p, i) => (
                <button key={i} className="preset-btn" onClick={() => applyPreset(p)}>{p.name}</button>
              ))}
            </div>
            {userPresets.length > 0 && (
              <>
                <div className="inp-label" style={{ marginTop: 6 }}>Your Presets</div>
                <div className="preset-row">
                  {userPresets.map((p, i) => (
                    <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      <button className="preset-btn" onClick={() => applyPreset(p)}>{p.name}</button>
                      <button className="preset-btn delete" onClick={() => deletePreset(i)} title="Delete">
                        <Trash2 size={10} />
                      </button>
                    </span>
                  ))}
                </div>
              </>
            )}
            <button className="preset-btn save" onClick={savePreset}>
              <Save size={10} style={{ marginRight: 4 }} /> Save Current as Preset
            </button>
          </Sec>

          {/* Upload Images */}
          <Sec id="images" icon="📷" title="Upload Images"
            open={openSections.images} toggle={toggleSection}>
            <div className="upload-grid">
              <UpBox label="Phone PNG" sub="Transparent bg"
                has={!!cfg.phoneImage} accept="image/*"
                onChange={e => imgUpload(e, 'phoneImage')} />
              <UpBox label="Shop Logo" sub="Transparent bg"
                has={!!cfg.logoImage} accept="image/*"
                onChange={e => imgUpload(e, 'logoImage')} />
            </div>
          </Sec>

          {/* Background Mode */}
          <Sec id="bgmode" icon={<ImageIcon size={13} />} title="Background"
            open={openSections.bgmode} toggle={toggleSection}>
            <div className="pill-row" style={{ marginBottom: 4 }}>
              {bgModeKeys.map(k => (
                <button key={k}
                  className={`pill-btn ${cfg.bgMode === k ? 'active' : ''} ${(k === 'photo' || k === 'both') && !cfg.bgPhoto ? 'disabled-pill' : ''}`}
                  onClick={() => {
                    if ((k === 'photo' || k === 'both') && !cfg.bgPhoto) return;
                    up({ bgMode: k });
                  }}
                  title={BG_MODES[k].desc}>
                  {BG_MODES[k].name}
                </button>
              ))}
            </div>
            <UpBox label="Background Image" sub="Custom background"
              has={!!cfg.bgPhoto} accept="image/*"
              onChange={e => imgUpload(e, 'bgPhoto')} />
            
            <div className="inp-label" style={{ marginTop: 12 }}>Or choose a Preset Background:</div>
            <button className="reset-btn" style={{ marginBottom: 4 }}
              onClick={() => setShowBgGallery(v => !v)}>
              {showBgGallery ? '▲ Hide Gallery' : `▼ Browse ${BG_TOTAL} Backgrounds`}
            </button>
            {showBgGallery && (
              <>
                <div style={{
                  display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px',
                  maxHeight: '320px', overflowY: 'auto', padding: '4px', marginTop: '12px',
                  width: '100%', minWidth: '0'
                }}>
                  {visibleBgIndexes.map((n) => {
                    const src = `/${n}.png`;
                    const isActive = cfg.bgPhoto === src;
                    return (
                      <button key={n} onClick={() => { up({ bgPhoto: src, bgMode: 'both' }); setShowBgGallery(false); }}
                        title={`Background ${n}`}
                        style={{
                          aspectRatio: '16/9', borderRadius: '8px', overflow: 'hidden',
                          border: isActive ? '2px solid #4F7FFF' : '1px solid #252A3A',
                          padding: 0, cursor: 'pointer', background: '#12151E',
                          position: 'relative', display: 'block', width: '100%', minWidth: '0'
                        }}>
                        <img src={src} alt={`bg-${n}`} loading="lazy" decoding="async"
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        <span style={{
                          position: 'absolute', bottom: '2px', right: '4px',
                          fontSize: '9px', color: 'rgba(255,255,255,0.8)', fontWeight: '700',
                          textShadow: '0 1px 3px rgba(0,0,0,0.8)'
                        }}>{n}</span>
                        {isActive && (
                          <div style={{
                            position: 'absolute', inset: 0,
                            background: 'rgba(79,127,255,0.25)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}>
                            <span style={{ fontSize: '16px', color: '#fff', textShadow: '0 1px 4px rgba(0,0,0,0.8)' }}>✓</span>
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
                {bgVisibleCount < BG_TOTAL && (
                  <button
                    className="reset-btn"
                    style={{ marginTop: '12px', width: '100%', textAlign: 'center', padding: '8px', backgroundColor: 'rgba(79, 127, 255, 0.05)', borderRadius: '8px', border: '1px solid rgba(79, 127, 255, 0.1)', color: '#4F7FFF', fontWeight: 'bold' }}
                    onClick={() => setBgVisibleCount(v => Math.min(v + BG_BATCH_SIZE, BG_TOTAL))}
                  >
                    Load More ({Math.min(bgVisibleCount, BG_TOTAL)} / {BG_TOTAL})
                  </button>
                )}
              </>
            )}
            {cfg.bgPhoto?.startsWith('/') && (
              <button className="reset-btn" style={{ marginTop: 4 }}
                onClick={() => up({ bgPhoto: null, bgMode: 'design' })}>
                ✕ Remove Preset Background
              </button>
            )}
            {cfg.bgPhoto && (
              <>
                <IR label={`Visibility: ${Math.round(cfg.bgPhotoOpacity * 100)}%`}>
                  <input type="range" className="slider" min={0.05} max={1} step={0.05}
                    value={cfg.bgPhotoOpacity}
                    onChange={e => up({ bgPhotoOpacity: parseFloat(e.target.value) })} />
                </IR>
                {cfg.bgMode === 'both' && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer', fontSize: 11, color: 'var(--text1)' }}>
                    <input type="checkbox" checked={cfg.showBgPattern}
                      onChange={e => up({ showBgPattern: e.target.checked })}
                      style={{ accentColor: 'var(--accent)', width: 13, height: 13 }} />
                    Show pattern overlay
                  </label>
                )}
                <button className="reset-btn" onClick={() => up({ bgPhoto: null, bgMode: 'design' })}>
                  ✕ Remove Background Photo
                </button>
              </>
            )}
            <IR label="Gradient Direction">
              <div className="dim-grid">
                {GRADIENT_DIRECTIONS.map(gd => (
                  <button key={gd.value}
                    className={`dim-btn ${cfg.gradientDirection === gd.value ? 'active' : ''}`}
                    onClick={() => up({ gradientDirection: gd.value as GradientDirection })}
                    style={{ minWidth: 28 }}>
                    {gd.label}
                  </button>
                ))}
              </div>
            </IR>
          </Sec>

          {/* Shop Info */}
          <Sec id="shop" icon="🏪" title="Shop Info"
            open={openSections.shop} toggle={toggleSection}>
            <IR label="Shop Name"><input className="inp" value={cfg.shopName} onChange={e => up({ shopName: e.target.value })} /></IR>
            <div className="two-col">
              <IR label="Phone Number"><input className="inp" value={cfg.phone} onChange={e => up({ phone: e.target.value })} /></IR>
              <IR label="Instagram"><input className="inp" value={cfg.instagram} onChange={e => up({ instagram: e.target.value })} /></IR>
            </div>
            <IR label="Address"><input className="inp" value={cfg.address} onChange={e => up({ address: e.target.value })} /></IR>
            {cfg.logoImage && (
              <IR label={`Logo Size: ${Math.round(cfg.logoScale * 100)}%`}>
                <input type="range" className="slider" min={0.2} max={3.0} step={0.05}
                  value={cfg.logoScale}
                  onChange={e => up({ logoScale: parseFloat(e.target.value) })} />
              </IR>
            )}
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text1)', marginTop: 12 }}>
              <input type="checkbox" checked={cfg.transparentFooter}
                onChange={e => up({ transparentFooter: e.target.checked })}
                style={{ accentColor: 'var(--accent)', width: 14, height: 14 }} />
              Transparent Footer
            </label>
          </Sec>

          {/* Product */}
          <Sec id="product" icon="📱" title="Product"
            open={openSections.product} toggle={toggleSection}>
            <div className="two-col">
              <IR label="Brand"><input className="inp" value={cfg.brand} onChange={e => up({ brand: e.target.value })} /></IR>
              <IR label="Storage">
                <div className="sel-wrap">
                  <select className="inp" value={cfg.storage} onChange={e => up({ storage: e.target.value })}>
                    {[...STORAGE_OPTS, 'Custom'].map(s => <option key={s}>{s}</option>)}
                  </select>
                  <ChevronDown size={12} className="sel-arr" />
                </div>
              </IR>
            </div>
            <IR label="Model Name"><input className="inp" value={cfg.modelName} onChange={e => up({ modelName: e.target.value })} /></IR>
            <div className="two-col">
              <IR label="Price ₹">
                <div className="inp-icon-w"><IndianRupee size={12} className="inp-ico" />
                  <input className="inp pl" value={cfg.price} onChange={e => up({ price: e.target.value })} /></div>
              </IR>
              <IR label="Old Price">
                <div className="inp-icon-w"><IndianRupee size={12} className="inp-ico" />
                  <input className="inp pl" value={cfg.oldPrice} placeholder="0" onChange={e => up({ oldPrice: e.target.value })} /></div>
              </IR>
            </div>
            <IR label="EMI Text (optional)">
              <input className="inp" value={cfg.emiText} placeholder="Starting ₹999/mo"
                onChange={e => up({ emiText: e.target.value })} />
            </IR>
            <IR label="Features (1 per line, max 5)">
              <textarea className="inp" rows={3} value={cfg.features.join('\n')}
                onChange={e => up({ features: e.target.value.split('\n').slice(0, 5) })}
                placeholder={"Brand New\nSeal Pack\nOrange Color"} />
            </IR>
          </Sec>

          {/* Phone Controls */}
          <Sec id="phone" icon={<Move size={13} />} title="Phone Position & Size"
            open={openSections.phone} toggle={toggleSection}>
            <IR label={`Scale: ${Math.round(cfg.phoneScale * 100)}%`}>
              <input type="range" className="slider" min={0.1} max={5.0} step={0.02}
                value={cfg.phoneScale}
                onChange={e => up({ phoneScale: parseFloat(e.target.value) })} />
            </IR>
            <IR label={`Horizontal: ${cfg.phoneOffsetX > 0 ? '+' : ''}${cfg.phoneOffsetX}%`}>
              <input type="range" className="slider" min={-250} max={250} step={1}
                value={cfg.phoneOffsetX}
                onChange={e => up({ phoneOffsetX: parseInt(e.target.value) })} />
            </IR>
            <IR label={`Vertical: ${cfg.phoneOffsetY > 0 ? '+' : ''}${cfg.phoneOffsetY}%`}>
              <input type="range" className="slider" min={-250} max={250} step={1}
                value={cfg.phoneOffsetY}
                onChange={e => up({ phoneOffsetY: parseInt(e.target.value) })} />
            </IR>
            <IR label={`Rotation: ${cfg.phoneRotation}°`}>
              <input type="range" className="slider" min={-30} max={30} step={1}
                value={cfg.phoneRotation}
                onChange={e => up({ phoneRotation: parseInt(e.target.value) })} />
            </IR>
            <button className="reset-btn" onClick={() => up({
              phoneScale: 1, phoneOffsetX: 0, phoneOffsetY: 0, phoneRotation: 0
            })}>
              <RotateCcw size={10} style={{ marginRight: 3 }} /> Reset Position
            </button>
          </Sec>

          {/* Typography */}
          <Sec id="typography" icon={<Type size={13} />} title="Typography"
            open={openSections.typography} toggle={toggleSection}>
            <IR label={`Model Font Size: ${Math.round(cfg.modelFontSize * 100)}%`}>
              <input type="range" className="slider" min={0.5} max={2} step={0.05}
                value={cfg.modelFontSize}
                onChange={e => up({ modelFontSize: parseFloat(e.target.value) })} />
            </IR>
            <IR label={`Feature Font Size: ${Math.round(cfg.featFontSize * 100)}%`}>
              <input type="range" className="slider" min={0.5} max={2} step={0.05}
                value={cfg.featFontSize}
                onChange={e => up({ featFontSize: parseFloat(e.target.value) })} />
            </IR>
            <IR label={`Price Font Size: ${Math.round(cfg.priceFontSize * 100)}%`}>
              <input type="range" className="slider" min={0.5} max={2} step={0.05}
                value={cfg.priceFontSize}
                onChange={e => up({ priceFontSize: parseFloat(e.target.value) })} />
            </IR>
            <IR label="Text Effect">
              <div className="pill-row">
                {textEffectKeys.map(k => (
                  <button key={k} className={`pill-btn ${cfg.textEffect === k ? 'active' : ''}`}
                    onClick={() => up({ textEffect: k })}>{TEXT_EFFECTS[k].name}</button>
                ))}
              </div>
            </IR>
          </Sec>

          {/* Ribbon */}
          <Sec id="ribbon" icon={<Tag size={13} />} title="Offer Ribbon"
            open={openSections.ribbon} toggle={toggleSection}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text1)' }}>
              <input type="checkbox" checked={cfg.showRibbon}
                onChange={e => up({ showRibbon: e.target.checked })}
                style={{ accentColor: 'var(--accent)', width: 14, height: 14 }} />
              Show ribbon badge
            </label>
            {cfg.showRibbon && (
              <>
                <IR label="Ribbon Text">
                  <input className="inp" value={cfg.ribbonText}
                    placeholder="SPECIAL OFFER / DIWALI SALE"
                    onChange={e => up({ ribbonText: e.target.value })} />
                </IR>
                <IR label={`Horizontal Offset: ${cfg.ribbonOffsetX > 0 ? '+' : ''}${cfg.ribbonOffsetX}%`}>
                  <input type="range" className="slider" min={-50} max={50} step={1}
                    value={cfg.ribbonOffsetX}
                    onChange={e => up({ ribbonOffsetX: parseInt(e.target.value) })} />
                </IR>
                <IR label={`Vertical Offset: ${cfg.ribbonOffsetY > 0 ? '+' : ''}${cfg.ribbonOffsetY}%`}>
                  <input type="range" className="slider" min={-50} max={50} step={1}
                    value={cfg.ribbonOffsetY}
                    onChange={e => up({ ribbonOffsetY: parseInt(e.target.value) })} />
                </IR>
              </>
            )}
          </Sec>

          {/* Watermark */}
          <Sec id="watermark" icon={<Type size={13} />} title="Watermark"
            open={openSections.watermark} toggle={toggleSection}>
            <IR label="Watermark text">
              <input className="inp" value={cfg.watermark}
                placeholder="@krishnamobiile"
                onChange={e => up({ watermark: e.target.value })} />
            </IR>
            <IR label={`Opacity: ${Math.round(cfg.watermarkOpacity * 100)}%`}>
              <input type="range" className="slider" min={0.05} max={0.5} step={0.01}
                value={cfg.watermarkOpacity}
                onChange={e => up({ watermarkOpacity: parseFloat(e.target.value) })} />
            </IR>
            <IR label={`Size: ${Math.round(cfg.watermarkSize * 100)}%`}>
              <input type="range" className="slider" min={0.5} max={2} step={0.1}
                value={cfg.watermarkSize}
                onChange={e => up({ watermarkSize: parseFloat(e.target.value) })} />
            </IR>
          </Sec>

          {/* Custom Colors */}
          <Sec id="colors" icon="🖌️" title="Custom Colors"
            open={openSections.colors} toggle={toggleSection}>
            <p style={{ fontSize: 10, color: 'var(--text2)', marginBottom: 4 }}>Override individual colors. Leave empty for theme default.</p>
            <div className="two-col">
              <ColorOverride label="Model Text" value={cfg.modelTextColor} onChange={v => up({ modelTextColor: v })} />
              <ColorOverride label="Brand Text" value={cfg.brandTextColor} onChange={v => up({ brandTextColor: v })} />
            </div>
            <div className="two-col">
              <ColorOverride label="Feature Text" value={cfg.featTextColor} onChange={v => up({ featTextColor: v })} />
              <ColorOverride label="Price Badge" value={cfg.priceBgColor} onChange={v => up({ priceBgColor: v })} />
            </div>
            <div className="two-col">
              <ColorOverride label="Storage Badge" value={cfg.storageBgColor} onChange={v => up({ storageBgColor: v })} />
              <ColorOverride label="Footer Bg" value={cfg.footerBgColor} onChange={v => up({ footerBgColor: v })} />
            </div>
            <ColorOverride label="Footer Text" value={cfg.footerTextColor} onChange={v => up({ footerTextColor: v })} />
            {(cfg.modelTextColor || cfg.brandTextColor || cfg.featTextColor ||
              cfg.priceBgColor || cfg.storageBgColor || cfg.footerBgColor || cfg.footerTextColor) && (
                <button className="reset-btn" onClick={() => up({
                  modelTextColor: null, brandTextColor: null, featTextColor: null,
                  priceBgColor: null, storageBgColor: null, footerBgColor: null, footerTextColor: null
                })}>↺ Reset all to theme</button>
              )}
          </Sec>

          {/* Accent Color */}
          <Sec id="accent" icon="🎨" title="Accent Color"
            open={openSections.accent} toggle={toggleSection}>
            <div className="color-grid">
              {ACCENT_PRESETS.map(c => (
                <button key={c} className={`color-btn ${cfg.accentColor === c ? 'active' : ''}`}
                  style={{ background: c, border: c === '#FFFFFF' ? '2px solid #444' : '2px solid transparent' }}
                  onClick={() => up({ accentColor: cfg.accentColor === c ? null : c })}
                  title={c} />
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexBasis: '100%' }}>
                <input type="color" className="color-picker"
                  value={cfg.accentColor ?? '#2563EB'}
                  onChange={e => up({ accentColor: e.target.value })} />
                <span style={{ fontSize: 10, color: 'var(--text2)' }}>Custom</span>
                {cfg.accentColor && (
                  <button className="reset-btn" onClick={() => up({ accentColor: null })}>Reset</button>
                )}
              </div>
            </div>
          </Sec>

          {/* QR Code */}
          <Sec id="qrcode" icon={<QrCode size={13} />} title="QR Code"
            open={openSections.qrcode} toggle={toggleSection}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text1)' }}>
              <input type="checkbox" checked={cfg.showQrCode}
                onChange={e => up({ showQrCode: e.target.checked })}
                style={{ accentColor: 'var(--accent)', width: 14, height: 14 }} />
              Show QR Code on poster
            </label>
            {cfg.showQrCode && (
              <IR label="URL">
                <input className="inp" value={cfg.qrCodeUrl}
                  placeholder="https://your-product-link.com"
                  onChange={e => up({ qrCodeUrl: e.target.value })} />
              </IR>
            )}
          </Sec>

          {/* Poster Size */}
          <Sec id="size" icon={<Maximize size={13} />} title="Poster Size"
            open={openSections.size} toggle={toggleSection}>
            <div className="dim-grid">
              {dimKeys.map(d => (
                <button key={d} className={`dim-btn ${cfg.dimension === d ? 'active' : ''}`}
                  onClick={() => up({ dimension: d })}>{DIMENSIONS[d].label}</button>
              ))}
            </div>
          </Sec>

          {/* Export Settings */}
          <Sec id="export" icon={<FileImage size={13} />} title="Export Settings"
            open={openSections.export} toggle={toggleSection}>
            <IR label="Format">
              <div className="pill-row">
                {exportFmtKeys.map(k => (
                  <button key={k} className={`pill-btn ${cfg.exportFormat === k ? 'active' : ''}`}
                    onClick={() => up({ exportFormat: k })}>{EXPORT_FORMATS[k].name}</button>
                ))}
              </div>
            </IR>
            <IR label="Resolution">
              <div className="pill-row">
                {([1, 2, 3] as ExportScale[]).map(s => (
                  <button key={s} className={`pill-btn ${cfg.exportScale === s ? 'active' : ''}`}
                    onClick={() => up({ exportScale: s })}>{s}x{s === 1 ? '' : s === 2 ? ' (HD)' : ' (Print)'}</button>
                ))}
              </div>
            </IR>
            {cfg.exportFormat === 'jpeg' && (
              <IR label={`JPEG Quality: ${Math.round(cfg.jpegQuality * 100)}%`}>
                <input type="range" className="slider" min={0.1} max={1} step={0.05}
                  value={cfg.jpegQuality}
                  onChange={e => up({ jpegQuality: parseFloat(e.target.value) })} />
              </IR>
            )}
          </Sec>

        </div>

        {/* ══════ RIGHT PANEL: Preview ══════ */}
        <div className="right-panel">

          {/* Toolbar: Theme, Template, Badge, Pattern, Font */}
          <div className="toolbar-area">
            <PillGroup label="Theme">
              {themeKeys.map(k => (
                <button key={k} className={`pill-btn ${cfg.theme === k ? 'active' : ''}`}
                  onClick={() => up({ theme: k })}>
                  {THEMES[k].emoji} {THEMES[k].name}
                </button>
              ))}
            </PillGroup>
            <PillGroup label="Template">
              {templateKeys.map(k => (
                <button key={k} className={`pill-btn ${cfg.template === k ? 'active' : ''}`}
                  onClick={() => up({ template: k })} title={TEMPLATES[k].desc}>
                  {TEMPLATES[k].name}
                </button>
              ))}
            </PillGroup>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <PillGroup label="Badge Style">
                {badgeKeys.map(k => (
                  <button key={k} className={`pill-btn ${cfg.badgeStyle === k ? 'active' : ''}`}
                    onClick={() => up({ badgeStyle: k })}>{BADGE_STYLES[k].name}</button>
                ))}
              </PillGroup>
              <PillGroup label="Badge Position">
                {badgePosKeys.map(k => (
                  <button key={k} className={`pill-btn ${cfg.badgePosition === k ? 'active' : ''}`}
                    onClick={() => up({ badgePosition: k })}>{BADGE_POSITIONS[k].name}</button>
                ))}
              </PillGroup>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <PillGroup label="Pattern">
                {bgKeys.map(k => (
                  <button key={k} className={`pill-btn ${cfg.bgPattern === k ? 'active' : ''}`}
                    onClick={() => up({ bgPattern: k })}>{BG_PATTERNS[k].name}</button>
                ))}
              </PillGroup>
              <PillGroup label="Font">
                {fontKeys.map(k => (
                  <button key={k} className={`pill-btn ${cfg.fontStyle === k ? 'active' : ''}`}
                    onClick={() => up({ fontStyle: k })}>{FONT_STYLES[k].name}</button>
                ))}
              </PillGroup>
            </div>
          </div>

          {/* Preview Area */}
          <div className="preview-area">
            <div className="zoom-controls">
              {ZOOM_LEVELS.map(z => (
                <button key={z.label}
                  className={`zoom-btn ${zoom === z.value ? 'active' : ''}`}
                  onClick={() => setZoom(z.value)}>
                  {z.label}
                </button>
              ))}
            </div>
            <div className="preview-scroll" ref={measureRef}>
              <div className="preview-wrapper">
                <div className="preview-inner" style={{
                  width: w * previewScale,
                  height: h * previewScale,
                  overflow: 'hidden'
                }}>
                  <div style={{
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                    width: w,
                    height: h,
                  }}>
                    <PosterCanvas config={debouncedCfg} />
                  </div>
                </div>
              </div>
            </div>
          </div>


        </div>
      </div>

      {/* Hidden full-size export div — rendered to body via portal so app-shell overflow:hidden doesn't clip it */}
      {createPortal(
        <div style={{
          position: 'fixed', top: 0, left: '110vw',
          width: w, height: h, overflow: 'hidden',
          opacity: 0, pointerEvents: 'none', zIndex: -999,
        }} aria-hidden="true">
          <PosterCanvas ref={exportRef} config={cfg} />
        </div>,
        document.body
      )}
    </div>
  );
}

/* ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ Mini Components ━━ */
function Sec({ id, icon, title, open, toggle, children }: {
  id: string; icon: string | React.ReactNode; title: string;
  open: boolean; toggle: (id: string) => void; children: React.ReactNode;
}) {
  return (
    <div className="section">
      <div className="section-header" onClick={() => toggle(id)}>
        <span className="section-icon">{icon}</span>
        <h2 className="section-title">{title}</h2>
        <motion.div
           animate={{ rotate: open ? 180 : 0 }}
           transition={{ duration: 0.2 }}
           style={{ display: 'flex' }}
        >
          <ChevronDown size={14} className="section-chevron" />
        </motion.div>
      </div>
      <motion.div
        initial={false}
        animate={{
          height: open ? 'auto' : 0,
          opacity: open ? 1 : 0,
          marginTop: open ? 12 : 0,
          marginBottom: open ? 12 : 0
        }}
        transition={{ duration: 0.3, ease: 'easeInOut' }}
        style={{ overflow: 'hidden' }}
      >
        <div className="section-body">{children}</div>
      </motion.div>
    </div>
  );
}

function IR({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="input-row"><label className="inp-label">{label}</label>{children}</div>;
}

function UpBox({ label, sub, has, accept, onChange }: {
  label: string; sub: string; has: boolean; accept: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div className={`upload-box ${has ? 'has-file' : ''}`} onClick={() => ref.current?.click()}>
      <input type="file" accept={accept} ref={ref} onChange={onChange} style={{ display: 'none' }} />
      {has
        ? <><CheckCircle2 size={20} className="upload-check" /><span className="upload-label">{label} ✓</span><span className="upload-sub">Click to change</span></>
        : <><Upload size={20} className="upload-icon" /><span className="upload-label">{label}</span><span className="upload-sub">{sub}</span></>}
    </div>
  );
}

function PillGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="pill-group">
      <div className="pill-label">{label}</div>
      <div className="pill-row">{children}</div>
    </div>
  );
}

function ColorOverride({ label, value, onChange }: {
  label: string; value: string | null; onChange: (v: string | null) => void;
}) {
  return (
    <div className="input-row">
      <label className="inp-label">{label}</label>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <input type="color" className="color-picker"
          value={value ?? '#ffffff'}
          onChange={e => onChange(e.target.value)} />
        <span style={{ fontSize: 10, color: 'var(--text2)', flex: 1 }}>
          {value ?? <em>default</em>}
        </span>
        {value && (
          <button className="reset-btn" onClick={() => onChange(null)}>✕</button>
        )}
      </div>
    </div>
  );
}
