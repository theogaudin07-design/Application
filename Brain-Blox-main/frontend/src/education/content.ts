export interface Question {
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
}

export interface Theme {
    id: string;
    name: string;
    questions: Question[];
}

export const BIOLOGY_THEME: Theme = {
    id: 'biology_basics',
    name: 'Bases de Biologie',
    questions: [
        {
            id: 'bio_1',
            question: "Quelle est l'unité de base de la vie ?",
            options: ["Atome", "Cellule", "Molécule", "Organe"],
            correctIndex: 1,
            explanation: "La cellule est l'unité structurelle et fonctionnelle fondamentale de tous les êtres vivants."
        },
        {
            id: 'bio_2',
            question: "Quel organe pompe le sang ?",
            options: ["Foie", "Poumons", "Cœur", "Estomac"],
            correctIndex: 2,
            explanation: "Le cœur est un muscle qui pompe le sang à travers le corps."
        },
        {
            id: 'bio_3',
            question: "Combien de chromosomes a un humain (en paires) ?",
            options: ["12", "23", "46", "2"],
            correctIndex: 1,
            explanation: "Les humains ont 23 paires de chromosomes, soit 46 au total."
        },
         {
            id: 'bio_4',
            question: "Quel gaz les plantes absorbent-elles ?",
            options: ["Oxygène", "Dioxyde de carbone", "Azote", "Hélium"],
            correctIndex: 1,
            explanation: "Les plantes absorbent le CO2 pour la photosynthèse."
        },
        {
            id: 'bio_5',
            question: "Quelle molécule porte l'information génétique ?",
            options: ["ARN", "Protéine", "ADN", "Lipide"],
            correctIndex: 2,
            explanation: "L'ADN (Acide Désoxyribonucléique) contient le code génétique."
        }
        // ... can add more to reach 50 as per requirement later, starting with 5 for MVP
    ]
};
