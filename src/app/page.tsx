import type { Metadata } from 'next';
import { Atelier } from '@/components/Atelier';
import { decodeSpecies, SHARE_KEY } from '@/studio/shareLink';

type Query = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: Query }): Promise<Metadata> {
  const encoded = (await searchParams)[SHARE_KEY];
  const species = typeof encoded === 'string' ? decodeSpecies(encoded) : null;
  if (!species) return {};
  const title = `${species.name} — Sylva`;
  const description = `${species.latin}, grown from an L-system grammar in Sylva.`;
  const image = { url: `/api/preview?${SHARE_KEY}=${encoded}`, width: 1200, height: 630, alt: species.name };
  return { title, description, openGraph: { title, description, images: [image] }, twitter: { card: 'summary_large_image', title, description, images: [image.url] } };
}

export default function HomePage() {
  return <Atelier />;
}
