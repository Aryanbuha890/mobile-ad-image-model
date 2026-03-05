import type { ThemeKey } from './types';

export interface Theme {
    name: string;
    emoji: string;
    // Background
    bgGradient: string;
    swooshColor: string;
    swooshOpacity: number;
    // Text
    brandColor: string;
    modelColor: string;
    featColor: string;
    // Badge
    storageBg: string;
    storageText: string;
    storageBorder: string;
    priceBg: string;
    priceText: string;
    badgeBorder: string;
    // Footer
    footerBg: string;
    footerText: string;
    footerBorder: string;
    iconColor: string;
    // Logo pill
    logoPillBg: string;
}

export const THEMES: Record<ThemeKey, Theme> = {
    minimal_white: {
        name: 'Minimal White',
        emoji: '🔵',
        bgGradient: 'linear-gradient(165deg, #EEF3FF 0%, #C8D8F5 55%, #B8CDF0 100%)',
        swooshColor: '#FFFFFF',
        swooshOpacity: 0.55,
        brandColor: '#3B5280',
        modelColor: '#0D1A45',
        featColor: '#2A3F6E',
        storageBg: '#E5EBF8',
        storageText: '#0D1A45',
        storageBorder: '#2563EB',
        priceBg: '#2563EB',
        priceText: '#FFFFFF',
        badgeBorder: '#2563EB',
        footerBg: '#FFFFFF',
        footerText: '#1A2E55',
        footerBorder: '#D1DCF0',
        iconColor: '#2563EB',
        logoPillBg: 'rgba(255,255,255,0.95)',
    },
    dark_premium: {
        name: 'Dark Premium',
        emoji: '⚫',
        bgGradient: 'linear-gradient(165deg, #080F26 0%, #111E40 50%, #162548 100%)',
        swooshColor: '#2A5AAA',
        swooshOpacity: 0.35,
        brandColor: '#7CA0D0',
        modelColor: '#E8EFFF',
        featColor: '#A0BDE8',
        storageBg: '#1E3058',
        storageText: '#E8EFFF',
        storageBorder: '#4A90E8',
        priceBg: '#4A90E8',
        priceText: '#08122A',
        badgeBorder: '#4A90E8',
        footerBg: '#060E22',
        footerText: '#9AB8E0',
        footerBorder: '#1E3058',
        iconColor: '#4A90E8',
        logoPillBg: 'rgba(255,255,255,0.12)',
    },
    festival: {
        name: 'Festival',
        emoji: '🎉',
        bgGradient: 'linear-gradient(165deg, #FFFFFF 0%, #FFF3D4 45%, #FFE0A0 100%)',
        swooshColor: '#FFAA00',
        swooshOpacity: 0.30,
        brandColor: '#7A2E00',
        modelColor: '#1A2038',
        featColor: '#1A2038',
        storageBg: '#FFF0CC',
        storageText: '#7A2E00',
        storageBorder: '#D97706',
        priceBg: '#D97706',
        priceText: '#FFFFFF',
        badgeBorder: '#D97706',
        footerBg: '#7A2E00',
        footerText: '#FFE8CC',
        footerBorder: '#A03A00',
        iconColor: '#FFD580',
        logoPillBg: 'rgba(255,255,255,0.95)',
    },
    bold_sport: {
        name: 'Bold Sport',
        emoji: '🔴',
        bgGradient: 'linear-gradient(165deg, #1A0308 0%, #280510 50%, #0F0206 100%)',
        swooshColor: '#CC1020',
        swooshOpacity: 0.40,
        brandColor: '#FF6070',
        modelColor: '#FFFFFF',
        featColor: '#FFBBBB',
        storageBg: '#260510',
        storageText: '#FFFFFF',
        storageBorder: '#E01020',
        priceBg: '#E01020',
        priceText: '#FFFFFF',
        badgeBorder: '#E01020',
        footerBg: '#0A0105',
        footerText: '#FF9090',
        footerBorder: '#260510',
        iconColor: '#E01020',
        logoPillBg: 'rgba(255,255,255,0.10)',
    },
    purple_elite: {
        name: 'Purple Elite',
        emoji: '💜',
        bgGradient: 'linear-gradient(165deg, #100820 0%, #1A0E38 50%, #120A2C 100%)',
        swooshColor: '#7B2FBE',
        swooshOpacity: 0.40,
        brandColor: '#B890E8',
        modelColor: '#F0E8FF',
        featColor: '#C8A8F0',
        storageBg: '#1E1040',
        storageText: '#F0E8FF',
        storageBorder: '#9B4FDE',
        priceBg: '#9B4FDE',
        priceText: '#FFFFFF',
        badgeBorder: '#9B4FDE',
        footerBg: '#08040F',
        footerText: '#C0A0E8',
        footerBorder: '#1E1040',
        iconColor: '#9B4FDE',
        logoPillBg: 'rgba(255,255,255,0.10)',
    },
    emerald_fresh: {
        name: 'Emerald',
        emoji: '💚',
        bgGradient: 'linear-gradient(165deg, #082018 0%, #0F3028 50%, #0A2820 100%)',
        swooshColor: '#0FA86A',
        swooshOpacity: 0.35,
        brandColor: '#68D0A0',
        modelColor: '#E8FFF5',
        featColor: '#A8E8C8',
        storageBg: '#0F3028',
        storageText: '#E8FFF5',
        storageBorder: '#10C870',
        priceBg: '#10C870',
        priceText: '#082018',
        badgeBorder: '#10C870',
        footerBg: '#041008',
        footerText: '#88D8B0',
        footerBorder: '#0F3028',
        iconColor: '#10C870',
        logoPillBg: 'rgba(255,255,255,0.10)',
    },
};
