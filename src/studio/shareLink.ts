import { speciesSchema, type Species } from '@/types/botany';

export const SHARE_KEY = 's';

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(encoded: string): string {
  const binary = atob(encoded.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(binary, (character) => character.charCodeAt(0)));
}

export function decodeSpecies(encoded: string): Species | null {
  try {
    const parsed = speciesSchema.safeParse(JSON.parse(fromBase64Url(encoded)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function buildShareUrl(species: Species): string {
  const url = new URL(window.location.href);
  url.hash = '';
  url.searchParams.set(SHARE_KEY, toBase64Url(JSON.stringify(species)));
  return url.toString();
}

export function readSharedSpecies(location: Pick<Location, 'search' | 'hash'>): Species | null {
  const encoded = new URLSearchParams(location.search).get(SHARE_KEY) ?? new URLSearchParams(location.hash.replace(/^#/, '')).get(SHARE_KEY);
  return encoded ? decodeSpecies(encoded) : null;
}
