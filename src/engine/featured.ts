import { DESERT_AGAVE, type SpeciesPreset } from '@/types/presets';
import { synthesizeSpecies } from './grammarSynth';

const grown = (id: string, name: string): SpeciesPreset => ({ id, species: { ...synthesizeSpecies(name.toLowerCase()), name } });

export const CHRISTMAS_TREE = grown('christmas-tree', 'Christmas Tree');

export const FEATURED: readonly SpeciesPreset[] = [grown('mountain-cherry', 'Mountain Cherry'), grown('weeping-willow', 'Weeping Willow'), grown('alpine-pine', 'Alpine Pine'), DESERT_AGAVE, CHRISTMAS_TREE];
