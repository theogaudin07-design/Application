/**
 * Données pour le mode Duel (2 joueurs, même téléphone)
 * Organes→Système, Termes anatomiques, Voies métaboliques, Enzymes, Vitamines
 */

export type DuelCategory =
  | 'organes'
  | 'termesAnatomiques'
  | 'voiesMetaboliques'
  | 'enzymes'
  | 'vitamines';

export interface DuelQuestion {
  id: string;
  question: string;
  correct: string;
  wrongOptions: string[];
}

/** Organes → Système */
const ORGANES_SYSTEME: { organe: string; systeme: string }[] = [
  { organe: 'Estomac', systeme: 'Système digestif' },
  { organe: 'Intestin grêle', systeme: 'Système digestif' },
  { organe: 'Côlon', systeme: 'Système digestif' },
  { organe: 'Foie', systeme: 'Système digestif' },
  { organe: 'Pancréas', systeme: 'Système digestif' },
  { organe: 'Cerveau', systeme: 'Système nerveux' },
  { organe: 'Moelle épinière', systeme: 'Système nerveux' },
  { organe: 'Nerfs', systeme: 'Système nerveux' },
  { organe: 'Cœur', systeme: 'Système cardiovasculaire' },
  { organe: 'Vaisseaux sanguins', systeme: 'Système cardiovasculaire' },
  { organe: 'Poumons', systeme: 'Système respiratoire' },
  { organe: 'Trachée', systeme: 'Système respiratoire' },
  { organe: 'Bronches', systeme: 'Système respiratoire' },
  { organe: 'Reins', systeme: 'Système urinaire' },
  { organe: 'Vessie', systeme: 'Système urinaire' },
  { organe: 'Utérus', systeme: 'Système reproducteur' },
  { organe: 'Ovaires', systeme: 'Système reproducteur' },
  { organe: 'Testicules', systeme: 'Système reproducteur' },
  { organe: 'Thyroïde', systeme: 'Système endocrinien' },
  { organe: 'Surrénales', systeme: 'Système endocrinien' },
  { organe: 'Hypophyse', systeme: 'Système endocrinien' },
  { organe: 'Os', systeme: 'Système musculo-squelettique' },
  { organe: 'Muscles', systeme: 'Système musculo-squelettique' },
  { organe: 'Rate', systeme: 'Système immunitaire' },
  { organe: 'Ganglions lymphatiques', systeme: 'Système immunitaire' },
  { organe: 'Peau', systeme: 'Système tégumentaire' },
];

/** Termes anatomiques Latin → Français */
const TERMES_ANATOMIQUES: { latin: string; francais: string }[] = [
  { latin: 'Cor', francais: 'Cœur' },
  { latin: 'Pulmo', francais: 'Poumon' },
  { latin: 'Hepar', francais: 'Foie' },
  { latin: 'Ren', francais: 'Rein' },
  { latin: 'Cerebrum', francais: 'Cerveau' },
  { latin: 'Oculus', francais: 'Œil' },
  { latin: 'Auris', francais: 'Oreille' },
  { latin: 'Nasus', francais: 'Nez' },
  { latin: 'Os', francais: 'Bouche' },
  { latin: 'Dens', francais: 'Dent' },
  { latin: 'Lingua', francais: 'Langue' },
  { latin: 'Gaster', francais: 'Estomac' },
  { latin: 'Intestinum', francais: 'Intestin' },
  { latin: 'Vesica', francais: 'Vessie' },
  { latin: 'Uterus', francais: 'Utérus' },
  { latin: 'Ovarium', francais: 'Ovaire' },
  { latin: 'Testis', francais: 'Testicule' },
  { latin: 'Cutis', francais: 'Peau' },
  { latin: 'Musculus', francais: 'Muscle' },
  { latin: 'Os (ossis)', francais: 'Os' },
  { latin: 'Sanguis', francais: 'Sang' },
  { latin: 'Caput', francais: 'Tête' },
  { latin: 'Thorax', francais: 'Thorax' },
  { latin: 'Abdomen', francais: 'Abdomen' },
  { latin: 'Manus', francais: 'Main' },
  { latin: 'Pes', francais: 'Pied' },
];

/** Voies métaboliques */
const VOIES_METABOLIQUES: { question: string; correct: string }[] = [
  { question: 'Dégradation du glucose en pyruvate', correct: 'Glycolyse' },
  { question: 'Cycle dans la mitochondrie, produit du CO2 et NADH', correct: 'Cycle de Krebs' },
  { question: 'Chaîne de transport d\'électrons, produit de l\'ATP', correct: 'Chaîne respiratoire' },
  { question: 'Synthèse du glucose à partir de précurseurs non glucidiques', correct: 'Néoglucogenèse' },
  { question: 'Synthèse du glycogène', correct: 'Glycogenèse' },
  { question: 'Dégradation du glycogène en glucose', correct: 'Glycogénolyse' },
  { question: 'Synthèse des acides gras', correct: 'Lipogenèse' },
  { question: 'Dégradation des acides gras en acétyl-CoA', correct: 'β-oxydation' },
  { question: 'Production de corps cétoniques', correct: 'Cétogenèse' },
  { question: 'Cycle de l\'urée', correct: 'Désamination et élimination' },
];

/** Enzymes → Substrat */
const ENZYMES_SUBSTRAT: { enzyme: string; substrat: string }[] = [
  { enzyme: 'Amylase', substrat: 'Amidon' },
  { enzyme: 'Pepsine', substrat: 'Protéines' },
  { enzyme: 'Lipase', substrat: 'Lipides' },
  { enzyme: 'Lactase', substrat: 'Lactose' },
  { enzyme: 'Sucrase', substrat: 'Saccharose' },
  { enzyme: 'Maltase', substrat: 'Maltose' },
  { enzyme: 'Trypsine', substrat: 'Protéines' },
  { enzyme: 'Chymotrypsine', substrat: 'Protéines' },
  { enzyme: 'Hexokinase', substrat: 'Glucose' },
  { enzyme: 'Pyruvate kinase', substrat: 'Phosphoénolpyruvate' },
  { enzyme: 'Lactate déshydrogénase', substrat: 'Pyruvate' },
  { enzyme: 'Citrate synthase', substrat: 'Acétyl-CoA' },
  { enzyme: 'Acétylcholinestérase', substrat: 'Acétylcholine' },
  { enzyme: 'Angiotensine convertase', substrat: 'Angiotensine I' },
  { enzyme: 'Cyclooxygénase', substrat: 'Acide arachidonique' },
];

/** Vitamines → Rôle / Carence */
const VITAMINES: { vitamine: string; role: string }[] = [
  { vitamine: 'Vitamine A', role: 'Vision, peau, immunité' },
  { vitamine: 'Vitamine B1', role: 'Métabolisme énergétique' },
  { vitamine: 'Vitamine B12', role: 'Synthèse ADN, anémie' },
  { vitamine: 'Vitamine C', role: 'Antioxydant, collagène' },
  { vitamine: 'Vitamine D', role: 'Calcium, os' },
  { vitamine: 'Vitamine E', role: 'Antioxydant' },
  { vitamine: 'Vitamine K', role: 'Coagulation' },
  { vitamine: 'Vitamine B6', role: 'Métabolisme acides aminés' },
  { vitamine: 'Vitamine B9 (folates)', role: 'Synthèse ADN, grossesse' },
  { vitamine: 'Niacine (B3)', role: 'Métabolisme, peau' },
  { vitamine: 'Biotine (B8)', role: 'Métabolisme glucides/lipides' },
  { vitamine: 'Riboflavine (B2)', role: 'Métabolisme énergétique' },
];

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function buildDuelQuestions(category: DuelCategory): DuelQuestion[] {
  switch (category) {
    case 'organes': {
      const allSystemes = [...new Set(ORGANES_SYSTEME.map((o) => o.systeme))];
      return ORGANES_SYSTEME.map((o, i) => ({
        id: `org-${i}`,
        question: o.organe,
        correct: o.systeme,
        wrongOptions: shuffle(allSystemes.filter((s) => s !== o.systeme)).slice(0, 3),
      }));
    }
    case 'termesAnatomiques':
      return TERMES_ANATOMIQUES.map((t, i) => {
        const allFr = TERMES_ANATOMIQUES.map((x) => x.francais);
        return {
          id: `term-${i}`,
          question: t.latin,
          correct: t.francais,
          wrongOptions: shuffle(allFr.filter((f) => f !== t.francais)).slice(0, 3),
        };
      });
    case 'voiesMetaboliques': {
      const allVoies = VOIES_METABOLIQUES.map((v) => v.correct);
      return VOIES_METABOLIQUES.map((v, i) => ({
        id: `voie-${i}`,
        question: v.question,
        correct: v.correct,
        wrongOptions: shuffle(allVoies.filter((c) => c !== v.correct)).slice(0, 3),
      }));
    }
    case 'enzymes': {
      const allSubstrats = [...new Set(ENZYMES_SUBSTRAT.map((e) => e.substrat))];
      return ENZYMES_SUBSTRAT.map((e, i) => ({
        id: `enz-${i}`,
        question: e.enzyme,
        correct: e.substrat,
        wrongOptions: shuffle(allSubstrats.filter((s) => s !== e.substrat)).slice(0, 3),
      }));
    }
    case 'vitamines': {
      const allRoles = [...new Set(VITAMINES.map((v) => v.role))];
      return VITAMINES.map((v, i) => ({
        id: `vit-${i}`,
        question: v.vitamine,
        correct: v.role,
        wrongOptions: shuffle(allRoles.filter((r) => r !== v.role)).slice(0, 3),
      }));
    }
    default:
      return [];
  }
}

export const DUEL_CATEGORIES: { id: DuelCategory; label: string; icon: string; desc: string }[] = [
  { id: 'organes', label: 'Organes → Système', icon: '🫀', desc: 'Associe l\'organe à son système' },
  { id: 'termesAnatomiques', label: 'Termes anatomiques', icon: '📜', desc: 'Latin → Français' },
  { id: 'voiesMetaboliques', label: 'Voies métaboliques', icon: '🔄', desc: 'Glycolyse, Krebs...' },
  { id: 'enzymes', label: 'Enzymes → Substrat', icon: '🧪', desc: 'Associe enzyme et substrat' },
  { id: 'vitamines', label: 'Vitamines → Rôle', icon: '💊', desc: 'Rôle et carence' },
];

export function getDuelQuestions(category: DuelCategory): DuelQuestion[] {
  return buildDuelQuestions(category);
}
