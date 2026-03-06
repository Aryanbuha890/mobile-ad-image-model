/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useRef, useCallback } from 'react';
import html2canvas from 'html2canvas';
import { motion } from 'motion/react';
import {
  Upload, Download, Loader2, CheckCircle2,
  IndianRupee, ChevronDown, Sparkles, Tag, Type, Image,
} from 'lucide-react';
import PosterCanvas from './components/PosterCanvas';
import { THEMES } from './themes';
import { DIMENSIONS, TEMPLATES, BADGE_STYLES, BG_PATTERNS, BG_MODES, FONT_STYLES } from './types';
import type { PosterConfig, ThemeKey, DimensionKey, TemplateKey, BadgeStyle, BgPattern, BgMode, FontStyle } from './types';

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
  features: ['Brand New', 'Seal Pack', 'Orange Color', '1 Year Official Apple Store Warranty'],
  phoneImage: null,
  theme: 'minimal_white',
  template: 'classic',
  badgeStyle: 'combined',
  bgPattern: 'swoosh',
  accentColor: null,
  dimension: '1080x1350',
  bgPhoto: null,
  bgPhotoOpacity: 0.40,
  showBgPattern: true,
  bgMode: 'design',
  modelTextColor: null,
  brandTextColor: null,
  featTextColor: null,
  priceBgColor: null,
  storageBgColor: null,
  footerBgColor: null,
  footerTextColor: null,
  fontStyle: 'outfit',
  watermark: '',
  showRibbon: false,
  ribbonText: 'SPECIAL OFFER',
};

const ACCENT_PRESETS = [
  '#2563EB', '#7C3AED', '#DB2777', '#DC2626', '#D97706', '#059669', '#0891B2', '#F97316',
  '#4F46E5', '#BE185D', '#B91C1C', '#92400E', '#065F46', '#0C4A6E', '#FFFFFF', '#000000',
];

const STORAGE_OPTS = ['32GB', '64GB', '128GB', '256GB', '512GB', '1TB', '2TB'];

export default function App() {
  const [cfg, setCfg] = useState<PosterConfig>(DEFAULT);
  const [downloading, setDl] = useState(false);
  const [done, setDone] = useState(false);
  const exportRef = useRef<HTMLDivElement>(null);

  const up = useCallback((patch: Partial<PosterConfig>) => {
    setCfg(p => ({ ...p, ...patch }));
    setDone(false);
  }, []);

  const imgUpload = (e: React.ChangeEvent<HTMLInputElement>, field: 'phoneImage' | 'logoImage' | 'bgPhoto') => {
    const f = e.target.files?.[0];
    if (f) {
      // Convert to base64 data URL (not blob URL) so html-to-image can embed it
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
    setDl(true);
    try {
      await document.fonts.ready;
      await new Promise(r => setTimeout(r, 600));
      const { w: pw, h: ph } = DIMENSIONS[cfg.dimension];
      const can = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: null,
        logging: false,
        width: pw,
        height: ph,
        windowWidth: pw,
        windowHeight: ph,
      });
      const link = document.createElement('a');
      link.download = `poster-${cfg.modelName.replace(/\s+/g, '-').toLowerCase()}.png`;
      link.href = can.toDataURL('image/png');
      link.click();
      setDone(true);
      setTimeout(() => setDone(false), 3000);
    } catch (e) { console.error(e); }
    setDl(false);
  };

  const { w, h } = DIMENSIONS[cfg.dimension];
  const maxW = 400, maxH = 560;
  const scale = Math.min(maxW / w, maxH / h);

  const themeKeys = Object.keys(THEMES) as ThemeKey[];
  const templateKeys = Object.keys(TEMPLATES) as TemplateKey[];
  const badgeKeys = Object.keys(BADGE_STYLES) as BadgeStyle[];
  const bgKeys = Object.keys(BG_PATTERNS) as BgPattern[];
  const bgModeKeys = Object.keys(BG_MODES) as BgMode[];
  const dimKeys = Object.keys(DIMENSIONS) as DimensionKey[];
  const fontKeys = Object.keys(FONT_STYLES) as FontStyle[];

  return (
    <div className="app-shell">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-brand">
          <div className="brand-icon"><Sparkles size={18} /></div>
          <div>
            <h1 className="brand-title">Poster Studio</h1>
            <p className="brand-sub">Krishna Mobile Ad Generator</p>
          </div>
        </div>
        <span className="live-badge">● LIVE</span>
      </nav>

      <div className="main-layout">
        {/* ── LEFT: Form ── */}
        <div className="left-panel">

          {/* Images */}
          <Sec icon="📷" title="Upload Images">
            <div className="upload-grid">
              <UpBox label="Phone PNG" sub="Transparent bg (remove.bg)"
                has={!!cfg.phoneImage} accept="image/*"
                onChange={e => imgUpload(e, 'phoneImage')} />
              <UpBox label="Shop Logo" sub="Logo with transparent bg"
                has={!!cfg.logoImage} accept="image/*"
                onChange={e => imgUpload(e, 'logoImage')} />
            </div>
          </Sec>

          {/* Background Mode */}
          <Sec icon={<Image size={15} />} title="Background Mode">
            <div className="pill-row" style={{ marginBottom: 8 }}>
              {bgModeKeys.map(k => (
                <button key={k}
                  className={`pill-btn ${cfg.bgMode === k ? 'active' : ''} ${k === 'photo' && !cfg.bgPhoto ? 'disabled-pill' : ''} ${k === 'both' && !cfg.bgPhoto ? 'disabled-pill' : ''}`}
                  onClick={() => {
                    if ((k === 'photo' || k === 'both') && !cfg.bgPhoto) return;
                    up({ bgMode: k });
                  }}
                  title={BG_MODES[k].desc}>
                  {BG_MODES[k].name}
                </button>
              ))}
            </div>
            <UpBox label="Background Image" sub="Any photo from any angle or side"
              has={!!cfg.bgPhoto} accept="image/*"
              onChange={e => imgUpload(e, 'bgPhoto')} />
            {cfg.bgPhoto && (
              <>
                <div style={{ marginTop: 8 }}>
                  <IR label={`Photo Visibility: ${Math.round(cfg.bgPhotoOpacity * 100)}%`}>
                    <input type="range" className="slider" min={0.05} max={1} step={0.05}
                      value={cfg.bgPhotoOpacity}
                      onChange={e => up({ bgPhotoOpacity: parseFloat(e.target.value) })} />
                  </IR>
                </div>
                {cfg.bgMode === 'both' && (
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 12, color: 'var(--text1)', marginTop: 6 }}>
                    <input type="checkbox" checked={cfg.showBgPattern}
                      onChange={e => up({ showBgPattern: e.target.checked })}
                      style={{ accentColor: 'var(--accent)', width: 14, height: 14 }} />
                    Show pattern design on top of photo
                  </label>
                )}
                <button className="reset-btn" style={{ marginTop: 6 }}
                  onClick={() => up({ bgPhoto: null, bgMode: 'design' })}>✕ Remove Background Photo</button>
              </>
            )}
            {!cfg.bgPhoto && (
              <p style={{ fontSize: 11, color: 'var(--text2)', marginTop: 6 }}>
                Upload a photo to unlock "Photo Only" and "Both" modes. Currently showing inbuilt designs.
              </p>
            )}
          </Sec>

          {/* Shop */}
          <Sec icon="🏪" title="Shop Info">
            <IR label="Shop Name"><input className="inp" value={cfg.shopName} onChange={e => up({ shopName: e.target.value })} /></IR>
            <div className="two-col">
              <IR label="Phone Number"><input className="inp" value={cfg.phone} onChange={e => up({ phone: e.target.value })} /></IR>
              <IR label="Instagram"><input className="inp" value={cfg.instagram} onChange={e => up({ instagram: e.target.value })} /></IR>
            </div>
            <IR label="Address"><input className="inp" value={cfg.address} onChange={e => up({ address: e.target.value })} /></IR>
          </Sec>

          {/* Product */}
          <Sec icon="📱" title="Product">
            <div className="two-col">
              <IR label="Brand"><input className="inp" value={cfg.brand} onChange={e => up({ brand: e.target.value })} /></IR>
              <IR label="Storage">
                <div className="sel-wrap">
                  <select className="inp" value={cfg.storage} onChange={e => up({ storage: e.target.value })}>
                    {[...STORAGE_OPTS, 'Custom'].map(s => <option key={s}>{s}</option>)}
                  </select>
                  <ChevronDown size={13} className="sel-arr" />
                </div>
              </IR>
            </div>
            <IR label="Model Name"><input className="inp" value={cfg.modelName} onChange={e => up({ modelName: e.target.value })} /></IR>
            <div className="two-col">
              <IR label="Price ₹">
                <div className="inp-icon-w"><IndianRupee size={13} className="inp-ico" />
                  <input className="inp pl" value={cfg.price} onChange={e => up({ price: e.target.value })} /></div>
              </IR>
              <IR label="Old Price (optional)">
                <div className="inp-icon-w"><IndianRupee size={13} className="inp-ico" />
                  <input className="inp pl" value={cfg.oldPrice} placeholder="0" onChange={e => up({ oldPrice: e.target.value })} /></div>
              </IR>
            </div>
            <IR label="Features (1 per line, max 5)">
              <textarea className="inp" rows={4} value={cfg.features.join('\n')}
                onChange={e => up({ features: e.target.value.split('\n').slice(0, 5) })}
                placeholder={"Brand New\nSeal Pack\nOrange Color"} />
            </IR>
          </Sec>

          {/* Ribbon / Offer Banner */}
          <Sec icon={<Tag size={15} />} title="Offer Ribbon">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', fontSize: 13, color: 'var(--text1)' }}>
                <input type="checkbox" checked={cfg.showRibbon}
                  onChange={e => up({ showRibbon: e.target.checked })}
                  style={{ accentColor: 'var(--accent)', width: 16, height: 16 }} />
                Show ribbon badge
              </label>
            </div>
            {cfg.showRibbon && (
              <IR label="Ribbon Text">
                <input className="inp" value={cfg.ribbonText}
                  placeholder="SPECIAL OFFER / DIWALI SALE / EMI Available"
                  onChange={e => up({ ribbonText: e.target.value })} />
              </IR>
            )}
          </Sec>

          {/* Watermark */}
          <Sec icon={<Type size={15} />} title="Watermark">
            <IR label="Watermark text (optional)">
              <input className="inp" value={cfg.watermark}
                placeholder="@krishnamobiile / krishnamobile.in"
                onChange={e => up({ watermark: e.target.value })} />
            </IR>
            <p style={{ fontSize: 11, color: 'var(--text2)', marginTop: 4 }}>Subtle diagonal text on the poster</p>
          </Sec>

          {/* Custom Element Colors */}
          <Sec icon="🖌️" title="Custom Colors">
            <p style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 8 }}>Override individual element colors. Leave empty to use theme default.</p>
            <div className="two-col">
              <ColorOverride label="Model Name Text" value={cfg.modelTextColor}
                onChange={v => up({ modelTextColor: v })} />
              <ColorOverride label="Brand Text" value={cfg.brandTextColor}
                onChange={v => up({ brandTextColor: v })} />
            </div>
            <div className="two-col">
              <ColorOverride label="Feature Text" value={cfg.featTextColor}
                onChange={v => up({ featTextColor: v })} />
              <ColorOverride label="Price Badge" value={cfg.priceBgColor}
                onChange={v => up({ priceBgColor: v })} />
            </div>
            <div className="two-col">
              <ColorOverride label="Storage Badge" value={cfg.storageBgColor}
                onChange={v => up({ storageBgColor: v })} />
              <ColorOverride label="Footer Background" value={cfg.footerBgColor}
                onChange={v => up({ footerBgColor: v })} />
            </div>
            <ColorOverride label="Footer Text" value={cfg.footerTextColor}
              onChange={v => up({ footerTextColor: v })} />
            {(cfg.modelTextColor || cfg.brandTextColor || cfg.featTextColor ||
              cfg.priceBgColor || cfg.storageBgColor || cfg.footerBgColor || cfg.footerTextColor) && (
                <button className="reset-btn" onClick={() => up({
                  modelTextColor: null, brandTextColor: null, featTextColor: null,
                  priceBgColor: null, storageBgColor: null, footerBgColor: null, footerTextColor: null
                })}>↺ Reset all colors to theme</button>
              )}
          </Sec>

          {/* Accent color */}
          <Sec icon="🎨" title="Accent Color">
            <div className="color-grid">
              {ACCENT_PRESETS.map(c => (
                <button key={c} className={`color-btn ${cfg.accentColor === c ? 'active' : ''}`}
                  style={{ background: c, border: c === '#FFFFFF' ? '2px solid #444' : '2px solid transparent' }}
                  onClick={() => up({ accentColor: cfg.accentColor === c ? null : c })}
                  title={c} />
              ))}
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexBasis: '100%' }}>
                <input type="color" className="color-picker"
                  value={cfg.accentColor ?? '#2563EB'}
                  onChange={e => up({ accentColor: e.target.value })} />
                <span style={{ fontSize: 11, color: 'var(--text2)' }}>Custom color</span>
                {cfg.accentColor && (
                  <button className="reset-btn" onClick={() => up({ accentColor: null })}>Reset</button>
                )}
              </div>
            </div>
          </Sec>

          {/* Size */}
          <Sec icon="📐" title="Poster Size">
            <div className="dim-grid">
              {dimKeys.map(d => (
                <button key={d} className={`dim-btn ${cfg.dimension === d ? 'active' : ''}`}
                  onClick={() => up({ dimension: d })}>{DIMENSIONS[d].label}</button>
              ))}
            </div>
          </Sec>

        </div>

        {/* ── RIGHT: Preview ── */}
        <div className="right-panel">

          {/* Theme */}
          <PillGroup label="Theme">
            {themeKeys.map(k => (
              <button key={k} className={`pill-btn ${cfg.theme === k ? 'active' : ''}`}
                onClick={() => up({ theme: k })}>
                {THEMES[k].emoji} {THEMES[k].name}
              </button>
            ))}
          </PillGroup>

          {/* Template */}
          <PillGroup label="Template">
            {templateKeys.map(k => (
              <button key={k} className={`pill-btn ${cfg.template === k ? 'active' : ''}`}
                onClick={() => up({ template: k })}
                title={TEMPLATES[k].desc}>
                {TEMPLATES[k].name}
              </button>
            ))}
          </PillGroup>

          {/* Badge */}
          <PillGroup label="Price Badge Style">
            {badgeKeys.map(k => (
              <button key={k} className={`pill-btn ${cfg.badgeStyle === k ? 'active' : ''}`}
                onClick={() => up({ badgeStyle: k })}>
                {BADGE_STYLES[k].name}
              </button>
            ))}
          </PillGroup>

          {/* Background pattern */}
          <PillGroup label="Background Pattern">
            {bgKeys.map(k => (
              <button key={k} className={`pill-btn ${cfg.bgPattern === k ? 'active' : ''}`}
                onClick={() => up({ bgPattern: k })}>
                {BG_PATTERNS[k].name}
              </button>
            ))}
          </PillGroup>

          {/* Font Style */}
          <PillGroup label="Font Style">
            {fontKeys.map(k => (
              <button key={k} className={`pill-btn ${cfg.fontStyle === k ? 'active' : ''}`}
                onClick={() => up({ fontStyle: k })}>
                {FONT_STYLES[k].name}
              </button>
            ))}
          </PillGroup>

          {/* Live poster preview (scaled) */}
          <div className="preview-wrapper">
            <div className="preview-inner" style={{ width: w * scale, height: h * scale, overflow: 'hidden' }}>
              <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: w, height: h }}>
                <PosterCanvas config={cfg} />
              </div>
            </div>
          </div>

          {/* Download */}
          <motion.button className={`dl-btn ${downloading ? 'loading' : done ? 'done' : ''}`}
            onClick={download} disabled={downloading || !cfg.phoneImage}
            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            {downloading
              ? <><Loader2 className="spin" size={20} /> Generating PNG...</>
              : done
                ? <><CheckCircle2 size={20} /> Downloaded!</>
                : <><Download size={20} /> Download Poster</>}
          </motion.button>
          {!cfg.phoneImage && <p className="hint">Upload a phone image to enable download</p>}
        </div>
      </div>

      {/* Hidden full-size export div */}
      <div style={{
        position: 'fixed', top: -99999, left: -99999, pointerEvents: 'none',
        width: w, height: h, overflow: 'hidden',
      }}>
        <PosterCanvas ref={exportRef} config={cfg} />
      </div>
    </div>
  );
}

/* ── Mini components ──────────────────────────────────────── */
function Sec({ icon, title, children }: { icon: string | React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="section">
      <div className="section-header">
        <span>{icon}</span>
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="section-body">{children}</div>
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
        ? <><CheckCircle2 size={24} className="upload-check" /><span className="upload-label">{label} ✓</span><span className="upload-sub">Click to change</span></>
        : <><Upload size={24} className="upload-icon" /><span className="upload-label">{label}</span><span className="upload-sub">{sub}</span></>}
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
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <input type="color" className="color-picker"
          value={value ?? '#ffffff'}
          onChange={e => onChange(e.target.value)} />
        <span style={{ fontSize: 11, color: 'var(--text2)', flex: 1 }}>
          {value ?? <em>theme default</em>}
        </span>
        {value && (
          <button className="reset-btn" onClick={() => onChange(null)}>✕</button>
        )}
      </div>
    </div>
  );
}
