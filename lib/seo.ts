import { env } from '@/lib/env';

function resolveSiteUrl(): string {
  const configuredUrl = env.NEXT_PUBLIC_SITE_URL;
  if (configuredUrl) return new URL(configuredUrl).origin;

  const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
  if (vercelHost) {
    const url = vercelHost.startsWith('http') ? vercelHost : `https://${vercelHost}`;
    return new URL(url).origin;
  }

  return 'https://faremant.vercel.app';
}

export const SITE_URL = resolveSiteUrl();

export function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_URL}/`).toString();
}

export function makeMetaDescription(value: string | null | undefined, fallback: string): string {
  const text = value?.replace(/\s+/g, ' ').trim() || fallback;
  if (text.length <= 160) return text;
  return `${text.slice(0, 157).trimEnd()}…`;
}

export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
