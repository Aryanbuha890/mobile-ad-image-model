import React, { forwardRef, useEffect, useState } from 'react';
import QRCode from 'qrcode';
import type { PosterConfig, BadgeStyle, BadgePosition, BgPattern, BgMode, TemplateKey, TextEffect } from '../types';
import { THEMES } from '../themes';
import { DIMENSIONS, FONT_STYLES } from '../types';

/* ── Text effect helper ── */
function textEffectStyle(effect: TextEffect, color: string, acc: string): React.CSSProperties {
    switch (effect) {
        case 'outline': return {
            WebkitTextStroke: `2px ${acc}`,
            color: 'transparent',
            paintOrder: 'stroke fill' as any,
        };
        case 'gradient': return {
            background: `linear-gradient(135deg, ${color}, ${acc})`,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
        };
        case 'shadow': return {
            textShadow: `0 4px 0 rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.4)`,
        };
        case 'glow': return {
            textShadow: `0 0 20px ${acc}88, 0 0 40px ${acc}44, 0 0 80px ${acc}22`,
        };
        default: return {};
    }
}

/* ── QR Code component ── */
function QRCodeDisplay({ url, W, H }: { url: string; W: number; H: number }) {
    const [src, setSrc] = useState<string | null>(null);
    useEffect(() => {
        if (!url) { setSrc(null); return; }
        QRCode.toDataURL(url, {
            width: 140, margin: 1,
            color: { dark: '#000000', light: '#FFFFFF' },
        }).then(setSrc).catch(() => setSrc(null));
    }, [url]);
    if (!src) return null;
    return (
        <div style={{
            position: 'absolute', bottom: H * 0.10, left: W * 0.03,
            background: '#fff', borderRadius: H * 0.012, padding: 6,
            boxShadow: '0 4px 16px rgba(0,0,0,0.25)', zIndex: 8,
        }}>
            <img src={src} alt="QR" crossOrigin="anonymous" style={{ width: H * 0.07, height: H * 0.07, display: 'block' }} />
        </div>
    );
}

/* ── Phone transform helper ── */
function phoneTransformStyle(config: PosterConfig): React.CSSProperties {
    const s = config.phoneScale ?? 1;
    const ox = config.phoneOffsetX ?? 0;
    const oy = config.phoneOffsetY ?? 0;
    const r = config.phoneRotation ?? 0;
    if (s === 1 && ox === 0 && oy === 0 && r === 0) return {};
    return {
        transform: `scale(${s}) translate(${ox}%, ${oy}%) rotate(${r}deg)`,
    };
}

interface Props { config: PosterConfig; }

const PosterCanvas = forwardRef<HTMLDivElement, Props>(({ config }, ref) => {
    const th = THEMES[config.theme];
    const dim = DIMENSIONS[config.dimension];
    const W = dim.w;
    const H = dim.h;
    const acc = config.accentColor ?? th.priceBg;
    const fontFamily = FONT_STYLES[config.fontStyle ?? 'outfit'].family;

    // Resolved colors — prefer user override, fall back to theme
    const col = {
        model: config.modelTextColor ?? th.modelColor,
        brand: config.brandTextColor ?? th.brandColor,
        feat: config.featTextColor ?? th.featColor,
        priceBg: config.priceBgColor ?? acc,
        storageBg: config.storageBgColor ?? th.storageBg,
        footerBg: config.footerBgColor ?? th.footerBg,
        footerText: config.footerTextColor ?? th.footerText,
    };

    const feats = config.features.filter(f => f.trim()).slice(0, 5);

    return (
        <div ref={ref} style={{
            position: 'relative', width: W, height: H, overflow: 'hidden',
            fontFamily
        }}>
            {/* Background */}
            <BgLayer W={W} H={H} theme={th} accent={acc} pattern={config.bgPattern}
                bgPhoto={config.bgPhoto ?? null}
                bgPhotoOpacity={config.bgPhotoOpacity ?? 0.35}
                bgMode={config.bgMode ?? 'design'}
                showPattern={config.showBgPattern ?? true}
                gradientDirection={config.gradientDirection} />

            {/* Ribbon */}
            {config.showRibbon && config.ribbonText && (
                <RibbonBadge W={W} H={H} acc={acc} config={config} />
            )}

            {/* Render chosen template */}
            {config.template === 'classic' && <ClassicLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'bold_center' && <BoldCenterLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'side_split' && <SideSplitLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'luxury' && <LuxuryLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'neon_glow' && <NeonGlowLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'minimal_split' && <MinimalSplitLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'neon_card' && <NeonCardLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'triband' && <TribandLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'diagonal_cut' && <DiagonalCutLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'spotlight' && <SpotlightLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'glass_card' && <GlassCardLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'mega_hero' && <MegaHeroLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}
            {config.template === 'pro_tailwind_hero' && <ProTailwindHeroLayout W={W} H={H} config={config} th={th} acc={acc} feats={feats} fontFamily={fontFamily} col={col} />}

            {/* QR Code */}
            {config.showQrCode && config.qrCodeUrl && (
                <QRCodeDisplay url={config.qrCodeUrl} W={W} H={H} />
            )}

            {/* Watermark */}
            {config.watermark && (
                <div style={{
                    position: 'absolute', bottom: H * 0.10, right: W * 0.03,
                    fontSize: H * 0.014 * (config.watermarkSize ?? 1),
                    color: `rgba(255,255,255,${config.watermarkOpacity ?? 0.22})`,
                    fontWeight: 600, letterSpacing: '0.08em',
                    transform: 'rotate(-30deg)', transformOrigin: 'bottom right',
                    pointerEvents: 'none', userSelect: 'none'
                }}>
                    {config.watermark}
                </div>
            )}
        </div>
    );
});

PosterCanvas.displayName = 'PosterCanvas';
export default PosterCanvas;

/* ═══════════════════════════════════════════════════════════
   RIBBON BADGE
═══════════════════════════════════════════════════════════ */
function RibbonBadge({ W, H, acc, config }: { W: number; H: number; acc: string; config: PosterConfig }) {
    const ox = config.ribbonOffsetX ?? 0;
    const oy = config.ribbonOffsetY ?? 0;
    return (
        <div style={{
            position: 'absolute', top: H * 0.072, left: -W * 0.005, zIndex: 10,
            background: acc,
            padding: `${H * 0.009}px ${W * 0.06}px ${H * 0.009}px ${W * 0.04}px`,
            fontSize: H * 0.022, fontWeight: 800, color: '#fff',
            letterSpacing: '0.05em',
            clipPath: 'polygon(0 0, 100% 0, 95% 50%, 100% 100%, 0 100%)',
            boxShadow: `0 4px 18px ${acc}88`,
            transform: `translate(${ox}%, ${oy}%)`
        }}>
            {config.ribbonText}
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════
   BACKGROUND LAYER
═══════════════════════════════════════════════════════════ */
function badgePositionStyle(pos: BadgePosition, W: number, H: number, footerH: number): React.CSSProperties {
    const base: React.CSSProperties = { position: 'absolute', display: 'flex', zIndex: 5 };
    switch (pos) {
        case 'top-left': return { ...base, top: H * 0.10, left: W * 0.03 };
        case 'top-right': return { ...base, top: H * 0.10, right: W * 0.03 };
        case 'bottom-left': return { ...base, bottom: footerH + H * 0.012, left: W * 0.03 };
        case 'bottom-right': return { ...base, bottom: footerH + H * 0.012, right: W * 0.03 };
        case 'bottom-center': default:
            return { ...base, bottom: footerH + H * 0.012, left: 0, right: 0, justifyContent: 'center', alignItems: 'center' };
    }
}

function BgLayer({ W, H, theme: th, accent, pattern, bgPhoto, bgPhotoOpacity, bgMode, showPattern, gradientDirection }: {
    W: number; H: number; theme: any; accent: string; pattern: BgPattern;
    bgPhoto: string | null; bgPhotoOpacity: number; bgMode: BgMode; showPattern: boolean;
    gradientDirection?: number;
}) {
    const svgW = W; const svgH = H;

    // Use accent color for SVG patterns when accent is set (so color palette changes reflect)
    const patternColor = accent !== th.priceBg ? accent : th.swooshColor;
    const patternOpacity = th.swooshOpacity;

    // Determine what to show based on bgMode
    const showBgGradient = bgMode === 'design' || bgMode === 'both' || !bgPhoto;
    const showBgPhoto = bgPhoto && (bgMode === 'photo' || bgMode === 'both');
    const showSvgPattern = bgMode === 'design' || (bgMode === 'both' && showPattern);

    return (
        <>
            {/* Base gradient — always shown in 'design' mode, also as a base in 'both' */}
            {showBgGradient && (
                <div style={{ position: 'absolute', inset: 0, background: gradientDirection != null ? th.bgGradient.replace(/\d+deg/, `${gradientDirection}deg`) : th.bgGradient }} />
            )}

            {/* Optional background photo */}
            {showBgPhoto && (
                <>
                    <img src={bgPhoto!} alt="" crossOrigin="anonymous"
                        style={{
                            position: 'absolute', inset: 0, width: '100%', height: '100%',
                            objectFit: 'cover', objectPosition: 'center'
                        }} />
                    {/* dimming overlay so elements stay readable */}
                    <div style={{
                        position: 'absolute', inset: 0,
                        background: `rgba(0,0,0,${1 - bgPhotoOpacity})`,
                    }} />
                </>
            )}

            {/* SVG pattern overlay — shown in 'design' mode always, in 'both' mode when enabled */}
            {showSvgPattern && <svg style={{ position: 'absolute', inset: 0 }} width={svgW} height={svgH}
                viewBox={`0 0 ${svgW} ${svgH}`}>
                {pattern === 'swoosh' && [0, 1, 2].map(i => {
                    const cx = W * (1.12 + i * 0.22), cy = H * 1.30, r = H * (0.88 + i * 0.18);
                    return <circle key={i} cx={cx} cy={cy} r={r} fill="none"
                        stroke={patternColor} strokeWidth={W * 0.022}
                        opacity={patternOpacity - i * 0.10} />;
                })}
                {pattern === 'waves' && [0, 1, 2, 3].map(i => (
                    <path key={i}
                        d={`M 0 ${H * (0.25 + i * 0.18)} Q ${W * 0.5} ${H * (0.18 + i * 0.18)} ${W} ${H * (0.25 + i * 0.18)}`}
                        fill="none" stroke={patternColor}
                        strokeWidth={W * 0.018} opacity={0.25 - i * 0.05} />
                ))}
                {pattern === 'grid' && <>
                    {Array.from({ length: Math.ceil(W / 80) + 1 }).map((_, i) => (
                        <line key={`v${i}`} x1={i * 80} y1={0} x2={i * 80} y2={H}
                            stroke={patternColor} strokeWidth={1} opacity={0.15} />))}
                    {Array.from({ length: Math.ceil(H / 80) + 1 }).map((_, i) => (
                        <line key={`h${i}`} x1={0} y1={i * 80} x2={W} y2={i * 80}
                            stroke={patternColor} strokeWidth={1} opacity={0.15} />))}
                </>}
                {pattern === 'dots' && Array.from({ length: Math.ceil(H / 60) }).map((_, row) =>
                    Array.from({ length: Math.ceil(W / 60) }).map((_, col) => (
                        <circle key={`${row}-${col}`} cx={col * 60 + 30} cy={row * 60 + 30} r={3}
                            fill={patternColor} opacity={0.20} />))
                )}
                {pattern === 'diagonal' && Array.from({ length: 20 }).map((_, i) => {
                    const off = i * 120 - 400;
                    return <line key={i} x1={off} y1={0} x2={off + H} y2={H}
                        stroke={patternColor} strokeWidth={W * 0.025} opacity={0.12} />;
                })}
                {pattern === 'circles' && [0.15, 0.30, 0.46, 0.62, 0.78].map((r, i) => (
                    <circle key={i} cx={W * 0.5} cy={H * 0.5} r={Math.min(W, H) * r}
                        fill="none" stroke={patternColor} strokeWidth={W * 0.018}
                        opacity={patternOpacity * (0.9 - i * 0.14)} />
                ))}
                {pattern === 'hexagon' && Array.from({ length: 6 }).map((_, row) =>
                    Array.from({ length: 5 }).map((_, col) => {
                        const s = 90;
                        const ox = col * s * 1.73 + (row % 2) * s * 0.865 - 30;
                        const oy = row * s * 1.5 - 30;
                        const pts = Array.from({ length: 6 }).map((_, a) => {
                            const angle = (Math.PI / 3) * a - Math.PI / 6;
                            return `${ox + s * Math.cos(angle)},${oy + s * Math.sin(angle)}`;
                        }).join(' ');
                        return <polygon key={`${row}-${col}`} points={pts}
                            fill="none" stroke={patternColor} strokeWidth={2} opacity={0.18} />;
                    })
                )}
                {pattern === 'cross' && <>
                    {Array.from({ length: Math.ceil(W / 70) + 1 }).map((_, i) =>
                        Array.from({ length: Math.ceil(H / 70) + 1 }).map((_, j) => {
                            const cx2 = i * 70 + 35, cy2 = j * 70 + 35, sz = 12;
                            return <g key={`${i}-${j}`} opacity={0.18}>
                                <line x1={cx2 - sz} y1={cy2} x2={cx2 + sz} y2={cy2}
                                    stroke={patternColor} strokeWidth={2} />
                                <line x1={cx2} y1={cy2 - sz} x2={cx2} y2={cy2 + sz}
                                    stroke={patternColor} strokeWidth={2} />
                            </g>;
                        })
                    )}
                </>}
                {pattern === 'radial' && Array.from({ length: 18 }).map((_, i) => {
                    const angle = (i / 18) * Math.PI * 2;
                    const x2 = W * 0.5 + Math.cos(angle) * Math.max(W, H);
                    const y2 = H * 0.5 + Math.sin(angle) * Math.max(W, H);
                    return <line key={i} x1={W * 0.5} y1={H * 0.5} x2={x2} y2={y2}
                        stroke={patternColor} strokeWidth={W * 0.015}
                        opacity={patternOpacity * 0.6} />;
                })}
            </svg>}
        </>
    );
}

/* ═══════════════════════════════════════════════════════════
   SHARED HELPERS
═══════════════════════════════════════════════════════════ */
interface ColOverrides {
    model: string; brand: string; feat: string;
    priceBg: string; storageBg: string; footerBg: string; footerText: string;
}
interface LayoutProps {
    W: number; H: number; config: PosterConfig; th: any; acc: string; feats: string[];
    fontFamily: string; col: ColOverrides;
}

function Logo({ W, H, config, th }: Pick<LayoutProps, 'W' | 'H' | 'config' | 'th'>) {
    const scale = config.logoScale ?? 1.0;
    return (
        <div style={{
            position: 'absolute', top: H * 0.025, right: W * 0.035,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 10
        }}>
            {config.logoImage
                ? <img src={config.logoImage} alt="logo" crossOrigin="anonymous"
                    style={{ 
                        maxHeight: H * 0.08 * scale, 
                        maxWidth: W * 0.25 * scale, 
                        objectFit: 'contain' 
                    }} />
                : <div style={{
                    background: th.logoPillBg, borderRadius: H * 0.018,
                    padding: `${H * 0.010}px ${W * 0.022}px`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 2px 14px rgba(0,0,0,0.13)',
                    border: '1px solid rgba(255,255,255,0.25)'
                }}><span style={{
                    fontSize: H * 0.020, fontWeight: 800, color: th.modelColor,
                    letterSpacing: '0.04em'
                }}>{config.shopName}</span></div>}
        </div>
    );
}

function Footer({ W, H, config, th, top, col }: Pick<LayoutProps, 'W' | 'H' | 'config' | 'th'> & { top: number; col?: Partial<ColOverrides> }) {
    const fg = config.transparentFooter ? 'transparent' : (col?.footerBg ?? th.footerBg);
    const borderTop = config.transparentFooter ? 'none' : `2px solid ${th.footerBorder}`;
    const ft = col?.footerText ?? th.footerText;
    return (
        <div style={{
            position: 'absolute', top, left: 0, right: 0, bottom: 0,
            background: fg, borderTop: borderTop,
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', gap: H * 0.009, padding: `0 ${W * 0.05}px`
        }}>
            <div style={{
                display: 'flex', alignItems: 'center', gap: W * 0.048,
                fontSize: H * 0.020, fontWeight: 500, color: ft
            }}>
                <IconText icon="phone" color={th.iconColor} text={config.phone} />
                <IconText icon="insta" color={th.iconColor} text={config.instagram} />
            </div>
            <div style={{
                fontSize: H * 0.018, color: ft, textAlign: 'center',
                opacity: 0.9, display: 'flex', alignItems: 'center', gap: 6
            }}>
                <IconText icon="pin" color={th.iconColor} text={config.address} />
            </div>
        </div>
    );
}

function PriceBadge({ W, H, config, th, acc, style, col }: Pick<LayoutProps, 'W' | 'H' | 'config' | 'th' | 'acc'> & { style: BadgeStyle; col?: Partial<ColOverrides> }) {
    const bg = col?.priceBg ?? acc;
    const sbg = col?.storageBg ?? th.storageBg;
    const stxt = th.storageText;
    const ptxt = th.priceText;
    const bdr = acc;

    const pfm = config.priceFontSize ?? 1;
    const fs_s = H * 0.040 * pfm;
    const fs_p = H * 0.054 * pfm;

    if (style === 'none') return null;

    if (style === 'combined') return (
        <div style={{
            display: 'inline-flex', border: `4px solid ${bdr}`,
            borderRadius: H * 0.038, overflow: 'hidden',
            boxShadow: `0 6px 24px ${bg}44`
        }}>
            <div style={{
                background: sbg, padding: `${H * 0.015}px ${W * 0.035}px`,
                display: 'flex', alignItems: 'center',
                borderRight: `3px solid ${bdr}`
            }}>
                <span style={{
                    fontSize: fs_s, fontWeight: 800, color: stxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>
                    {config.storage}
                </span>
            </div>
            <div style={{
                background: bg, padding: `${H * 0.015}px ${W * 0.038}px`,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', minWidth: 0
            }}>
                <span style={{
                    fontSize: fs_p, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>
                    ₹{config.price}
                </span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.017, color: ptxt, opacity: 0.65,
                        textDecoration: 'line-through', whiteSpace: 'nowrap'
                    }}>
                        ₹{config.oldPrice}
                    </span>
                )}
            </div>
        </div>
    );

    if (style === 'separate') return (
        <div style={{ display: 'inline-flex', gap: W * 0.018, alignItems: 'center', maxWidth: '100%' }}>
            <div style={{
                background: sbg, border: `3px solid ${bdr}`,
                borderRadius: H * 0.038, padding: `${H * 0.014}px ${W * 0.035}px`
            }}>
                <span style={{
                    fontSize: fs_s, fontWeight: 800, color: stxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>
                    {config.storage}
                </span>
            </div>
            <div style={{
                background: bg, borderRadius: H * 0.038,
                padding: `${H * 0.014}px ${W * 0.038}px`,
                boxShadow: `0 6px 24px ${bg}55`,
                display: 'flex', flexDirection: 'column', alignItems: 'center'
            }}>
                <span style={{
                    fontSize: fs_p, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>
                    ₹{config.price}
                </span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.017, color: ptxt, opacity: 0.65,
                        textDecoration: 'line-through', whiteSpace: 'nowrap'
                    }}>
                        ₹{config.oldPrice}
                    </span>
                )}
            </div>
        </div>
    );

    if (style === 'wide_banner') return (
        <div style={{
            width: W * 0.82, background: bg, borderRadius: H * 0.025,
            padding: `${H * 0.018}px ${W * 0.05}px`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            boxShadow: `0 8px 32px ${bg}66`
        }}>
            <span style={{
                fontSize: fs_s, fontWeight: 800, color: ptxt,
                fontFamily: "'Outfit',sans-serif",
                background: 'rgba(255,255,255,0.18)', borderRadius: H * 0.018,
                padding: `${H * 0.008}px ${W * 0.040}px`
            }}>
                {config.storage}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{
                    fontSize: fs_p, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>
                    ₹{config.price}
                </span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.016, color: ptxt, opacity: 0.65,
                        textDecoration: 'line-through'
                    }}>₹{config.oldPrice}</span>
                )}
            </div>
        </div>
    );

    if (style === 'stacked') return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: H * 0.012, maxWidth: '100%' }}>
            <div style={{
                background: sbg, border: `3px solid ${bdr}`, borderRadius: H * 0.022,
                padding: `${H * 0.010}px ${W * 0.042}px`
            }}>
                <span style={{
                    fontSize: fs_s, fontWeight: 800, color: stxt,
                    fontFamily: "'Outfit',sans-serif"
                }}>{config.storage}</span>
            </div>
            <div style={{
                background: bg, borderRadius: H * 0.022, padding: `${H * 0.012}px ${W * 0.042}px`,
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                boxShadow: `0 6px 22px ${bg}55`
            }}>
                <span style={{
                    fontSize: fs_p, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>
                    ₹{config.price}
                </span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.017, color: ptxt, opacity: 0.65,
                        textDecoration: 'line-through'
                    }}>₹{config.oldPrice}</span>
                )}
            </div>
        </div>
    );

    if (style === 'tag_ribbon') return (
        <div style={{ display: 'inline-flex', alignItems: 'center', maxWidth: '100%' }}>
            <div style={{
                background: sbg, padding: `${H * 0.018}px ${W * 0.035}px`,
                borderRadius: `${H * 0.030}px 0 0 ${H * 0.030}px`,
                border: `3px solid ${bdr}`, borderRight: 'none',
            }}>
                <span style={{
                    fontSize: fs_s, fontWeight: 800, color: stxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>{config.storage}</span>
            </div>
            <div style={{
                background: bg, padding: `${H * 0.018}px ${W * 0.045}px ${H * 0.018}px ${W * 0.035}px`,
                clipPath: 'polygon(0 0, 100% 0, 92% 50%, 100% 100%, 0 100%)',
                display: 'flex', flexDirection: 'column', alignItems: 'center',
            }}>
                <span style={{
                    fontSize: fs_p, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>₹{config.price}</span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.016, color: ptxt, opacity: 0.65,
                        textDecoration: 'line-through', whiteSpace: 'nowrap'
                    }}>₹{config.oldPrice}</span>
                )}
            </div>
        </div>
    );

    if (style === 'circle_price') return (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: W * 0.025, maxWidth: '100%' }}>
            <div style={{
                background: sbg, border: `3px solid ${bdr}`,
                borderRadius: H * 0.038, padding: `${H * 0.014}px ${W * 0.035}px`
            }}>
                <span style={{
                    fontSize: fs_s, fontWeight: 800, color: stxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>{config.storage}</span>
            </div>
            <div style={{
                width: H * 0.130, height: H * 0.130,
                borderRadius: '50%', background: bg,
                border: `4px solid ${bdr}`,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                boxShadow: `0 6px 28px ${bg}55`
            }}>
                <span style={{
                    fontSize: H * 0.032, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap', lineHeight: 1.1
                }}>₹{config.price}</span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.014, color: ptxt, opacity: 0.60,
                        textDecoration: 'line-through', whiteSpace: 'nowrap'
                    }}>₹{config.oldPrice}</span>
                )}
            </div>
        </div>
    );

    // gradient_bar
    return (
        <div style={{
            width: W * 0.80, borderRadius: H * 0.030,
            background: `linear-gradient(90deg, ${sbg} 0%, ${bg} 55%, ${bg} 100%)`,
            border: `3px solid ${bdr}`,
            padding: `${H * 0.016}px ${W * 0.04}px`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            boxShadow: `0 8px 28px ${bg}44`
        }}>
            <span style={{
                fontSize: fs_s, fontWeight: 800, color: stxt,
                fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
            }}>{config.storage}</span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{
                    fontSize: fs_p, fontWeight: 900, color: ptxt,
                    fontFamily: "'Outfit',sans-serif", whiteSpace: 'nowrap'
                }}>₹{config.price}</span>
                {config.oldPrice && (
                    <span style={{
                        fontSize: H * 0.016, color: ptxt, opacity: 0.65,
                        textDecoration: 'line-through'
                    }}>₹{config.oldPrice}</span>
                )}
            </div>
        </div>
    );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 1: CLASSIC
═══════════════════════════════════════════════════════════ */
function ClassicLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const row1 = feats.slice(0, 3).map(f => `> ${f}`).join('   ');
    const row2 = feats.slice(3).map(f => `> ${f}`).join('   ');

    return <>
        <Logo W={W} H={H} config={config} th={th} />

        {/* Brand */}
        <div style={{
            position: 'absolute', top: H * 0.096, width: '100%', textAlign: 'center',
            fontSize: H * 0.029, fontWeight: 500, color: col.brand,
            letterSpacing: '0.08em'
        }}>{config.brand}</div>

        {/* Model name */}
        <div style={{
            position: 'absolute', top: H * 0.124, width: '100%', textAlign: 'center',
            fontSize: H * 0.080 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
            letterSpacing: '-0.015em', lineHeight: 1.05,
            padding: `0 ${W * 0.04}px`, boxSizing: 'border-box',
            ...textEffectStyle(config.textEffect, col.model, acc)
        }}>
            {config.modelName}
        </div>

        {/* Features */}
        <div style={{
            position: 'absolute', top: H * 0.223, width: '100%', textAlign: 'center',
            padding: `0 ${W * 0.05}px`, boxSizing: 'border-box',
        }}>
            {row1 && <div style={{
                fontSize: H * 0.022 * (config.featFontSize ?? 1), fontWeight: 500, color: col.feat,
                marginBottom: H * 0.005
            }}>{row1}</div>}
            {row2 && <div style={{ fontSize: H * 0.022 * (config.featFontSize ?? 1), fontWeight: 500, color: col.feat }}>{row2}</div>}
        </div>

        {/* Phone */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.262, left: 0, right: 0,
                bottom: footerH + H * 0.130,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)',
                    width: W * 0.60, height: H * 0.05,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.25) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: W * 0.90, objectFit: 'contain',
                        zIndex: 1, ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Badge — bottom-anchored so it never overlaps the footer */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} style={config.badgeStyle} col={col} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 2: BOLD CENTER (full-bleed phone, overlay text)
═══════════════════════════════════════════════════════════ */
function BoldCenterLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const allFeats = feats.slice(0, 4).map(f => `> ${f}`).join('  ');

    return <>
        <Logo W={W} H={H} config={config} th={th} />

        {/* Brand + Model overlay block at top */}
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: H * 0.230,
            background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, transparent 100%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'flex-end', paddingBottom: H * 0.012, zIndex: 2
        }}>
            <div style={{
                fontSize: H * 0.028, fontWeight: 500, color: col.brand,
                letterSpacing: '0.08em', opacity: 0.88
            }}>{config.brand}</div>
            <div style={{
                fontSize: H * 0.088 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
                letterSpacing: '-0.02em', lineHeight: 1.0,
                textShadow: '0 4px 20px rgba(0,0,0,0.4)',
                padding: `0 ${W * 0.04}px`, textAlign: 'center',
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>
            <div style={{
                fontSize: H * 0.020 * (config.featFontSize ?? 1), color: col.feat,
                marginTop: H * 0.006,
                padding: `0 ${W * 0.06}px`, textAlign: 'center'
            }}>{allFeats}</div>
        </div>

        {/* Phone fills center */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.185, left: 0, right: 0,
                height: H * 0.650, display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1
            }}>
                <div style={{
                    position: 'absolute', bottom: '5%', left: '50%', transform: 'translateX(-50%)',
                    width: '50%', height: H * 0.06,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.30) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: W * 0.92, objectFit: 'contain',
                        ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Badge at bottom overlay */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} style={config.badgeStyle} col={col} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 3: SIDE SPLIT (phone right, text left)
═══════════════════════════════════════════════════════════ */
function SideSplitLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const contentBottom = footerH + H * 0.165; // reserve space for badge at bottom

    return <>
        <Logo W={W} H={H} config={config} th={th} />

        {/* Left text column */}
        <div style={{
            position: 'absolute', top: H * 0.105, left: W * 0.04, width: W * 0.48,
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
            height: footerTop - H * 0.105 - H * 0.175
        }}>
            {/* Brand */}
            <div style={{
                fontSize: H * 0.026, fontWeight: 500, color: col.brand,
                letterSpacing: '0.08em', marginBottom: H * 0.008
            }}>{config.brand}</div>

            {/* Model */}
            <div style={{
                fontSize: H * 0.068 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
                lineHeight: 1.0, letterSpacing: '-0.015em',
                marginBottom: H * 0.018,
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>

            {/* Accent line */}
            <div style={{
                width: W * 0.12, height: 4, background: acc,
                borderRadius: 2, marginBottom: H * 0.018
            }} />

            {/* Features */}
            <div style={{
                display: 'flex', flexDirection: 'column', gap: H * 0.010,
            }}>
                {feats.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: W * 0.012 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: acc, flexShrink: 0 }} />
                        <span style={{ fontSize: H * 0.020 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 500 }}>{f}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Right phone */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.080, right: 0, width: W * 0.46,
                bottom: contentBottom,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: '5%', left: '50%', transform: 'translateX(-50%)',
                    width: '60%', height: H * 0.05,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.25) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: '100%', objectFit: 'contain',
                        ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Badge — full width, bottom-anchored above footer */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} style={config.badgeStyle} col={col} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 4: LUXURY (framed, elegant)
═══════════════════════════════════════════════════════════ */
function LuxuryLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;

    return <>
        {/* Top logo bar */}
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: H * 0.090,
            background: 'rgba(0,0,0,0.22)',
            borderBottom: `3px solid ${acc}`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: `0 ${W * 0.04}px`
        }}>
            <div style={{
                fontSize: H * 0.022, fontWeight: 700, color: col.brand,
                letterSpacing: '0.12em'
            }}>{config.brand}</div>
            {config.logoImage
                ? <img src={config.logoImage} alt="logo" crossOrigin="anonymous"
                    style={{ maxHeight: H * 0.052, maxWidth: W * 0.18, objectFit: 'contain' }} />
                : <span style={{ fontSize: H * 0.020, fontWeight: 800, color: col.model }}>
                    {config.shopName}
                </span>}
        </div>

        {/* Decorative corner lines */}
        <svg style={{ position: 'absolute', top: 0, left: 0 }} width={W} height={H}>
            <line x1={W * 0.04} y1={H * 0.10} x2={W * 0.04} y2={H * 0.18} stroke={acc} strokeWidth={3} opacity={0.5} />
            <line x1={W * 0.04} y1={H * 0.10} x2={W * 0.14} y2={H * 0.10} stroke={acc} strokeWidth={3} opacity={0.5} />
            <line x1={W * 0.96} y1={H * 0.10} x2={W * 0.96} y2={H * 0.18} stroke={acc} strokeWidth={3} opacity={0.5} />
            <line x1={W * 0.86} y1={H * 0.10} x2={W * 0.96} y2={H * 0.10} stroke={acc} strokeWidth={3} opacity={0.5} />
        </svg>

        {/* Model name */}
        <div style={{
            position: 'absolute', top: H * 0.098, width: '100%', textAlign: 'center',
            fontSize: H * 0.078 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
            letterSpacing: '-0.01em', lineHeight: 1.05,
            padding: `0 ${W * 0.05}px`, boxSizing: 'border-box',
            ...textEffectStyle(config.textEffect, col.model, acc)
        }}>
            {config.modelName}
        </div>

        {/* Feature chips */}
        <div style={{
            position: 'absolute', top: H * 0.208, width: '100%',
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            gap: W * 0.015, padding: `0 ${W * 0.06}px`, boxSizing: 'border-box'
        }}>
            {feats.map((f, i) => (
                <div key={i} style={{
                    background: `${acc}22`, border: `1.5px solid ${acc}66`,
                    borderRadius: H * 0.020, padding: `${H * 0.007}px ${W * 0.025}px`
                }}>
                    <span style={{
                        fontSize: H * 0.018 * (config.featFontSize ?? 1), fontWeight: 600, color: col.feat,
                    }}>› {f}</span>
                </div>
            ))}
        </div>

        {/* Phone */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.252, left: 0, right: 0,
                height: H * 0.520, display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: '3%', left: '50%', transform: 'translateX(-50%)',
                    width: '50%', height: H * 0.05,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.25) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: W * 0.88, objectFit: 'contain',
                        ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Decorative mid line — sits just above the badge */}
        <div style={{
            position: 'absolute', bottom: footerH + H * 0.148, left: W * 0.06, right: W * 0.06,
            height: 1, background: `${acc}55`
        }} />

        {/* Badge — bottom-anchored */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} style={config.badgeStyle} col={col} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 5: NEON GLOW
═══════════════════════════════════════════════════════════ */
function NeonGlowLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const neonShadow = `0 0 12px ${acc}, 0 0 40px ${acc}88, 0 0 80px ${acc}44`;

    return <>
        {/* Neon top stripe */}
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: 4,
            background: acc, boxShadow: neonShadow
        }} />

        <Logo W={W} H={H} config={config} th={th} />

        {/* Brand */}
        <div style={{
            position: 'absolute', top: H * 0.095, width: '100%', textAlign: 'center',
            fontSize: H * 0.028, fontWeight: 600, color: col.brand,
            letterSpacing: '0.15em',
            textShadow: neonShadow
        }}>{config.brand}</div>

        {/* Model name with neon border */}
        <div style={{
            position: 'absolute', top: H * 0.128, left: W * 0.04, right: W * 0.04,
            textAlign: 'center',
            fontSize: H * 0.082 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
            letterSpacing: '-0.015em', lineHeight: 1.0,
            textShadow: neonShadow,
            ...textEffectStyle(config.textEffect, col.model, acc)
        }}>
            {config.modelName}
        </div>

        {/* Neon separator line */}
        <div style={{
            position: 'absolute', top: H * 0.260, left: W * 0.1, right: W * 0.1,
            height: 2, background: acc, boxShadow: neonShadow
        }} />

        {/* Features — capped so they don't overlap phone */}
        <div style={{
            position: 'absolute', top: H * 0.275, width: '100%', textAlign: 'center',
            maxHeight: H * 0.110, overflow: 'hidden',
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            gap: `${H * 0.007}px ${W * 0.022}px`, padding: `0 ${W * 0.06}px`,
            boxSizing: 'border-box'
        }}>
            {feats.map((f, i) => (
                <span key={i} style={{
                    fontSize: H * 0.020 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 500,
                    padding: `${H * 0.005}px ${W * 0.022}px`,
                    border: `1px solid ${acc}88`, borderRadius: H * 0.018,
                    background: `${acc}15`,
                    textShadow: `0 0 8px ${acc}88`
                }}>{f}</span>
            ))}
        </div>

        {/* Phone — constrained above the badge area */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.310, left: 0, right: 0,
                bottom: footerH + H * 0.130,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                {/* Neon glow behind phone */}
                <div style={{
                    position: 'absolute', width: W * 0.70, height: H * 0.50,
                    background: `radial-gradient(ellipse, ${acc}33 0%, ${acc}18 30%, transparent 65%)`,
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: W * 0.88, objectFit: 'contain',
                        zIndex: 1, ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Neon separator — just above badge */}
        <div style={{
            position: 'absolute', bottom: footerH + H * 0.155, left: W * 0.1, right: W * 0.1,
            height: 2, background: acc, boxShadow: neonShadow
        }} />

        {/* Badge — bottom-anchored above footer */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} style={config.badgeStyle} col={col} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />

        {/* Neon bottom stripe */}
        <div style={{
            position: 'absolute', bottom: footerH, left: 0, right: 0, height: 3,
            background: acc, boxShadow: neonShadow
        }} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 6: MINIMAL SPLIT (half color, centered phone)
═══════════════════════════════════════════════════════════ */
function MinimalSplitLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const splitY = H * 0.45;

    return <>
        {/* Top half – accent color */}
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: splitY,
            background: acc,
        }} />
        {/* Bottom half – theme bg (already rendered by BgLayer, so just darken a bit) */}
        <div style={{
            position: 'absolute', top: splitY, left: 0, right: 0, bottom: 0,
            background: 'rgba(0,0,0,0.08)'
        }} />

        {/* Logo pill */}
        <div style={{
            position: 'absolute', top: H * 0.030, left: W * 0.04,
            background: 'rgba(0,0,0,0.20)', borderRadius: H * 0.018,
            padding: `${H * 0.010}px ${W * 0.028}px`,
            display: 'flex', alignItems: 'center',
            border: '1px solid rgba(255,255,255,0.30)'
        }}>
            {config.logoImage
                ? <img src={config.logoImage} alt="logo" crossOrigin="anonymous"
                    style={{ maxHeight: H * 0.044, maxWidth: W * 0.18, objectFit: 'contain' }} />
                : <span style={{ fontSize: H * 0.018, fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.04em' }}>
                    {config.shopName}
                </span>}
        </div>

        {/* Brand top right */}
        <div style={{
            position: 'absolute', top: H * 0.036, right: W * 0.04,
            fontSize: H * 0.022, fontWeight: 700, color: 'rgba(255,255,255,0.85)',
            letterSpacing: '0.12em'
        }}>{config.brand}</div>

        {/* Model name in top half */}
        <div style={{
            position: 'absolute', top: H * 0.090, width: '100%', textAlign: 'center',
            fontSize: H * 0.076 * (config.modelFontSize ?? 1), fontWeight: 900, color: '#FFFFFF',
            letterSpacing: '-0.015em', lineHeight: 1.0,
            padding: `0 ${W * 0.04}px`, boxSizing: 'border-box',
            textShadow: '0 4px 20px rgba(0,0,0,0.25)',
            ...textEffectStyle(config.textEffect, col.model, acc)
        }}>
            {config.modelName}
        </div>

        {/* Phone centered over split — constrained above badge area */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.20, left: 0, right: 0,
                bottom: footerH + H * 0.170,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 2
            }}>
                <div style={{
                    position: 'absolute', bottom: '3%', left: '50%', transform: 'translateX(-50%)',
                    width: '55%', height: H * 0.06,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.35) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: W * 0.85, objectFit: 'contain',
                        ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Features in bottom half */}
        <div style={{
            position: 'absolute', bottom: footerH + H * 0.155, width: '100%',
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            gap: `${H * 0.006}px ${W * 0.020}px`, padding: `0 ${W * 0.06}px`,
            boxSizing: 'border-box', zIndex: 2
        }}>
            {feats.map((f, i) => (
                <span key={i} style={{
                    fontSize: H * 0.020 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 500,
                    padding: `${H * 0.005}px ${W * 0.022}px`,
                    background: `${acc}22`, border: `1px solid ${acc}55`,
                    borderRadius: H * 0.016,
                }}>{f}</span>
            ))}
        </div>

        {/* Badge — bottom-anchored */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} style={config.badgeStyle} col={col} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   SVG ICON TEXT
═══════════════════════════════════════════════════════════ */
function IconText({ icon, color, text }: { icon: 'phone' | 'insta' | 'pin'; color: string; text: string }) {
    const sz = 16;
    return (
        <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
            <svg width={sz} height={sz} viewBox="0 0 24 24" fill={color} style={{ flexShrink: 0 }}>
                {icon === 'phone' && <path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1-9.4 0-17-7.6-17-17 0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z" />}
                {icon === 'insta' && <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />}
                {icon === 'pin' && <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />}
            </svg>
            <span>{text}</span>
        </span>
    );
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 7: NEON CARD (glowing bordered card frame)
═══════════════════════════════════════════════════════════ */
function NeonCardLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const glow = `0 0 20px ${acc}88, 0 0 60px ${acc}44`;

    return <>
        {/* Outer glowing frame */}
        <div style={{
            position: 'absolute', top: H * 0.020, left: W * 0.030,
            right: W * 0.030, bottom: footerH + H * 0.015,
            border: `2px solid ${acc}`,
            borderRadius: H * 0.025,
            boxShadow: glow,
            pointerEvents: 'none', zIndex: 1
        }} />

        {/* Inner header bar */}
        <div style={{
            position: 'absolute', top: H * 0.020, left: W * 0.030, right: W * 0.030,
            height: H * 0.092, borderRadius: `${H * 0.025}px ${H * 0.025}px 0 0`,
            background: `${acc}22`, borderBottom: `1px solid ${acc}55`,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: `0 ${W * 0.05}px`, zIndex: 2
        }}>
            <span style={{
                fontSize: H * 0.022, fontWeight: 700, color: col.brand,
                letterSpacing: '0.12em'
            }}>{config.brand}</span>
            {config.logoImage
                ? <img src={config.logoImage} alt="logo" crossOrigin="anonymous"
                    style={{ maxHeight: H * 0.055, maxWidth: W * 0.18, objectFit: 'contain' }} />
                : <span style={{
                    fontSize: H * 0.018, fontWeight: 800, color: acc,
                    letterSpacing: '0.05em'
                }}>{config.shopName}</span>}
        </div>

        {/* Model name */}
        <div style={{
            position: 'absolute', top: H * 0.118, width: '100%', textAlign: 'center',
            fontSize: H * 0.080 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
            letterSpacing: '-0.015em', lineHeight: 1.0,
            padding: `0 ${W * 0.06}px`, boxSizing: 'border-box' as const,
            textShadow: `0 0 30px ${acc}66`,
            ...textEffectStyle(config.textEffect, col.model, acc)
        }}>
            {config.modelName}
        </div>

        {/* Feature chips row */}
        <div style={{
            position: 'absolute', top: H * 0.218, width: '100%',
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            gap: `${H * 0.007}px ${W * 0.018}px`,
            padding: `0 ${W * 0.08}px`, boxSizing: 'border-box' as const
        }}>
            {feats.map((f, i) => (
                <span key={i} style={{
                    fontSize: H * 0.018 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 600,
                    padding: `${H * 0.005}px ${W * 0.022}px`,
                    background: `${acc}18`, border: `1px solid ${acc}44`,
                    borderRadius: H * 0.040,
                }}>{f}</span>
            ))}
        </div>

        {/* Phone */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.275, left: W * 0.04, right: W * 0.04,
                bottom: footerH + H * 0.130,
                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2
            }}>
                <div style={{
                    position: 'absolute', inset: 0,
                    background: `radial-gradient(ellipse 60% 40% at 50% 70%, ${acc}25 0%, ${acc}10 40%, transparent 70%)`,
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: '100%', objectFit: 'contain',
                        zIndex: 1, ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Badge */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 8: TRI-BAND (3 colorful bands)
═══════════════════════════════════════════════════════════ */
function TribandLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const band1H = H * 0.130;

    return <>
        {/* Band 1 — top accent */}
        <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: band1H,
            background: acc,
        }}>
            {/* Brand + shop in top band */}
            <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: `0 ${W * 0.05}px`
            }}>
                <div style={{
                    fontSize: H * 0.026, fontWeight: 800, color: th.priceText,
                    letterSpacing: '0.10em',
                    lineHeight: 1
                }}>
                    <div style={{ fontSize: H * 0.016, fontWeight: 500, opacity: 0.75, marginBottom: 2 }}>BRAND</div>
                    {config.brand}
                </div>
                {config.logoImage
                    ? <img src={config.logoImage} alt="logo" crossOrigin="anonymous"
                        style={{ maxHeight: H * 0.070, maxWidth: W * 0.20, objectFit: 'contain' }} />
                    : <span style={{
                        fontSize: H * 0.018, fontWeight: 800, color: th.priceText,
                        letterSpacing: '0.04em', background: 'rgba(0,0,0,0.18)',
                        padding: `${H * 0.008}px ${W * 0.030}px`, borderRadius: H * 0.016
                    }}>{config.shopName}</span>}
            </div>
        </div>

        {/* Model name spanning top of band 2 */}
        <div style={{
            position: 'absolute', top: band1H, width: '100%', textAlign: 'center',
            fontSize: H * 0.082 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
            letterSpacing: '-0.02em', lineHeight: 0.95,
            padding: `${H * 0.012}px ${W * 0.04}px 0`, boxSizing: 'border-box' as const,
            ...textEffectStyle(config.textEffect, col.model, acc)
        }}>
            {config.modelName}
        </div>

        {/* Phone in the large center band */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: band1H + H * 0.090, left: 0, right: 0,
                bottom: footerH + H * 0.140,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: '3%', left: '50%', transform: 'translateX(-50%)',
                    width: '50%', height: H * 0.06,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.30) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: W * 0.85, objectFit: 'contain',
                        ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Band 3 — bottom feature strip (above badge) */}
        <div style={{
            position: 'absolute', bottom: footerH + H * 0.015, left: 0, right: 0,
            height: H * 0.145,
            background: `${acc}18`, borderTop: `2px solid ${acc}44`,
            display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center',
            gap: `${H * 0.006}px ${W * 0.020}px`, padding: `0 ${W * 0.05}px`,
            boxSizing: 'border-box' as const
        }}>
            {feats.map((f, i) => (
                <span key={i} style={{
                    fontSize: H * 0.019 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 600,
                    padding: `${H * 0.005}px ${W * 0.020}px`,
                    background: `${acc}22`, border: `1px solid ${acc}55`,
                    borderRadius: H * 0.014,
                }}>{f}</span>
            ))}
        </div>

        {/* Accent divider line */}
        <div style={{
            position: 'absolute', bottom: footerH + H * 0.162, left: W * 0.05, right: W * 0.05,
            height: 2, background: acc, opacity: 0.6
        }} />

        {/* Badge */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 9: DIAGONAL CUT (angled split)
═══════════════════════════════════════════════════════════ */
function DiagonalCutLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;

    return <>
        {/* Diagonal accent slice */}
        <svg style={{ position: 'absolute', top: 0, left: 0 }} width={W} height={H}>
            <polygon
                points={`0,0 ${W},0 ${W},${H * 0.42} 0,${H * 0.58}`}
                fill={acc} opacity={0.92}
            />
        </svg>

        {/* Brand + model in top area */}
        <div style={{
            position: 'absolute', top: H * 0.040, left: W * 0.05,
            zIndex: 2
        }}>
            <div style={{
                fontSize: H * 0.022, fontWeight: 600, color: th.priceText,
                letterSpacing: '0.12em', opacity: 0.85
            }}>{config.brand}</div>
            <div style={{
                fontSize: H * 0.075 * (config.modelFontSize ?? 1), fontWeight: 900, color: th.priceText,
                lineHeight: 1.0, letterSpacing: '-0.015em',
                textShadow: '0 4px 20px rgba(0,0,0,0.3)',
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>
        </div>

        {/* Logo */}
        <Logo W={W} H={H} config={config} th={th} />

        {/* Features on the diagonal boundary */}
        <div style={{
            position: 'absolute', top: H * 0.21, left: W * 0.05, zIndex: 2,
            display: 'flex', flexWrap: 'wrap', gap: `${H * 0.006}px ${W * 0.015}px`,
            maxWidth: W * 0.50
        }}>
            {feats.map((f, i) => (
                <span key={i} style={{
                    fontSize: H * 0.018 * (config.featFontSize ?? 1), color: th.priceText, fontWeight: 600,
                    padding: `${H * 0.004}px ${W * 0.018}px`,
                    background: 'rgba(255,255,255,0.18)', borderRadius: H * 0.014,
                }}>{f}</span>
            ))}
        </div>

        {/* Phone — large, positioned in bottom-right */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.18, right: W * -0.02, width: W * 0.65,
                bottom: footerH + H * 0.130, zIndex: 3,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: '2%', left: '50%', transform: 'translateX(-50%)',
                    width: '55%', height: H * 0.05,
                    background: 'radial-gradient(ellipse,rgba(0,0,0,0.30) 0%,transparent 70%)',
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', ...phoneTransformStyle(config) }} />
            </div>
        )}

        {/* Badge */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 10: SPOTLIGHT (large hero phone with bottom bar)
═══════════════════════════════════════════════════════════ */
function SpotlightLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;

    return <>
        <Logo W={W} H={H} config={config} th={th} />

        {/* Brand small top */}
        <div style={{
            position: 'absolute', top: H * 0.025, left: W * 0.04,
            fontSize: H * 0.020, fontWeight: 600, color: col.brand,
            letterSpacing: '0.12em'
        }}>{config.brand}</div>

        {/* HUGE phone fills most of poster */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.06, left: 0, right: 0,
                bottom: footerH + H * 0.230,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                    width: '60%', height: H * 0.06,
                    background: `radial-gradient(ellipse,${acc}30 0%,transparent 70%)`,
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{ maxHeight: '100%', maxWidth: W * 0.92, objectFit: 'contain', ...phoneTransformStyle(config) }} />
            </div>
        )}

        {/* Info bar — model + features + badge overlaid at bottom */}
        <div style={{
            position: 'absolute', bottom: footerH, left: 0, right: 0,
            height: H * 0.225,
            background: `linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.70) 30%, rgba(0,0,0,0.85) 100%)`,
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'flex-end', paddingBottom: H * 0.012,
            zIndex: 2
        }}>
            <div style={{
                fontSize: H * 0.060 * (config.modelFontSize ?? 1), fontWeight: 900, color: '#FFFFFF',
                lineHeight: 1.0, textAlign: 'center',
                textShadow: '0 2px 15px rgba(0,0,0,0.5)',
                marginBottom: H * 0.006,
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>
            <div style={{
                display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
                gap: `${H * 0.004}px ${W * 0.015}px`, marginBottom: H * 0.012,
                padding: `0 ${W * 0.06}px`
            }}>
                {feats.slice(0, 4).map((f, i) => (
                    <span key={i} style={{
                        fontSize: H * 0.017 * (config.featFontSize ?? 1), color: 'rgba(255,255,255,0.80)', fontWeight: 500,
                    }}>• {f}</span>
                ))}
            </div>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 11: GLASS CARD (frosted card over gradient)
═══════════════════════════════════════════════════════════ */
function GlassCardLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;
    const cardMargin = W * 0.05;

    return <>
        {/* Glass card */}
        <div style={{
            position: 'absolute', top: H * 0.025, left: cardMargin,
            right: cardMargin, bottom: footerH + H * 0.010,
            background: 'rgba(255,255,255,0.08)',
            border: '1px solid rgba(255,255,255,0.18)',
            borderRadius: H * 0.028,
            boxShadow: '0 8px 40px rgba(0,0,0,0.25)',
            overflow: 'hidden'
        }}>
            {/* Inner top accent bar */}
            <div style={{
                height: H * 0.005, background: acc
            }} />

            {/* Brand + logo row */}
            <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: `${H * 0.015}px ${W * 0.04}px`
            }}>
                <span style={{
                    fontSize: H * 0.020, fontWeight: 700, color: col.brand,
                    letterSpacing: '0.10em', textTransform: 'uppercase' as const
                }}>{config.brand}</span>
                {config.logoImage
                    ? <img src={config.logoImage} alt="logo" crossOrigin="anonymous"
                        style={{ maxHeight: H * 0.050, maxWidth: W * 0.16, objectFit: 'contain' }} />
                    : <span style={{
                        fontSize: H * 0.017, fontWeight: 800, color: acc,
                        letterSpacing: '0.05em'
                    }}>{config.shopName}</span>}
            </div>

            {/* Model name */}
            <div style={{
                textAlign: 'center', padding: `0 ${W * 0.04}px`,
                fontSize: H * 0.072 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
                lineHeight: 1.0, letterSpacing: '-0.015em',
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>

            {/* Features row */}
            <div style={{
                display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
                gap: `${H * 0.005}px ${W * 0.015}px`, padding: `${H * 0.010}px ${W * 0.05}px`
            }}>
                {feats.map((f, i) => (
                    <span key={i} style={{
                        fontSize: H * 0.017 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 500,
                        padding: `${H * 0.004}px ${W * 0.018}px`,
                        background: `${acc}15`, border: `1px solid ${acc}33`,
                        borderRadius: H * 0.014,
                    }}>{f}</span>
                ))}
            </div>
        </div>

        {/* Phone — large, centered, overlays card */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.28, left: 0, right: 0,
                bottom: footerH + H * 0.145,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: 2
            }}>
                <div style={{
                    position: 'absolute', bottom: '2%', left: '50%', transform: 'translateX(-50%)',
                    width: '55%', height: H * 0.05,
                    background: `radial-gradient(ellipse,${acc}25 0%,transparent 70%)`,
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{ maxHeight: '100%', maxWidth: W * 0.85, objectFit: 'contain', ...phoneTransformStyle(config) }} />
            </div>
        )}

        {/* Badge */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 12: MEGA HERO (phone dominates, minimal text)
═══════════════════════════════════════════════════════════ */
function MegaHeroLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = H * 0.088;
    const footerTop = H - footerH;

    return <>
        {/* Subtle accent circle behind phone */}
        <div style={{
            position: 'absolute', top: H * 0.08, left: '50%', transform: 'translateX(-50%)',
            width: W * 0.80, height: W * 0.80, borderRadius: '50%',
            background: `radial-gradient(circle, ${acc}20 0%, ${acc}08 50%, transparent 70%)`,
        }} />

        {/* Brand + Model top overlay */}
        <div style={{
            position: 'absolute', top: H * 0.020, left: 0, right: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            zIndex: 2
        }}>
            <div style={{
                fontSize: H * 0.018, fontWeight: 600, color: col.brand,
                letterSpacing: '0.15em', opacity: 0.8
            }}>{config.brand}</div>
            <div style={{
                fontSize: H * 0.058 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
                lineHeight: 1.0, letterSpacing: '-0.02em', textAlign: 'center',
                padding: `0 ${W * 0.04}px`,
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>
        </div>

        {/* Logo */}
        <Logo W={W} H={H} config={config} th={th} />

        {/* MEGA phone — dominates the canvas */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.11, left: 0, right: 0,
                bottom: footerH + H * 0.130,
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                <div style={{
                    position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                    width: '65%', height: H * 0.07,
                    background: `radial-gradient(ellipse,${acc}30 0%,transparent 70%)`,
                    borderRadius: '50%',
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{ maxHeight: '100%', maxWidth: W * 0.95, objectFit: 'contain', ...phoneTransformStyle(config) }} />
            </div>
        )}

        {/* Feature pills at bottom */}
        <div style={{
            position: 'absolute', bottom: footerH + H * 0.120, left: 0, right: 0,
            display: 'flex', flexWrap: 'wrap', justifyContent: 'center',
            gap: `${H * 0.005}px ${W * 0.012}px`, padding: `0 ${W * 0.05}px`,
            zIndex: 2
        }}>
            {feats.slice(0, 4).map((f, i) => (
                <span key={i} style={{
                    fontSize: H * 0.016 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 600,
                    padding: `${H * 0.004}px ${W * 0.018}px`,
                    background: `${acc}18`, border: `1px solid ${acc}44`,
                    borderRadius: H * 0.016,
                }}>{f}</span>
            ))}
        </div>

        {/* Badge */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-center', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}

/* ═══════════════════════════════════════════════════════════
   TEMPLATE 13: PRO TAILWIND HERO (Modern Web Aesthetic)
═══════════════════════════════════════════════════════════ */
function ProTailwindHeroLayout({ W, H, config, th, acc, feats, col }: LayoutProps) {
    const footerH = config.transparentFooter ? 0 : H * 0.088;
    const footerTop = H - footerH;

    return <>
        <Logo W={W} H={H} config={config} th={th} />

        {/* Hero Text Block - Left Aligned modern typography */}
        <div style={{
            position: 'absolute', top: H * 0.12, left: W * 0.06, width: W * 0.88, zIndex: 2
        }}>
            <div style={{
                display: 'inline-block', padding: `${H * 0.005}px ${W * 0.025}px`,
                background: `${acc}20`, border: `1px solid ${acc}40`, borderRadius: 100,
                color: acc, fontWeight: 700, fontSize: H * 0.018, letterSpacing: '0.05em',
                marginBottom: H * 0.015,
            }}>
                {config.brand}
            </div>
            
            <div style={{
                fontSize: H * 0.085 * (config.modelFontSize ?? 1), fontWeight: 900, color: col.model,
                lineHeight: 1.05, letterSpacing: '-0.02em', 
                background: `linear-gradient(135deg, ${col.model} 0%, ${th.priceText} 100%)`,
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                ...textEffectStyle(config.textEffect, col.model, acc)
            }}>
                {config.modelName}
            </div>

            <div style={{
                marginTop: H * 0.02, display: 'flex', flexDirection: 'column', gap: H * 0.012
            }}>
                {feats.map((f, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: W * 0.02 }}>
                        <div style={{ width: H * 0.024, height: H * 0.024, borderRadius: '50%', background: `linear-gradient(135deg, ${acc}, ${th.swooshColor})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <svg width={H * 0.014} height={H * 0.014} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                        </div>
                        <span style={{ fontSize: H * 0.020 * (config.featFontSize ?? 1), color: col.feat, fontWeight: 500, opacity: 0.9 }}>{f}</span>
                    </div>
                ))}
            </div>
        </div>

        {/* Right Offset Phone presentation */}
        {config.phoneImage && (
            <div style={{
                position: 'absolute', top: H * 0.28, right: -W * 0.15, width: W * 0.90,
                bottom: footerH + H * 0.120,
                display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 1
            }}>
                <div style={{
                    position: 'absolute', bottom: '8%', left: '40%', transform: 'translateX(-50%)',
                    width: '60%', height: H * 0.08,
                    background: `radial-gradient(ellipse, rgba(0,0,0,0.5) 0%, transparent 60%)`,
                    borderRadius: '50%', filter: 'blur(10px)', zIndex: 0
                }} />
                <img src={config.phoneImage} alt="" crossOrigin="anonymous"
                    style={{
                        maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', zIndex: 1,
                        filter: 'drop-shadow(-20px 30px 40px rgba(0,0,0,0.3))',
                        ...phoneTransformStyle(config)
                    }} />
            </div>
        )}

        {/* Badge Area */}
        <div style={badgePositionStyle(config.badgePosition ?? 'bottom-left', W, H, footerH)}>
            <PriceBadge W={W} H={H} config={config} th={th} acc={acc} col={col} style={config.badgeStyle} />
        </div>

        <Footer W={W} H={H} config={config} th={th} top={footerTop} col={col} />
    </>;
}
