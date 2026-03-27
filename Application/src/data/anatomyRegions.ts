/**
 * Régions anatomiques - Guide progressif gamifié
 * Chaque région se débloque avec de l'XP, chaque structure découverte donne de l'XP
 */
export interface AnatomyStructure {
  id: string;
  label: string;
  labelEn?: string;
  description: string;
  xpReward: number;
  /** Position 3D relative (x, y, z) pour placement dans la scène */
  position?: [number, number, number];
  /** Taille approximative pour hitbox */
  scale?: number;
}

export interface AnatomyRegion {
  id: string;
  label: string;
  icon: string;
  description: string;
  /** XP total requis pour débloquer cette région */
  xpRequired: number;
  /** Ordre d'affichage (1 = première région) */
  order: number;
  structures: AnatomyStructure[];
}

export const ANATOMY_REGIONS: AnatomyRegion[] = [
  {
    id: 'tete',
    label: 'Tête',
    icon: '🧠',
    description: 'Crâne, cerveau, face, organes des sens',
    xpRequired: 0,
    order: 1,
    structures: [
      { id: 'crane', label: 'Crâne', description: 'Boîte crânienne protégeant le cerveau. 22 os.', xpReward: 15, position: [0, 1.8, 0], scale: 0.4 },
      { id: 'cerveau', label: 'Cerveau', description: 'Organe central du système nerveux. Enveloppé par les méninges.', xpReward: 25, position: [0, 1.8, 0.1], scale: 0.35 },
      { id: 'oeil', label: 'Œil', description: 'Organe de la vision. Rétine, cristallin, cornée.', xpReward: 12, position: [-0.2, 1.75, 0.4], scale: 0.08 },
      { id: 'oreille', label: 'Oreille', description: 'Audition et équilibre. Oreille externe, moyenne, interne.', xpReward: 12, position: [0.35, 1.7, 0], scale: 0.06 },
    ],
  },
  {
    id: 'cou',
    label: 'Cou',
    icon: '🫀',
    description: 'Colonne cervicale, trachée, œsophage, thyroïde',
    xpRequired: 50,
    order: 2,
    structures: [
      { id: 'vertebres_cervicales', label: 'Vertèbres cervicales', description: '7 vertèbres (C1-C7). Support et mobilité du cou.', xpReward: 18, position: [0, 1.5, 0], scale: 0.15 },
      { id: 'trachee', label: 'Trachée', description: 'Conduit aérien reliant le larynx aux bronches.', xpReward: 15, position: [0, 1.45, 0.05], scale: 0.06 },
      { id: 'thyroide', label: 'Thyroïde', description: 'Glande endocrine. Régulation du métabolisme (T3, T4).', xpReward: 20, position: [0, 1.5, 0.08], scale: 0.05 },
    ],
  },
  {
    id: 'thorax',
    label: 'Thorax',
    icon: '🫁',
    description: 'Cœur, poumons, cage thoracique',
    xpRequired: 120,
    order: 3,
    structures: [
      { id: 'coeur', label: 'Cœur', description: 'Pompe musculaire. 4 cavités : 2 oreillettes, 2 ventricules.', xpReward: 30, position: [-0.15, 1.1, 0.2], scale: 0.12 },
      { id: 'poumon_droit', label: 'Poumon droit', description: '3 lobes. Échanges gazeux O2/CO2.', xpReward: 20, position: [0.25, 1.1, 0.1], scale: 0.15 },
      { id: 'poumon_gauche', label: 'Poumon gauche', description: '2 lobes (espace pour le cœur).', xpReward: 18, position: [-0.2, 1.1, 0.1], scale: 0.12 },
      { id: 'cage_thoracique', label: 'Cage thoracique', description: 'Sternum, côtes (12 paires), vertèbres thoraciques.', xpReward: 15, position: [0, 1.15, 0], scale: 0.25 },
    ],
  },
  {
    id: 'abdomen',
    label: 'Abdomen',
    icon: '🫃',
    description: 'Foie, estomac, intestins, rate, pancréas',
    xpRequired: 200,
    order: 4,
    structures: [
      { id: 'foie', label: 'Foie', description: 'Plus gros organe glandulaire. Métabolisme, détoxification, bile.', xpReward: 25, position: [0.2, 0.7, 0.15], scale: 0.14 },
      { id: 'estomac', label: 'Estomac', description: 'Digestion mécanique et chimique. Sécrétion d\'acide chlorhydrique.', xpReward: 18, position: [-0.1, 0.75, 0.12], scale: 0.1 },
      { id: 'intestin_grele', label: 'Intestin grêle', description: 'Absorption des nutriments. Duodénum, jéjunum, iléon.', xpReward: 22, position: [0, 0.6, 0.1], scale: 0.12 },
      { id: 'côlon', label: 'Côlon', description: 'Gros intestin. Absorption d\'eau, formation des selles.', xpReward: 18, position: [0.1, 0.5, 0.08], scale: 0.1 },
      { id: 'rate', label: 'Rate', description: 'Filtre sanguin, stockage des globules rouges, immunité.', xpReward: 15, position: [-0.25, 0.75, 0.1], scale: 0.06 },
      { id: 'pancreas', label: 'Pancréas', description: 'Exocrine (enzymes digestives) et endocrine (insuline).', xpReward: 20, position: [-0.05, 0.7, 0.12], scale: 0.06 },
    ],
  },
  {
    id: 'pelvis',
    label: 'Bassin',
    icon: '🦴',
    description: 'Os pelviens, vessie, organes reproducteurs',
    xpRequired: 300,
    order: 5,
    structures: [
      { id: 'bassin_os', label: 'Os du bassin', description: 'Ilion, ischion, pubis. Protection des organes pelviens.', xpReward: 18, position: [0, 0.35, 0], scale: 0.2 },
      { id: 'vessie', label: 'Vessie', description: 'Réservoir d\'urine. Miction contrôlée par le sphincter.', xpReward: 15, position: [0, 0.4, 0.1], scale: 0.08 },
      { id: 'reins', label: 'Reins', description: 'Filtration sanguine, production d\'urine. Rétro-péritonéaux.', xpReward: 22, position: [0.2, 0.6, 0.05], scale: 0.06 },
    ],
  },
  {
    id: 'membres',
    label: 'Membres',
    icon: '💪',
    description: 'Bras, jambes, muscles, articulations',
    xpRequired: 400,
    order: 6,
    structures: [
      { id: 'humerus', label: 'Humérus', description: 'Os du bras. Articulation épaule et coude.', xpReward: 12, position: [0.4, 1.2, 0], scale: 0.08 },
      { id: 'radius_cubitus', label: 'Radius & cubitus', description: 'Os de l\'avant-bras. Pronation et supination.', xpReward: 15, position: [0.45, 1, 0], scale: 0.06 },
      { id: 'femur', label: 'Fémur', description: 'Plus long os du corps. Cuisse.', xpReward: 18, position: [0.15, 0.2, 0], scale: 0.1 },
      { id: 'tibia_fibula', label: 'Tibia & fibula', description: 'Os de la jambe. Tibia = porteur de poids.', xpReward: 15, position: [0.15, -0.1, 0], scale: 0.06 },
    ],
  },
];

export function getRegionById(id: string): AnatomyRegion | undefined {
  return ANATOMY_REGIONS.find((r) => r.id === id);
}

export function getTotalXpForRegion(region: AnatomyRegion): number {
  return region.structures.reduce((sum, s) => sum + s.xpReward, 0);
}
