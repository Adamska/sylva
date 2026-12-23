import { SPECIES_PRESETS, type SpeciesPreset } from '@/types/presets';
import { synthesizeSpecies } from './grammarSynth';

export const CHRISTMAS_TREE: SpeciesPreset = { id: 'christmas-tree', species: synthesizeSpecies('christmas tree') };

export const FEATURED: readonly SpeciesPreset[] = [...SPECIES_PRESETS, CHRISTMAS_TREE];
