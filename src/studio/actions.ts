import { renderLeafStencil } from '@/capture/leafStencil';
import { composePlate, PLATE_PORTRAIT } from '@/capture/plateComposer';
import { renderPortrait } from '@/capture/portraitStudio';
import { canvasToBlob } from '@/capture/snapshot';
import { captureStill } from '@/capture/stillCapture';
import { createThumbnail } from '@/capture/thumbnails';
import { recordTurntable } from '@/capture/turntable';
import { requestBuild } from '@/engine/buildClient';
import { toGeometry } from '@/engine/geometry';
import type { ExportLevel, ExportTrim } from '@/engine/exportScene';
import { downloadBlob, exportSpecimenGlb, specimenFileName } from '@/engine/glbExporter';
import { INSPECTOR_BREAKPOINT, INSPECTOR_SHIFT } from '@/scene/CameraRig';
import { bakeOrnaments } from '@/scene/ornamentExport';
import { studio } from '@/scene/studioBridge';
import { useBotanyStore } from '@/store/useBotanyStore';
import { useHerbariumStore } from '@/store/useHerbariumStore';
import { isFestive, type Species } from '@/types/botany';
import { buildShareUrl } from './shareLink';

const TURNTABLE_SECONDS = 8;
const LOD_DETAILS = [1, 0.5, 0.25] as const;
const USDZ_DETAIL = 0.5;

export interface StudioAction {
  id: string;
  label: string;
  hint: string;
  run: () => Promise<void>;
}

export async function runActivity(label: string, done: string, task: () => Promise<void>): Promise<void> {
  const { setActivity, announce, activity } = useBotanyStore.getState();
  if (activity) return;
  setActivity({ label, progress: null });
  try {
    await task();
    announce(done);
  } catch (error) {
    console.error(error);
    announce(`${label} failed`);
  } finally {
    setActivity(null);
  }
}

export function requireSpecimen() {
  const specimen = studio.specimen;
  if (!specimen) throw new Error('No specimen is ready yet');
  return specimen;
}

async function buildLevels(species: Species, details: readonly number[]): Promise<ExportLevel[]> {
  const built = await Promise.all(details.map((detail) => requestBuild({ grammar: species.grammar, form: species.form, seed: species.seed, detail, solid: true, cuts: useBotanyStore.getState().cuts })));
  return built.map((data) => ({ bark: toGeometry(data.bark), foliage: toGeometry(data.foliage), stats: data.stats }));
}

function dress(species: Species, level: ExportLevel): ExportTrim | null {
  return isFestive(species.form) ? bakeOrnaments({ ...level, trunkRadius: species.form.trunkRadius, form: species.form }) : null;
}

function disposeLevels(levels: readonly ExportLevel[]): void {
  levels.forEach((level) => {
    level.bark.dispose();
    level.foliage.dispose();
  });
}

async function exportGlbLevels(details: readonly number[], suffix: string): Promise<void> {
  const { species } = useBotanyStore.getState();
  const levels = await buildLevels(species, details);
  try {
    const buffer = await exportSpecimenGlb({ species, levels, leafStencil: renderLeafStencil(species, false), trim: dress(species, levels[0]) });
    downloadBlob(new Blob([buffer], { type: 'model/gltf-binary' }), specimenFileName(species, suffix));
  } finally {
    disposeLevels(levels);
  }
}

export function exportGlb(): Promise<void> {
  return runActivity('Exporting glTF', 'Binary glTF exported', () => exportGlbLevels([1], 'glb'));
}

export function exportGlbWithLods(): Promise<void> {
  return runActivity('Building detail levels', 'glTF with detail levels exported', () => exportGlbLevels(LOD_DETAILS, 'lods.glb'));
}

export function exportUsdz(): Promise<void> {
  return runActivity('Exporting USDZ', 'USDZ exported', async () => {
    const { species } = useBotanyStore.getState();
    const [{ exportSpecimenUsdz }, levels] = await Promise.all([import('@/engine/usdzExporter'), buildLevels(species, [USDZ_DETAIL])]);
    try {
      const buffer = await exportSpecimenUsdz({ species, levels, leafStencil: renderLeafStencil(species, true), trim: dress(species, levels[0]) });
      downloadBlob(new Blob([buffer], { type: 'model/vnd.usdz+zip' }), specimenFileName(species, 'usdz'));
    } finally {
      disposeLevels(levels);
    }
  });
}

export async function copyShareLink(): Promise<void> {
  const { species, announce } = useBotanyStore.getState();
  const url = buildShareUrl(species);
  window.history.replaceState(null, '', url);
  try {
    await navigator.clipboard.writeText(url);
    announce('Share link copied');
  } catch {
    announce('Link placed in the address bar');
  }
}

export function exportStill(): Promise<void> {
  return runActivity('Rendering still', 'Transparent PNG saved', async () => {
    const { species } = useBotanyStore.getState();
    downloadBlob(await captureStill(), specimenFileName(species, 'png'));
  });
}

export function exportScene(): Promise<void> {
  return runActivity('Capturing scene', 'Scene still saved', async () => {
    const canvas = studio.gl?.domElement;
    if (!canvas) throw new Error('The stage is not ready');
    await new Promise(requestAnimationFrame);
    const trim = canvas.clientWidth >= INSPECTOR_BREAKPOINT ? Math.round((INSPECTOR_SHIFT * 2 * canvas.width) / canvas.clientWidth) : 0;
    const frame = document.createElement('canvas');
    frame.width = canvas.width - trim;
    frame.height = canvas.height;
    frame.getContext('2d')?.drawImage(canvas, 0, 0);
    const blob = await canvasToBlob(frame, 'image/png');
    downloadBlob(blob, specimenFileName(useBotanyStore.getState().species, 'scene.png'));
  });
}

export function exportPlate(): Promise<void> {
  return runActivity('Composing plate', 'Botanical plate saved', async () => {
    const { bark, foliage, stats } = requireSpecimen();
    const { species } = useBotanyStore.getState();
    if (!studio.gl) throw new Error('The stage is not ready');
    const portrait = renderPortrait(studio.gl, { bark, foliage, stats, species, mood: 'studio', ...PLATE_PORTRAIT });
    const plate = await composePlate(portrait, species, stats);
    downloadBlob(await canvasToBlob(plate, 'image/png'), specimenFileName(species, 'plate.png'));
  });
}

export function exportTurntable(): Promise<void> {
  return runActivity('Recording turntable', 'Turntable video saved', async () => {
    const store = useBotanyStore.getState();
    const wasRotating = store.autoRotate;
    if (wasRotating) store.toggleAutoRotate();
    try {
      const clip = await recordTurntable(TURNTABLE_SECONDS, (progress) => store.setActivity({ label: 'Recording turntable', progress }));
      downloadBlob(clip.blob, specimenFileName(store.species, clip.extension));
    } finally {
      studio.turntable = null;
      if (wasRotating) useBotanyStore.getState().toggleAutoRotate();
    }
  });
}

export async function saveToHerbarium(): Promise<void> {
  const { species, announce } = useBotanyStore.getState();
  useHerbariumStore.getState().save(species, await createThumbnail(species));
  announce('Saved to your herbarium');
}

export const EXPORT_ACTIONS: readonly StudioAction[] = [
  { id: 'glb', label: 'Binary glTF', hint: 'Mesh, vertex colours and wind weights', run: exportGlb },
  { id: 'glb-lods', label: 'glTF with detail levels', hint: 'LOD0 to LOD2 named for engine import', run: exportGlbWithLods },
  { id: 'usdz', label: 'USDZ', hint: 'Lighter mesh for Apple and USD tools', run: exportUsdz },
  { id: 'still', label: 'Transparent PNG', hint: 'High resolution still of the current view', run: exportStill },
  { id: 'scene', label: 'Scene still', hint: 'The stage as shown, with shafts, bloom and grading', run: exportScene },
  { id: 'turntable', label: 'Turntable video', hint: 'Eight second full rotation', run: exportTurntable },
  { id: 'plate', label: 'Botanical plate', hint: 'Poster with portrait, grammar and palette', run: exportPlate },
];
