/**
 * Génération de flashcards avec IA
 * Placeholder : génère des cartes d'exemple basées sur le sujet
 * À connecter à une API (OpenAI, Anthropic, etc.) pour une vraie génération
 */

import type { Flashcard } from '../data/flashcardDecks';
import { generateId } from './flashcardStorage';

/** Exemples par domaine pour démo sans API - [question, réponse, exemple concret] */
const DEMO_CARDS: Record<string, [string, string, string?][]> = {
  médecine: [
    ['Quelle est la fonction du cœur ?', 'Pomper le sang dans tout le corps via les artères et les veines', 'Infarctus = obstruction coronaire → douleur thoracique'],
    ['Qu\'est-ce que l\'anatomie ?', 'Science qui étudie la structure du corps humain', 'Ex: localiser le foie pour un examen clinique'],
    ['Quel organe filtre le sang ?', 'Les reins', 'Insuffisance rénale → créatinine élevée, dialyse'],
    ['Où se trouve le foie ?', 'Dans la partie supérieure droite de l\'abdomen', 'Hépatomégalie palpable à l\'examen'],
    ['Qu\'est-ce que la physiologie ?', 'Science qui étudie le fonctionnement des organes', 'Ex: comprendre la conduction cardiaque'],
  ],
  anatomie: [
    ['Combien d\'os dans le corps humain ?', 'Environ 206 chez l\'adulte', 'Fracture = rupture de continuité osseuse'],
    ['Quel est le plus grand os ?', 'Le fémur', 'Fracture du col fémoral fréquente chez la personne âgée'],
    ['Qu\'est-ce que le sternum ?', 'Os plat au centre de la poitrine', 'Réanimation : compression sternale pour massage cardiaque'],
    ['Où se trouve le radius ?', 'Dans l\'avant-bras, côté pouce', 'Fracture de Pouteau-Colles = radius distal'],
    ['Quel muscle plie le bras ?', 'Le biceps brachial', 'Test : flexion contre résistance'],
  ],
  biochimie: [
    ['Qu\'est-ce qu\'un acide aminé ?', 'Unité de base des protéines', 'Phénylcétonurie = défaut métabolisme Phe'],
    ['Combien d\'acides aminés essentiels ?', '9 (Leu, Ile, Val, Lys, Met, Phe, Thr, Trp, His)', 'Malnutrition protéique = carence'],
    ['Quel est le rôle de l\'ATP ?', 'Molécule de stockage et transfert d\'énergie', 'Contraction musculaire consomme ATP'],
    ['Qu\'est-ce qu\'une enzyme ?', 'Protéine qui catalyse une réaction biochimique', 'Amylase salivaire digère l\'amidon'],
    ['Où a lieu la glycolyse ?', 'Dans le cytoplasme de la cellule', '1 glucose → 2 pyruvates + 2 ATP'],
  ],
  chimie: [
    ['Quel est le symbole de l\'or ?', 'Au'],
    ['Qu\'est-ce qu\'un acide ?', 'Composé qui libère des H+ en solution'],
    ['Qu\'est-ce qu\'une base ?', 'Composé qui libère des OH- ou accepte des H+'],
    ['Quel est le pH neutre ?', '7'],
    ['Qu\'est-ce qu\'une molécule ?', 'Ensemble d\'atomes liés par des liaisons covalentes'],
  ],
  default: [
    ['Qu\'est-ce que [sujet] ?', 'Définition à compléter', 'Exemple concret à ajouter'],
    ['Quel est le rôle de [sujet] ?', 'Rôle à préciser', 'Application clinique possible'],
    ['Où trouve-t-on [sujet] ?', 'Localisation à préciser'],
    ['Comment fonctionne [sujet] ?', 'Mécanisme à détailler'],
    ['Quels sont les types de [sujet] ?', 'Classification à compléter'],
  ],
};

function findMatchingDomain(topic: string): string {
  const lower = topic.toLowerCase();
  if (lower.includes('médecine') || lower.includes('medecine')) return 'médecine';
  if (lower.includes('anatomie')) return 'anatomie';
  if (lower.includes('biochimie')) return 'biochimie';
  if (lower.includes('chimie')) return 'chimie';
  return 'default';
}

/**
 * Génère des flashcards à partir d'un sujet
 * En production : appeler une API OpenAI/Anthropic
 */
export async function generateFlashcardsWithAI(topic: string): Promise<Flashcard[]> {
  // Simule un délai réseau
  await new Promise((r) => setTimeout(r, 1500 + Math.random() * 1000));

  const domain = findMatchingDomain(topic);
  const templates = DEMO_CARDS[domain] ?? DEMO_CARDS.default;
  const count = Math.min(5, templates.length);

  return templates.slice(0, count).map(([front, back, example]) => ({
    id: generateId(),
    front: domain === 'default' ? front.replace('[sujet]', topic) : front,
    back: domain === 'default' ? back.replace('[sujet]', topic) : back,
    example: example ? (domain === 'default' ? example.replace('[sujet]', topic) : example) : undefined,
  }));
}
