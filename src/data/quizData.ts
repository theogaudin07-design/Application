/**
 * Données pour les Quiz rapides (QCM)
 * Par thème : anatomie, biochimie, chimie, physiologie
 * Avec niveau minimum requis (college, lycee, medecine)
 */
import type { ContentLevel } from './contentLevels';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
  theme: string;
  level: ContentLevel;
}

export interface QuizTheme {
  id: string;
  label: string;
  icon: string;
  description: string;
  level: ContentLevel;
}

export const QUIZ_THEMES: QuizTheme[] = [
  { id: 'biochimie', label: 'Biochimie', icon: '🧬', description: 'Acides aminés, protéines, lipides', level: 'college' },
  { id: 'chimie', label: 'Chimie', icon: '⚗️', description: 'Tableau périodique, liaisons', level: 'college' },
  { id: 'anatomie', label: 'Anatomie', icon: '🦴', description: 'Organes, squelette, systèmes', level: 'lycee' },
  { id: 'physiologie', label: 'Physiologie', icon: '❤️', description: 'Cœur, respiration, circulation', level: 'lycee' },
  { id: 'medecine', label: 'Médecine', icon: '🩺', description: 'Sémiologie, clinique', level: 'medecine' },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Biochimie - collège
  { id: 'q-1', question: 'Quel est le symbole du carbone ?', options: ['C', 'Ca', 'Co', 'Cr'], correctIndex: 0, theme: 'biochimie', level: 'college' },
  { id: 'q-2', question: 'Quel acide aminé est codé par le codon AUG ?', options: ['Leucine', 'Méthionine', 'Valine', 'Isoleucine'], correctIndex: 1, theme: 'biochimie', level: 'college' },
  { id: 'q-3', question: 'Quelle molécule est le principal substrat énergétique des cellules ?', options: ['ATP', 'ADP', 'Glucose', 'Glycogène'], correctIndex: 2, theme: 'biochimie', level: 'college' },
  { id: 'q-4', question: 'Combien d\'acides aminés essentiels existe-t-il chez l\'humain ?', options: ['7', '8', '9', '10'], correctIndex: 2, theme: 'biochimie', level: 'college' },
  { id: 'q-5', question: 'Quel est le pH du sang humain ?', options: ['6,8', '7,0', '7,4', '7,8'], correctIndex: 2, theme: 'biochimie', level: 'college' },
  // Chimie - collège
  { id: 'q-6', question: 'Quel est le numéro atomique de l\'oxygène ?', options: ['6', '7', '8', '9'], correctIndex: 2, theme: 'chimie', level: 'college' },
  { id: 'q-7', question: 'Quelle liaison est la plus forte ?', options: ['Covalente', 'Ionique', 'Hydrogène', 'Van der Waals'], correctIndex: 0, theme: 'chimie', level: 'college' },
  { id: 'q-8', question: 'Quel est le symbole du sodium ?', options: ['Na', 'Nd', 'N', 'S'], correctIndex: 0, theme: 'chimie', level: 'college' },
  { id: 'q-9', question: 'Combien d\'électrons peut contenir la couche K ?', options: ['2', '8', '18', '32'], correctIndex: 0, theme: 'chimie', level: 'college' },
  { id: 'q-10', question: 'Quel gaz est le plus abondant dans l\'air ?', options: ['Oxygène', 'Azote', 'CO2', 'Argon'], correctIndex: 1, theme: 'chimie', level: 'college' },
  // Anatomie - lycée
  { id: 'q-11', question: 'Combien d\'os comporte le squelette adulte ?', options: ['186', '206', '226', '246'], correctIndex: 1, theme: 'anatomie', level: 'lycee' },
  { id: 'q-12', question: 'Quel organe produit la bile ?', options: ['Pancréas', 'Rate', 'Foie', 'Rein'], correctIndex: 2, theme: 'anatomie', level: 'lycee' },
  { id: 'q-13', question: 'Où se trouve le cœur ?', options: ['Médiastin', 'Abdomen', 'Pelvis', 'Thorax droit'], correctIndex: 0, theme: 'anatomie', level: 'lycee', explanation: 'Le cœur est dans le médiastin, entre les deux poumons.' },
  { id: 'q-14', question: 'Quel est le plus gros organe du corps humain ?', options: ['Foie', 'Cerveau', 'Peau', 'Intestin'], correctIndex: 2, theme: 'anatomie', level: 'lycee' },
  { id: 'q-15', question: 'Combien de lobes a le poumon droit ?', options: ['2', '3', '4', '5'], correctIndex: 1, theme: 'anatomie', level: 'lycee' },
  // Physiologie - lycée
  { id: 'q-16', question: 'Quelle est la fréquence cardiaque normale au repos ?', options: ['40-60 bpm', '60-100 bpm', '100-120 bpm', '120-140 bpm'], correctIndex: 1, theme: 'physiologie', level: 'lycee' },
  { id: 'q-17', question: 'Où se fait l\'absorption des nutriments ?', options: ['Estomac', 'Œsophage', 'Intestin grêle', 'Côlon'], correctIndex: 2, theme: 'physiologie', level: 'lycee' },
  { id: 'q-18', question: 'Quel est le rôle principal des reins ?', options: ['Digestion', 'Filtration sanguine', 'Respiration', 'Contraction musculaire'], correctIndex: 1, theme: 'physiologie', level: 'lycee' },
  { id: 'q-19', question: 'Quelle hormone régule la glycémie ?', options: ['Adrénaline', 'Insuline', 'Thyroxine', 'Cortisol'], correctIndex: 1, theme: 'physiologie', level: 'lycee' },
  { id: 'q-20', question: 'Combien de chambres a le cœur ?', options: ['2', '3', '4', '5'], correctIndex: 2, theme: 'physiologie', level: 'lycee' },
  // Médecine - PASS/LAS+
  { id: 'q-21', question: 'Quel signe clinique est pathognomonique de la méningite ?', options: ['Fièvre', 'Rigidité nucale', 'Céphalées', 'Photophobie'], correctIndex: 1, theme: 'medecine', level: 'medecine' },
  { id: 'q-22', question: 'Quelle molécule est dosée pour le diagnostic d\'infarctus ?', options: ['Créatine kinase', 'Troponine', 'BNP', 'CRP'], correctIndex: 1, theme: 'medecine', level: 'medecine' },
  { id: 'q-23', question: 'Quel est le premier signe de l\'anaphylaxie ?', options: ['Urticaire', 'Prurit', 'Œdème de Quincke', 'Choc'], correctIndex: 0, theme: 'medecine', level: 'medecine' },
  { id: 'q-24', question: 'Quelle voie d\'administration a la biodisponibilité la plus faible ?', options: ['IV', 'IM', 'Orale', 'Sublinguale'], correctIndex: 2, theme: 'medecine', level: 'medecine' },
  { id: 'q-25', question: 'Quel est le principal facteur de risque modifiable des AVC ?', options: ['Âge', 'HTA', 'Sexe', 'Génétique'], correctIndex: 1, theme: 'medecine', level: 'medecine' },
  // Anatomie premium
  { id: 'q-26', question: 'Quelle structure sépare les oreillettes des ventricules ?', options: ['Valves sigmoïdes', 'Valves auriculo-ventriculaires', 'Septum interauriculaire', 'Anneau fibreux'], correctIndex: 1, theme: 'anatomie', level: 'lycee', explanation: 'Valves mitrale (gauche) et tricuspide (droite).' },
  { id: 'q-27', question: 'Où se situe le lobe de Spiegel ?', options: ['Cerveau', 'Foie', 'Poumon', 'Rein'], correctIndex: 1, theme: 'anatomie', level: 'medecine', explanation: 'Lobe caudé du foie.' },
  { id: 'q-28', question: 'Quel muscle assure la fermeture de la glotte ?', options: ['Cricothyroïdien', 'Crico-aryténoïdien latéral', 'Thyro-aryténoïdien', 'Constricteur du pharynx'], correctIndex: 2, theme: 'anatomie', level: 'medecine' },
  // Physiologie premium
  { id: 'q-29', question: 'Quelle zone rénale est responsable de la concentration des urines ?', options: ['Glomérule', 'Tubule contourné proximal', 'Anse de Henle', 'Tubule collecteur'], correctIndex: 2, theme: 'physiologie', level: 'lycee', explanation: "L'anse de Henle crée le gradient osmotique médullaire." },
  { id: 'q-30', question: 'Quelle hormone stimule la sécrétion de cortisol ?', options: ['TSH', 'ACTH', 'FSH', 'GH'], correctIndex: 1, theme: 'physiologie', level: 'lycee' },
  // Biochimie supplémentaires
  { id: 'q-31', question: 'Quel est le produit final de la glycolyse ?', options: ['Acétyl-CoA', 'Pyruvate', 'Lactate', 'Éthanol'], correctIndex: 1, theme: 'biochimie', level: 'college' },
  { id: 'q-32', question: 'Combien de molécules d\'ATP produit le cycle de Krebs par tour ?', options: ['1', '2', '3', '4'], correctIndex: 1, theme: 'biochimie', level: 'lycee' },
  { id: 'q-33', question: 'Quel nucléotide est le précurseur de l\'ADN ?', options: ['dATP', 'ATP', 'AMP', 'GTP'], correctIndex: 0, theme: 'biochimie', level: 'lycee' },
  { id: 'q-34', question: 'Quelle enzyme catalyse la transcription de l\'ADN en ARN ?', options: ['ADN polymérase', 'ARN polymérase', 'Ligase', 'Réverse transcriptase'], correctIndex: 1, theme: 'biochimie', level: 'lycee' },
  { id: 'q-35', question: 'Quel acide aminé est le précurseur de la sérotonine ?', options: ['Tyrosine', 'Tryptophane', 'Phénylalanine', 'Histidine'], correctIndex: 1, theme: 'biochimie', level: 'medecine' },
  // Chimie supplémentaires
  { id: 'q-36', question: 'Quel est le groupe fonctionnel des alcools ?', options: ['-COOH', '-OH', '-CHO', '-NH2'], correctIndex: 1, theme: 'chimie', level: 'college' },
  { id: 'q-37', question: 'Quelle est la formule de l\'acide chlorhydrique ?', options: ['HCl', 'H2SO4', 'HNO3', 'H3PO4'], correctIndex: 0, theme: 'chimie', level: 'college' },
  { id: 'q-38', question: 'Quel élément a le symbole Fe ?', options: ['Fluor', 'Fer', 'Francium', 'Fermium'], correctIndex: 1, theme: 'chimie', level: 'college' },
  { id: 'q-39', question: 'Quelle est la masse molaire de l\'eau (H2O) ?', options: ['16 g/mol', '18 g/mol', '20 g/mol', '22 g/mol'], correctIndex: 1, theme: 'chimie', level: 'lycee' },
  { id: 'q-40', question: 'Quel type de réaction libère de l\'énergie ?', options: ['Endothermique', 'Exothermique', 'Catalytique', 'Réversible'], correctIndex: 1, theme: 'chimie', level: 'lycee' },
  // Anatomie supplémentaires
  { id: 'q-41', question: 'Quel os forme le front ?', options: ['Pariétal', 'Temporal', 'Frontal', 'Occipital'], correctIndex: 2, theme: 'anatomie', level: 'lycee' },
  { id: 'q-42', question: 'Combien de vertèbres cervicales y a-t-il ?', options: ['5', '6', '7', '8'], correctIndex: 2, theme: 'anatomie', level: 'lycee' },
  { id: 'q-43', question: 'Quel muscle est le plus volumineux du corps ?', options: ['Quadriceps', 'Grand dorsal', 'Fessier', 'Droit de l\'abdomen'], correctIndex: 2, theme: 'anatomie', level: 'lycee' },
  { id: 'q-44', question: 'Où se trouve la vésicule biliaire ?', options: ['Sous le foie', 'Dans le pancréas', 'Près de la rate', 'Dans l\'intestin'], correctIndex: 0, theme: 'anatomie', level: 'lycee' },
  { id: 'q-45', question: 'Quel nerf innerve le diaphragme ?', options: ['Nerf vague', 'Nerf phrénique', 'Nerf sciatique', 'Nerf médian'], correctIndex: 1, theme: 'anatomie', level: 'medecine' },
  // Physiologie supplémentaires
  { id: 'q-46', question: 'Quelle est la capacité vitale moyenne des poumons ?', options: ['2-3 L', '4-5 L', '6-7 L', '8-9 L'], correctIndex: 1, theme: 'physiologie', level: 'lycee' },
  { id: 'q-47', question: 'Quelle hormone est sécrétée par la glande pinéale ?', options: ['Mélatonine', 'Insuline', 'Adrénaline', 'Thyroxine'], correctIndex: 0, theme: 'physiologie', level: 'lycee' },
  { id: 'q-48', question: 'Quel est le pH normal de l\'estomac ?', options: ['1-2', '4-5', '6-7', '8-9'], correctIndex: 0, theme: 'physiologie', level: 'lycee' },
  { id: 'q-49', question: 'Quelle structure assure la conduction du signal cardiaque ?', options: ['Nœud sinusal', 'Valve mitrale', 'Artère coronaire', 'Veine cave'], correctIndex: 0, theme: 'physiologie', level: 'lycee' },
  { id: 'q-50', question: 'Combien de paires de côtes a l\'humain ?', options: ['10', '11', '12', '13'], correctIndex: 2, theme: 'physiologie', level: 'lycee' },
  // Médecine supplémentaires
  { id: 'q-51', question: 'Quel antibiotique est contre-indiqué en cas d\'allergie à la pénicilline ?', options: ['Macrolides', 'Aminoglycosides', 'Céphalosporines', 'Fluoroquinolones'], correctIndex: 2, theme: 'medecine', level: 'medecine' },
  { id: 'q-52', question: 'Quel est le signe de Murphy ?', options: ['Méningite', 'Cholécystite', 'Appendicite', 'Pancréatite'], correctIndex: 1, theme: 'medecine', level: 'medecine' },
  { id: 'q-53', question: 'Quelle vitamine est synthétisée par la peau sous l\'effet des UV ?', options: ['Vitamine A', 'Vitamine C', 'Vitamine D', 'Vitamine K'], correctIndex: 2, theme: 'medecine', level: 'lycee' },
  { id: 'q-54', question: 'Quel est le premier réflexe à disparaître en cas d\'atteinte neurologique ?', options: ['Pupillaire', 'Cornéen', 'Tendineux', 'Cutané'], correctIndex: 0, theme: 'medecine', level: 'medecine' },
  { id: 'q-55', question: 'Quelle classe d\'antihypertenseurs bloque les récepteurs bêta ?', options: ['IEC', 'Bêta-bloquants', 'Diurétiques', 'Anticalciques'], correctIndex: 1, theme: 'medecine', level: 'medecine' },
];

export function getQuestionsByTheme(themeId: string, maxLevel: ContentLevel): QuizQuestion[] {
  const order = { college: 0, lycee: 1, medecine: 2 };
  const max = order[maxLevel];
  return QUIZ_QUESTIONS.filter(
    (q) => q.theme === themeId && order[q.level] <= max
  );
}

export function getQuestionsForTheme(themeId: string, userLevel: ContentLevel): QuizQuestion[] {
  return getQuestionsByTheme(themeId, userLevel);
}
