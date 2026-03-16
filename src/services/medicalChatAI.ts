/**
 * Chatbot médical - IA spécialisée pour répondre aux questions de médecine
 * Utilise OpenAI API si EXPO_PUBLIC_OPENAI_API_KEY est défini, sinon mode démo
 */

const MEDICAL_SYSTEM_PROMPT = `Tu es un assistant médical pédagogique premium, spécialisé pour les étudiants en médecine, PASS, LAS, biologie et sciences de la santé.

Ton style:
- Réponses claires, précises, structurées et pédagogiques
- Langage accessible sans sacrifier la rigueur médicale
- Termes techniques en français avec équivalents latins si pertinent
- Utilise des listes à puces, titres et sous-titres pour la lisibilité
- Adapte la complexité au niveau perçu (collège → lycée → PASS/LAS → internat)

Pour les pathologies: signes, symptômes, diagnostic différentiel, principes de prise en charge. Rappelle toujours: "Ceci est une aide pédagogique. En cas de symptômes, consulte un professionnel de santé."

Sois concis mais complet. Priorise la clarté et l'utilité pour la révision.`;

const DEMO_RESPONSES: Record<string, string> = {
  coeur: `**Le cœur** – Organe musculaire creux qui assure la circulation sanguine.

**Structure :**
- 4 cavités : 2 oreillettes (receveuses) et 2 ventricules (éjecteurs)
- Valves : mitrale, tricuspide, aortique, pulmonaire
- Paroi : endocarde, myocarde, épicarde

**Fonction :**
- Cœur droit : sang veineux → poumons (oxygénation)
- Cœur gauche : sang artériel → tout le corps

**Fréquence cardiaque normale au repos :** 60–100 bpm.

*Ceci est une aide pédagogique. En cas de symptômes cardiaques, consulte un médecin.*`,
  foie: `**Le foie** – Plus gros organe glandulaire du corps (~1,5 kg).

**Fonctions principales :**
- Métabolisme des glucides, lipides, protéines
- Synthèse de la bile (digestion des lipides)
- Détoxification (médicaments, alcool, ammoniac)
- Stockage : glycogène, vitamines (A, D, B12), fer

**Localisation :** Hypocondre droit, sous le diaphragme.

**Pathologies courantes :** stéatose, hépatite, cirrhose.

*Aide pédagogique. Consulte un professionnel de santé en cas de symptômes.*`,
  rein: `**Les reins** – Organes pairs rétro-péritonéaux.

**Fonctions :**
- Filtration du sang (glomérules)
- Régulation de la volémie et pression artérielle
- Équilibre hydro-électrolytique et acido-basique
- Sécrétion d'érythropoïétine (EPO)
- Activation de la vitamine D

**Unité fonctionnelle :** le néphron (glomérule + tubule).

**Pathologies :** insuffisance rénale, pyélonéphrite, lithiase.

*Aide pédagogique. En cas de symptômes, consulte un médecin.*`,
  poumon: `**Les poumons** – Organes pairs de la respiration.

**Structure :**
- Poumon droit : 3 lobes (supérieur, moyen, inférieur)
- Poumon gauche : 2 lobes (espace pour le cœur)
- Plèvre : feuillet viscéral + pariétal

**Fonction :** Échanges gazeux O₂/CO₂ au niveau des alvéoles.

**Ventilation :** Inspiration (diaphragme ↓) / Expiration (recul élastique).

*Ceci est une aide pédagogique. Consulte un médecin en cas de symptômes respiratoires.*`,
  cerveau: `**Le cerveau** – Organe central du système nerveux.

**Principales structures :**
- Cerveau antérieur : télencéphale (cortex), diencéphale (thalamus, hypothalamus)
- Tronc cérébral : bulbe, pont, mésencéphale
- Cervelet : coordination motrice, équilibre

**Fonctions clés :** Cognition, mémoire, motricité, sensibilité, régulation végétative.

*Ceci est une aide pédagogique. En cas de symptômes neurologiques, consulte un médecin.*`,
  infarctus: `**Infarctus du myocarde (IDM)** – Nécrose du muscle cardiaque par ischémie.

**Signes :** Douleur thoracique constrictive, irradiation bras gauche/mâchoire, dyspnée, sueurs.

**Diagnostic :** Troponine ↑, ECG (sus-décalage ST), échocardiographie.

**Prise en charge :** Réperfusion urgente (angioplastie/ thrombolyse), antiagrégants, statines.

*Ceci est une aide pédagogique. En cas de douleur thoracique, appelle le 15.*`,
  default: `Je suis ton assistant médical pédagogique premium. Pour des réponses personnalisées en temps réel, configure EXPO_PUBLIC_OPENAI_API_KEY.

En attendant, pose-moi des questions sur :
- **Anatomie** : cœur, foie, rein, poumon, cerveau
- **Physiologie** : circulation, respiration, digestion
- **Pathologies** : infarctus, méningite, etc.

Ex : "Explique le rôle du foie" ou "Qu'est-ce que l'IDM ?"`,
};

function findDemoResponse(query: string): string {
  const lower = query.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  if (lower.includes('coeur') || lower.includes('cœur') || lower.includes('cardiac')) return DEMO_RESPONSES.coeur;
  if (lower.includes('foie') || lower.includes('hepat')) return DEMO_RESPONSES.foie;
  if (lower.includes('rein') || lower.includes('renal') || lower.includes('nephron')) return DEMO_RESPONSES.rein;
  if (lower.includes('poumon') || lower.includes('pulmon') || lower.includes('respiration')) return DEMO_RESPONSES.poumon;
  if (lower.includes('cerveau') || lower.includes('brain') || lower.includes('neur')) return DEMO_RESPONSES.cerveau;
  if (lower.includes('infarctus') || lower.includes('idm') || lower.includes('crise cardiaque')) return DEMO_RESPONSES.infarctus;
  return DEMO_RESPONSES.default;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

/**
 * Envoie un message à l'IA médicale et retourne la réponse
 */
export async function sendMedicalChatMessage(
  messages: { role: 'user' | 'assistant'; content: string }[]
): Promise<string> {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY;

  if (apiKey && messages.length > 0) {
    const lastUser = messages.filter((m) => m.role === 'user').pop();
    if (!lastUser) return '';

    try {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: MEDICAL_SYSTEM_PROMPT },
            ...messages.slice(-10).map((m) => ({ role: m.role, content: m.content })),
          ],
          max_tokens: 1024,
          temperature: 0.4,
        }),
      });

      if (!response.ok) {
        const err = await response.text();
        throw new Error(err || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      return content?.trim() ?? 'Désolé, je n\'ai pas pu générer une réponse.';
    } catch (err) {
      console.warn('Medical chat API error:', err);
      return findDemoResponse(lastUser.content);
    }
  }

  const lastUser = messages.filter((m) => m.role === 'user').pop();
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 600));
  return findDemoResponse(lastUser?.content ?? '');
}
