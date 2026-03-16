export interface QuestionData {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

// Questions statiques + chargement async depuis documents (voir blockblastQuestions.ts)
const ALL_QUESTIONS: QuestionData[] = [
  { id: 'gen_1', question: "Quelle est la capitale de l'Australie ?", options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'], correctIndex: 2, explanation: "Canberra a été choisie comme compromis entre Sydney et Melbourne." },
  { id: 'gen_2', question: "Qui a peint la Joconde ?", options: ['Michel-Ange', 'Léonard de Vinci', 'Raphaël', 'Donatello'], correctIndex: 1, explanation: "Léonard de Vinci a peint la Joconde au début du XVIe siècle." },
  { id: 'gen_3', question: "Quel est l'élément chimique 'O' ?", options: ['Or', 'Osmium', 'Oxygène', 'Olive'], correctIndex: 2, explanation: "O est le symbole de l'Oxygène." },
  { id: 'gen_4', question: "Combien de continents y a-t-il sur Terre ?", options: ['5', '6', '7', '8'], correctIndex: 2, explanation: "On compte généralement 7 continents." },
  { id: 'gen_5', question: "Quelle est la planète la plus proche du soleil ?", options: ['Vénus', 'Mars', 'Mercure', 'Terre'], correctIndex: 2, explanation: "Mercure est la planète la plus proche du Soleil." },
  { id: 'pharm_1', question: "Quel est le principe actif du Doliprane ?", options: ['Ibuprofène', 'Paracétamol', 'Aspirine', 'Codéine'], correctIndex: 1, explanation: "Le paracétamol est l'antalgique de référence." },
  { id: 'pharm_2', question: "Quelle classe de médicament traite l'hypertension ?", options: ['Antibiotiques', 'Bêta-bloquants', 'Antimycosiques', 'Antiviraux'], correctIndex: 1, explanation: "Les bêta-bloquants réduisent la pression artérielle." },
  { id: 'pharm_3', question: "Que signifie 'IV' en administration ?", options: ['Intra-Verveine', 'Intra-Veineuse', 'Inter-Variable', 'Intra-Ventriculaire'], correctIndex: 1, explanation: "IV signifie Intra-Veineuse." },
  { id: 'pharm_4', question: "Quel organe métabolise principalement les médicaments ?", options: ['Le rein', 'Le foie', 'Le cœur', "L'estomac"], correctIndex: 1, explanation: "Le foie est le principal site de métabolisme." },
  { id: 'pharm_5', question: "L'insuline est utilisée pour traiter :", options: ["L'hypertension", 'Le diabète', "L'asthme", 'La goutte'], correctIndex: 1, explanation: "L'insuline régule la glycémie." },
  { id: 'bio_1', question: "Quelle est l'unité de base de la vie ?", options: ['Atome', 'Cellule', 'Molécule', 'Organe'], correctIndex: 1, explanation: "La cellule est l'unité fondamentale des êtres vivants." },
  { id: 'bio_2', question: "Quel organe pompe le sang ?", options: ['Foie', 'Poumons', 'Cœur', 'Estomac'], correctIndex: 2, explanation: "Le cœur est un muscle qui pompe le sang." },
  { id: 'bio_3', question: "Combien de paires de chromosomes a un humain ?", options: ['12', '23', '46', '2'], correctIndex: 1, explanation: "Les humains ont 23 paires de chromosomes." },
  { id: 'bio_4', question: "Quel gaz les plantes absorbent-elles ?", options: ['Oxygène', 'Dioxyde de carbone', 'Azote', 'Hélium'], correctIndex: 1, explanation: "Les plantes absorbent le CO2 pour la photosynthèse." },
  { id: 'bio_5', question: "Quelle molécule porte l'information génétique ?", options: ['ARN', 'Protéine', 'ADN', 'Lipide'], correctIndex: 2, explanation: "L'ADN contient le code génétique." },
];

let questionIndex = 0;
let documentQuestionsCache: QuestionData[] = [];

export function setDocumentQuestions(questions: QuestionData[]) {
  documentQuestionsCache = questions;
}

export function getNextQuestion(): QuestionData | null {
  const all = [...documentQuestionsCache, ...ALL_QUESTIONS];
  if (all.length === 0) return null;
  const q = all[questionIndex % all.length];
  questionIndex++;
  return { ...q, id: `${q.id}-${Date.now()}` };
}

export function resetQuestionIndex() {
  questionIndex = 0;
}

/** Charge les questions des documents en arrière-plan (appelé au montage du jeu) */
export async function preloadDocumentQuestions(): Promise<void> {
  try {
    const { loadQuestionsFromDocuments } = await import('../services/blockblastQuestions');
    const docs = await loadQuestionsFromDocuments();
    setDocumentQuestions(docs.map((q) => ({ id: q.id, question: q.question, options: q.options, correctIndex: q.correctIndex, explanation: q.explanation })));
  } catch {
    // Ignorer si échec
  }
}
