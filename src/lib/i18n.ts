import ar from '../i18n/ar.json';
import en from '../i18n/en.json';
import site from '../content/site.json';

export type Lang = 'ar' | 'en';
export type Dict = typeof ar;
export type Service = Dict['services']['items'][number];

export const dicts: Record<Lang, Dict> = { ar, en: en as Dict };
export const getDict = (lang: Lang): Dict => dicts[lang];

/** يحوّل مساراً عاماً مثل "/services/" إلى مسار اللغة */
export const href = (lang: Lang, path = '/') => (lang === 'en' ? `/en${path}` : path);

/** رابط واتساب برسالة جاهزة (مرمّزة لـ URL) */
export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export { site };
