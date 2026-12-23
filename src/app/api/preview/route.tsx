import { ImageResponse } from 'next/og';
import { sketchSpecies } from '@/engine/sketch';
import { MOODS } from '@/scene/moods';
import { decodeSpecies, SHARE_KEY } from '@/studio/shareLink';

const WIDTH = 1200;
const HEIGHT = 630;
const PLATE = { width: 620, height: 590 } as const;

export function GET(request: Request): Response {
  const encoded = new URL(request.url).searchParams.get(SHARE_KEY);
  const species = encoded ? decodeSpecies(encoded) : null;
  if (!species) return new Response('Unknown specimen', { status: 400 });

  const sketch = sketchSpecies(species, PLATE.width, PLATE.height);
  const { palette } = species;
  const mood = MOODS[species.mood];
  const drawing = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${PLATE.width}" height="${PLATE.height}" viewBox="0 0 ${PLATE.width} ${PLATE.height}">`,
    ...sketch.wood.map((stroke) => `<path d="${stroke.path}" stroke="${palette.barkLight}" stroke-width="${stroke.width}" stroke-linecap="round" fill="none"/>`),
    `<path d="${sketch.leaves}" fill="${palette.leafBright}" fill-opacity="0.78"/>`,
    `<path d="${sketch.organs}" fill="${palette.organ}" fill-opacity="0.92"/>`,
    '</svg>',
  ].join('');

  return new ImageResponse(
    (
      <div style={{ width: WIDTH, height: HEIGHT, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 64px', backgroundColor: '#07080a', backgroundImage: `radial-gradient(circle at 72% 46%, ${mood.halo} 0%, #07080a 62%)`, color: '#f1ece2' }}>
        <div style={{ display: 'flex', flexDirection: 'column', width: 440 }}>
          <div style={{ fontSize: 20, letterSpacing: 6, color: '#c8a064' }}>SYLVA · BOTANICAL GRAMMAR ATELIER</div>
          <div style={{ fontSize: 76, lineHeight: 1.05, marginTop: 28 }}>{species.name}</div>
          <div style={{ fontSize: 30, marginTop: 14, color: '#9aa39a' }}>{species.latin}</div>
          <div style={{ fontSize: 20, marginTop: 36, color: '#6f766f' }}>{`${species.grammar.rules.length} rules · ${species.grammar.iterations} generations · seed ${species.seed.toString(16).toUpperCase()}`}</div>
        </div>
        <img alt="" width={PLATE.width} height={PLATE.height} src={`data:image/svg+xml;utf8,${encodeURIComponent(drawing)}`} />
      </div>
    ),
    { width: WIDTH, height: HEIGHT, headers: { 'Cache-Control': 'public, max-age=86400, immutable' } },
  );
}
