/**
 * Pistes sonores d'ambiance - Environnement paisible pour réviser et se concentrer
 * Sons libres de droits / URLs publiques
 */
export interface AmbientSound {
  id: string;
  label: string;
  labelKey: string;
  icon: string;
  desc: string;
  descKey: string;
  /** URI du fichier audio (remote ou local require) */
  uri: string | number;
}

/** Aucun son = id vide */
export const NO_SOUND_ID = '';

/**
 * 5 pistes - URLs publiques (SoundHelix)
 * Si les sons ne se jouent pas : vérifier le volume, le mode silencieux iOS, ou ajouter des MP3 locaux dans assets/sounds/
 */
export const AMBIENT_SOUNDS: AmbientSound[] = [
  {
    id: 'rain',
    label: 'Pluie',
    labelKey: 'sounds.rain',
    icon: '🌧️',
    desc: 'Pluie douce',
    descKey: 'sounds.rainDesc',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Segment-1.mp3',
  },
  {
    id: 'forest',
    label: 'Forêt',
    labelKey: 'sounds.forest',
    icon: '🌲',
    desc: 'Ambiance nature',
    descKey: 'sounds.forestDesc',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Segment-2.mp3',
  },
  {
    id: 'ocean',
    label: 'Océan',
    labelKey: 'sounds.ocean',
    icon: '🌊',
    desc: 'Vagues',
    descKey: 'sounds.oceanDesc',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Segment-3.mp3',
  },
  {
    id: 'cafe',
    label: 'Café',
    labelKey: 'sounds.cafe',
    icon: '☕',
    desc: 'Ambiance douce',
    descKey: 'sounds.cafeDesc',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Segment-4.mp3',
  },
  {
    id: 'white',
    label: 'Bruit blanc',
    labelKey: 'sounds.white',
    icon: '⚪',
    desc: 'Concentration',
    descKey: 'sounds.whiteDesc',
    uri: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Segment-5.mp3',
  },
];
