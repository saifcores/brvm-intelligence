export type LevelId = 'l1' | 'l2' | 'l3' | 'l4' | 'l5' | 'l6'

export type LessonStatus = 'not_started' | 'in_progress' | 'completed'

export type QuizOption = {
  id: string
  label: string
}

export type QuizQuestion = {
  id: string
  prompt: string
  options: QuizOption[]
  correctOptionId: string
  explanation: string
  reviewAnchor?: string
  reviewLabel?: string
}

export type LessonSection =
  | {
      id: string
      type: 'paragraph'
      title?: string
      body: string
      glossaryTermId?: string
      glossaryLabel?: string
    }
  | {
      id: string
      type: 'split'
      title: string
      items: { title: string; body: string }[]
      footer?: string
    }
  | {
      id: string
      type: 'callout'
      title: string
      tag?: string
      body: string
      formula?: string
    }
  | {
      id: string
      type: 'takeaways'
      title: string
      items: string[]
    }

export type AcademyLesson = {
  id: string
  levelId: LevelId
  order: number
  title: string
  durationMin: number
  summary: string
  sections: LessonSection[]
  quiz: QuizQuestion[]
  nextLessonId?: string
  exerciseId?: string
}

export type AcademyLevel = {
  id: LevelId
  code: string
  title: string
  lessonCount: number
  durationMin: number
  lessonIds: string[]
}

export type GlossaryEntry = {
  id: string
  term: string
  definition: string
  letter: string
  lessonId?: string
  lessonLabel?: string
}

export type PracticalExercise = {
  id: string
  levelLabel: string
  title: string
  intro: string
  steps: { title: string; body: string }[]
  companyTicker: string
  companyName: string
  expectedPer: number
  expectedPeriod: string
  tolerance: number
}

function stubLesson(
  id: string,
  levelId: LevelId,
  order: number,
  title: string,
  durationMin: number,
  summary: string,
  nextLessonId?: string,
): AcademyLesson {
  return {
    id,
    levelId,
    order,
    title,
    durationMin,
    summary,
    nextLessonId,
    sections: [
      {
        id: `${id}-intro`,
        type: 'paragraph',
        body: summary,
      },
      {
        id: `${id}-take`,
        type: 'takeaways',
        title: 'À retenir',
        items: [
          'Lis tranquillement : aucun prérequis n’est imposé.',
          'Tu pourras revenir à cette leçon quand tu veux.',
        ],
      },
    ],
    quiz: [],
  }
}

export const academyLevels: AcademyLevel[] = [
  {
    id: 'l1',
    code: 'L1',
    title: 'Comprendre la BRVM et l’UEMOA',
    lessonCount: 6,
    durationMin: 45,
    lessonIds: ['l1-1', 'l1-2', 'l1-3', 'l1-4', 'l1-5', 'l1-6'],
  },
  {
    id: 'l2',
    code: 'L2',
    title: 'Actions, obligations et dividendes',
    lessonCount: 7,
    durationMin: 55,
    lessonIds: [
      'l2-1',
      'l2-2',
      'l2-3',
      'l2-4',
      'l2-5',
      'l2-6',
      'l2-7',
    ],
  },
  {
    id: 'l3',
    code: 'L3',
    title: 'SGI, ordres et transactions',
    lessonCount: 6,
    durationMin: 50,
    lessonIds: ['l3-1', 'l3-2', 'l3-3', 'l3-4', 'l3-5', 'l3-6'],
  },
  {
    id: 'l4',
    code: 'L4',
    title: 'Analyse fondamentale',
    lessonCount: 8,
    durationMin: 80,
    lessonIds: [
      'l4-1',
      'l4-2',
      'l4-3',
      'l4-4',
      'l4-5',
      'l4-6',
      'l4-7',
      'l4-8',
    ],
  },
  {
    id: 'l5',
    code: 'L5',
    title: 'Valorisation',
    lessonCount: 7,
    durationMin: 70,
    lessonIds: [
      'l5-1',
      'l5-2',
      'l5-3',
      'l5-4',
      'l5-5',
      'l5-6',
      'l5-7',
    ],
  },
  {
    id: 'l6',
    code: 'L6',
    title: 'Portefeuille et risques',
    lessonCount: 7,
    durationMin: 60,
    lessonIds: [
      'l6-1',
      'l6-2',
      'l6-3',
      'l6-4',
      'l6-5',
      'l6-6',
      'l6-7',
    ],
  },
]

const dividendLesson: AcademyLesson = {
  id: 'l2-4',
  levelId: 'l2',
  order: 4,
  title: 'Qu’est-ce qu’un dividende ?',
  durationMin: 8,
  summary:
    'Quand tu achètes une action, tu deviens copropriétaire. Si la société fait des bénéfices, elle peut en reverser une partie : c’est le dividende.',
  nextLessonId: 'l2-5',
  exerciseId: 'ex-per-snts',
  sections: [
    {
      id: 'intro',
      type: 'paragraph',
      body: 'Quand tu achètes une action, tu deviens copropriétaire d’une petite part de la société. Si la société fait des bénéfices, elle peut décider d’en reverser une partie à ses propriétaires : c’est le dividende.',
    },
    {
      id: 'origine',
      type: 'split',
      title: 'D’où vient le dividende',
      items: [
        {
          title: 'Bénéfice de l’exercice',
          body: 'Ce qui reste après toutes les charges et l’impôt',
        },
        {
          title: 'Dividendes',
          body: 'Versés aux actionnaires, au prorata des actions détenues',
        },
        {
          title: 'Réserves',
          body: 'Gardés par la société pour investir ou se protéger',
        },
      ],
      footer: 'L’assemblée générale vote la répartition chaque année.',
    },
    {
      id: 'dates',
      type: 'paragraph',
      title: 'Les dates à retenir',
      body: 'Deux dates comptent. La date de détachement décide qui reçoit le dividende. La date de paiement est le jour où l’argent arrive sur ton compte-titres, souvent une à deux semaines plus tard.',
      glossaryTermId: 'date-detachement',
      glossaryLabel: 'Date de détachement',
    },
    {
      id: 'exemple',
      type: 'callout',
      title: 'Exemple concret',
      tag: 'Fictive',
      body: 'Une société annonce un dividende de 1 740 FCFA par action. Tu détiens 10 actions la veille de la date de détachement : tu recevras 17 400 FCFA, moins l’impôt retenu à la source, à la date de paiement.',
      formula: '10 × 1 740 = 17 400 FCFA',
    },
    {
      id: 'limites',
      type: 'paragraph',
      title: 'Ce qu’un dividende ne dit pas',
      body: 'Une société peut verser beaucoup une année et rien la suivante. Le montant seul ne dit pas si le prix de l’action est raisonnable : c’est le rôle du rendement du dividende, que tu verras dans la leçon suivante.',
    },
    {
      id: 'retenir',
      type: 'takeaways',
      title: 'À retenir',
      items: [
        'Le dividende vient du bénéfice, mais il n’est jamais garanti.',
        'Il faut détenir l’action la veille de la date de détachement.',
        'Un dividende élevé ne dit rien, seul, de la santé de la société.',
      ],
    },
  ],
  quiz: [
    {
      id: 'q1',
      prompt: 'Qui décide du versement d’un dividende ?',
      options: [
        { id: 'a', label: 'Le conseil d’administration, seul' },
        {
          id: 'b',
          label:
            'L’assemblée générale des actionnaires, sur proposition du conseil',
        },
        { id: 'c', label: 'La BRVM, selon les résultats de la société' },
        { id: 'd', label: 'Ta SGI, selon ton profil' },
      ],
      correctOptionId: 'b',
      explanation:
        'Le conseil d’administration propose un montant, mais ce sont les actionnaires, réunis en assemblée générale, qui votent. La BRVM et ta SGI n’interviennent pas dans cette décision.',
      reviewAnchor: 'origine',
      reviewLabel: 'Revoir ce passage',
    },
    {
      id: 'q2',
      prompt:
        'Tu achètes une action le jour même de la date de détachement. Recevras-tu ce dividende ?',
      options: [
        { id: 'a', label: 'Oui, puisque je détiens l’action' },
        {
          id: 'b',
          label: 'Non : il fallait la détenir la veille au soir',
        },
        { id: 'c', label: 'Oui, mais seulement la moitié' },
      ],
      correctOptionId: 'b',
      explanation:
        'Le jour du détachement, l’action s’échange déjà sans son dividende. Pour le recevoir, il faut l’avoir achetée au plus tard la veille. C’est d’ailleurs pourquoi le cours baisse souvent ce jour-là, d’environ le montant du dividende.',
      reviewAnchor: 'dates',
      reviewLabel: 'Revoir « Les dates à retenir »',
    },
    {
      id: 'q3',
      prompt: 'Un dividende élevé garantit-il qu’une action est une bonne affaire ?',
      options: [
        { id: 'a', label: 'Oui, toujours' },
        {
          id: 'b',
          label: 'Non : il faut aussi regarder le prix et la santé de la société',
        },
        { id: 'c', label: 'Oui, si la BRVM l’a validé' },
      ],
      correctOptionId: 'b',
      explanation:
        'Le montant du dividende ne dit rien, seul, de la valorisation. Le rendement et l’analyse de la société complètent la lecture.',
      reviewAnchor: 'limites',
      reviewLabel: 'Revoir ce passage',
    },
  ],
}

const stubSpecs: Array<{
  id: string
  levelId: LevelId
  order: number
  title: string
  durationMin: number
  summary: string
  nextLessonId?: string
}> = [
  {
    id: 'l1-1',
    levelId: 'l1',
    order: 1,
    title: 'À quoi sert une bourse',
    durationMin: 7,
    summary:
      'Une bourse met en relation acheteurs et vendeurs de titres, avec des règles communes.',
    nextLessonId: 'l1-2',
  },
  {
    id: 'l1-2',
    levelId: 'l1',
    order: 2,
    title: 'L’UEMOA et le franc CFA',
    durationMin: 8,
    summary:
      'La BRVM couvre plusieurs pays de l’UEMOA : un marché régional, une monnaie commune.',
    nextLessonId: 'l1-3',
  },
  {
    id: 'l1-3',
    levelId: 'l1',
    order: 3,
    title: 'Lire le Bulletin officiel de la cote',
    durationMin: 8,
    summary:
      'Le BOC résume la séance : cours, volumes, indices. C’est la source de référence affichée dans l’outil.',
    nextLessonId: 'l1-4',
  },
  {
    id: 'l1-4',
    levelId: 'l1',
    order: 4,
    title: 'Indices BRVM Composite, 30 et Prestige',
    durationMin: 7,
    summary:
      'Les indices résument le marché. Composite pour l’ensemble, 30 pour les plus liquides, Prestige pour un panier sélectif.',
    nextLessonId: 'l1-5',
  },
  {
    id: 'l1-5',
    levelId: 'l1',
    order: 5,
    title: 'Séance, clôture et fraîcheur des données',
    durationMin: 8,
    summary:
      'Une séance a un début et une fin. Après la clôture, les chiffres ne bougent plus jusqu’à la suivante.',
    nextLessonId: 'l1-6',
  },
  {
    id: 'l1-6',
    levelId: 'l1',
    order: 6,
    title: 'Ce que l’outil montre — et ne montre pas',
    durationMin: 7,
    summary:
      'BRVM Intelligence est éducatif. Il n’exécute pas d’ordres et ne donne pas de conseil personnalisé.',
  },
  {
    id: 'l2-1',
    levelId: 'l2',
    order: 1,
    title: 'Qu’est-ce qu’une action',
    durationMin: 7,
    summary:
      'Une action est une part du capital. La détenir fait de toi un copropriétaire.',
    nextLessonId: 'l2-2',
  },
  {
    id: 'l2-2',
    levelId: 'l2',
    order: 2,
    title: 'Obligations : prêter à une société ou un État',
    durationMin: 8,
    summary:
      'Une obligation est une dette. Tu prêtes, tu reçois des intérêts, tu récupères le nominal à l’échéance.',
    nextLessonId: 'l2-3',
  },
  {
    id: 'l2-3',
    levelId: 'l2',
    order: 3,
    title: 'Action vs obligation',
    durationMin: 7,
    summary:
      'Risque et rendement diffèrent : l’actionnaire partage le bénéfice, le créancier a une créance prioritaire.',
    nextLessonId: 'l2-4',
  },
  {
    id: 'l2-5',
    levelId: 'l2',
    order: 5,
    title: 'Le rendement du dividende',
    durationMin: 7,
    summary:
      'Le rendement relie le dividende au prix payé. Il aide à comparer sans regarder le montant seul.',
    nextLessonId: 'l2-6',
  },
  {
    id: 'l2-6',
    levelId: 'l2',
    order: 6,
    title: 'Fiscalité de base du dividende',
    durationMin: 8,
    summary:
      'Un impôt est souvent retenu à la source. Le net reçu diffère du brut annoncé.',
    nextLessonId: 'l2-7',
  },
  {
    id: 'l2-7',
    levelId: 'l2',
    order: 7,
    title: 'Lire un calendrier de détachement',
    durationMin: 8,
    summary:
      'Les dates de détachement et de paiement structurment ton suivi des revenus potentiels.',
  },
  {
    id: 'l3-1',
    levelId: 'l3',
    order: 1,
    title: 'Rôle d’une SGI',
    durationMin: 8,
    summary:
      'La SGI ouvre ton compte-titres et transmet tes ordres à la BRVM.',
    nextLessonId: 'l3-2',
  },
  {
    id: 'l3-2',
    levelId: 'l3',
    order: 2,
    title: 'Compte-titres et espèces',
    durationMin: 8,
    summary:
      'Les titres et le cash vivent sur des compartiments liés. Comprendre la différence évite les confusions.',
    nextLessonId: 'l3-3',
  },
  {
    id: 'l3-3',
    levelId: 'l3',
    order: 3,
    title: 'Ordre au marché et ordre limite',
    durationMin: 9,
    summary:
      'Au marché priorise l’exécution ; à cours limité priorise le prix. Chaque choix a un coût.',
    nextLessonId: 'l3-4',
  },
  {
    id: 'l3-4',
    levelId: 'l3',
    order: 4,
    title: 'Frais et fourchettes',
    durationMin: 8,
    summary:
      'Commission SGI, frais de marché : ils réduisent le résultat net d’une simulation comme d’un vrai trade.',
    nextLessonId: 'l3-5',
  },
  {
    id: 'l3-5',
    levelId: 'l3',
    order: 5,
    title: 'Règlement-livraison',
    durationMin: 8,
    summary:
      'Acheter aujourd’hui ne signifie pas toujours disposer immédiatement des titres.',
    nextLessonId: 'l3-6',
  },
  {
    id: 'l3-6',
    levelId: 'l3',
    order: 6,
    title: 'Ce que la simulation ne remplace pas',
    durationMin: 9,
    summary:
      'Ici tu t’entraînes. Un vrai ordre engage ton argent et suit les règles de ta SGI.',
  },
  {
    id: 'l4-1',
    levelId: 'l4',
    order: 1,
    title: 'Lire une fiche société',
    durationMin: 10,
    summary:
      'Activité, chiffres clés, ratios : la fiche regroupe l’essentiel pour démarrer une analyse.',
    nextLessonId: 'l4-2',
  },
  {
    id: 'l4-2',
    levelId: 'l4',
    order: 2,
    title: 'Compte de résultat en 10 minutes',
    durationMin: 10,
    summary:
      'Chiffre d’affaires, charges, résultat net : le fil du bénéfice.',
    nextLessonId: 'l4-3',
  },
  {
    id: 'l4-3',
    levelId: 'l4',
    order: 3,
    title: 'Bilan : actifs et dettes',
    durationMin: 10,
    summary:
      'Ce que la société possède et ce qu’elle doit. Le bilan photographie une date.',
    nextLessonId: 'l4-4',
  },
  {
    id: 'l4-4',
    levelId: 'l4',
    order: 4,
    title: 'Cash-flow : l’argent réel',
    durationMin: 10,
    summary:
      'Le bénéfice n’est pas toujours du cash. Le tableau de flux complète la lecture.',
    nextLessonId: 'l4-5',
  },
  {
    id: 'l4-5',
    levelId: 'l4',
    order: 5,
    title: 'Notes annexes utiles',
    durationMin: 10,
    summary:
      'Provisions, engagements hors bilan, litigues : les détails qui changent une impression.',
    nextLessonId: 'l4-6',
  },
  {
    id: 'l4-6',
    levelId: 'l4',
    order: 6,
    title: 'Comparer dans un secteur',
    durationMin: 10,
    summary:
      'Un ratio isolé trompe. La comparaison sectorielle remet les chiffres en perspective.',
    nextLessonId: 'l4-7',
  },
  {
    id: 'l4-7',
    levelId: 'l4',
    order: 7,
    title: 'Quand une donnée manque',
    durationMin: 10,
    summary:
      'Indisponible n’est pas nul. L’outil l’affiche clairement pour éviter les conclusions hâtives.',
    nextLessonId: 'l4-8',
  },
  {
    id: 'l4-8',
    levelId: 'l4',
    order: 8,
    title: 'Exercice : retrouver un PER',
    durationMin: 10,
    summary:
      'Ouvre une fiche, trouve le PER, vérifie période et formule. La pratique ancre la lecture.',
  },
  {
    id: 'l5-1',
    levelId: 'l5',
    order: 1,
    title: 'Prix et valeur ne sont pas synonymes',
    durationMin: 10,
    summary:
      'Le cours est ce que le marché paie aujourd’hui. La valeur est une estimation.',
    nextLessonId: 'l5-2',
  },
  {
    id: 'l5-2',
    levelId: 'l5',
    order: 2,
    title: 'Le PER en pratique',
    durationMin: 10,
    summary:
      'Cours divisé par bénéfice par action. Simple, mais sensible à la qualité du bénéfice.',
    nextLessonId: 'l5-3',
  },
  {
    id: 'l5-3',
    levelId: 'l5',
    order: 3,
    title: 'Rendement et croissance',
    durationMin: 10,
    summary:
      'Un rendement élevé peut cacher un risque. Croissance et pérennité comptent.',
    nextLessonId: 'l5-4',
  },
  {
    id: 'l5-4',
    levelId: 'l5',
    order: 4,
    title: 'Multiples sectoriels',
    durationMin: 10,
    summary:
      'Banques, télécoms, industrie : les multiples « normaux » ne sont pas les mêmes.',
    nextLessonId: 'l5-5',
  },
  {
    id: 'l5-5',
    levelId: 'l5',
    order: 5,
    title: 'Pièges des moyennes',
    durationMin: 10,
    summary:
      'Une moyenne sans contexte trompe. Vérifie outliers, période et définition.',
    nextLessonId: 'l5-6',
  },
  {
    id: 'l5-6',
    levelId: 'l5',
    order: 6,
    title: 'Relier ratios et thèse',
    durationMin: 10,
    summary:
      'Les chiffres servent une histoire claire : pourquoi ce prix, pourquoi maintenant.',
    nextLessonId: 'l5-7',
  },
  {
    id: 'l5-7',
    levelId: 'l5',
    order: 7,
    title: 'Ce qu’une valorisation ne promet pas',
    durationMin: 10,
    summary:
      'Une estimation n’est pas une prévision de cours. Garde une marge d’erreur.',
  },
  {
    id: 'l6-1',
    levelId: 'l6',
    order: 1,
    title: 'Diversification : pourquoi ça compte',
    durationMin: 8,
    summary:
      'Répartir réduit l’impact d’un choc sur un seul titre — sans supprimer le risque.',
    nextLessonId: 'l6-2',
  },
  {
    id: 'l6-2',
    levelId: 'l6',
    order: 2,
    title: 'Concentration : le signal d’alerte',
    durationMin: 8,
    summary:
      'Quand une ligne pèse trop, un mouvement unique domine ton résultat.',
    nextLessonId: 'l6-3',
  },
  {
    id: 'l6-3',
    levelId: 'l6',
    order: 3,
    title: 'Horizon et liquidité',
    durationMin: 9,
    summary:
      'Pouvoir vendre vite n’est pas toujours donné. L’horizon change la lecture du risque.',
    nextLessonId: 'l6-4',
  },
  {
    id: 'l6-4',
    levelId: 'l6',
    order: 4,
    title: 'Frais cumulés',
    durationMin: 8,
    summary:
      'Des petits frais répétés mangent la performance. La simulation les rend visibles.',
    nextLessonId: 'l6-5',
  },
  {
    id: 'l6-5',
    levelId: 'l6',
    order: 5,
    title: 'Journaliser une décision',
    durationMin: 9,
    summary:
      'Écrire pourquoi tu simules un achat aide à progresser plus qu’un score de quiz.',
    nextLessonId: 'l6-6',
  },
  {
    id: 'l6-6',
    levelId: 'l6',
    order: 6,
    title: 'Revoir sans se juger',
    durationMin: 9,
    summary:
      'Comparer intention et résultat, à froid, construit le jugement.',
    nextLessonId: 'l6-7',
  },
  {
    id: 'l6-7',
    levelId: 'l6',
    order: 7,
    title: 'Rappel : outil éducatif',
    durationMin: 9,
    summary:
      'Tu t’entraînes. Les choix réels se font avec ta SGI et ton propre cadre de risque.',
  },
]

export const academyLessons: AcademyLesson[] = [
  ...stubSpecs.map((spec) =>
    stubLesson(
      spec.id,
      spec.levelId,
      spec.order,
      spec.title,
      spec.durationMin,
      spec.summary,
      spec.nextLessonId,
    ),
  ),
  dividendLesson,
].sort((a, b) => {
  if (a.levelId === b.levelId) {
    return a.order - b.order
  }
  return a.levelId.localeCompare(b.levelId)
})

export const glossaryEntries: GlossaryEntry[] = [
  {
    id: 'action',
    term: 'Action',
    definition:
      'Part du capital d’une société. La détenir fait de toi un copropriétaire.',
    letter: 'A',
    lessonId: 'l2-1',
    lessonLabel: 'L2 · Leçon 1',
  },
  {
    id: 'assemblee-generale',
    term: 'Assemblée générale',
    definition:
      'Réunion annuelle des actionnaires qui approuve les comptes et vote le dividende.',
    letter: 'A',
    lessonId: 'l2-4',
    lessonLabel: 'L2 · Leçon 4',
  },
  {
    id: 'bpa',
    term: 'Bénéfice par action (BPA)',
    definition: 'Résultat net divisé par le nombre d’actions.',
    letter: 'B',
    lessonId: 'l4-2',
    lessonLabel: 'L4 · Leçon 2',
  },
  {
    id: 'boc',
    term: 'BOC',
    definition:
      'Bulletin officiel de la cote, publié par la BRVM après chaque séance.',
    letter: 'B',
    lessonId: 'l1-3',
    lessonLabel: 'L1 · Leçon 3',
  },
  {
    id: 'capitalisation',
    term: 'Capitalisation',
    definition:
      'Cours multiplié par le nombre d’actions : la valeur de la société en bourse.',
    letter: 'C',
    lessonId: 'l4-1',
    lessonLabel: 'L4 · Leçon 1',
  },
  {
    id: 'cours-cloture',
    term: 'Cours de clôture',
    definition: 'Dernier prix de la séance, celui que l’outil affiche.',
    letter: 'C',
    lessonId: 'l1-3',
    lessonLabel: 'L1 · Leçon 3',
  },
  {
    id: 'date-detachement',
    term: 'Date de détachement',
    definition:
      'Jour où le dividende se détache de l’action. Il faut la détenir la veille.',
    letter: 'D',
    lessonId: 'l2-4',
    lessonLabel: 'L2 · Leçon 4',
  },
  {
    id: 'dividende',
    term: 'Dividende',
    definition:
      'Part du bénéfice versée aux actionnaires, votée en assemblée générale.',
    letter: 'D',
    lessonId: 'l2-4',
    lessonLabel: 'L2 · Leçon 4',
  },
  {
    id: 'per',
    term: 'PER',
    definition:
      'Cours divisé par le bénéfice par action. Compare le prix au bénéfice.',
    letter: 'P',
    lessonId: 'l5-2',
    lessonLabel: 'L5 · Leçon 2',
  },
  {
    id: 'pmp',
    term: 'Prix moyen pondéré',
    definition:
      'Prix moyen des échanges de la séance, pondéré par les volumes.',
    letter: 'P',
    lessonId: 'l1-3',
    lessonLabel: 'L1 · Leçon 3',
  },
]

export const practicalExercise: PracticalExercise = {
  id: 'ex-per-snts',
  levelLabel: 'Exercice pratique · L4 Analyse fondamentale',
  title: 'Retrouve le PER de Sonatel',
  intro:
    'Un exercice court pour apprendre à lire une fiche société. Il n’y a pas de piège.',
  steps: [
    {
      title: 'Ouvre la fiche Sonatel',
      body: 'Depuis Companies ou avec la recherche (Ctrl K), tape « Sonatel ».',
    },
    {
      title: 'Va dans l’onglet Ratios',
      body: 'Le PER s’y trouve avec sa période et sa formule.',
    },
    {
      title: 'Note la valeur et sa période',
      body: 'Reviens ici et saisis ce que tu as trouvé.',
    },
  ],
  companyTicker: 'SNTS',
  companyName: 'Sonatel',
  expectedPer: 9.42,
  expectedPeriod: '2025',
  tolerance: 0.05,
}

export const TOTAL_LESSON_COUNT = academyLessons.length

export function getLevel(levelId: string): AcademyLevel | undefined {
  return academyLevels.find((level) => level.id === levelId)
}

export function getLesson(lessonId: string): AcademyLesson | undefined {
  return academyLessons.find((lesson) => lesson.id === lessonId)
}

export function getGlossaryEntry(id: string): GlossaryEntry | undefined {
  return glossaryEntries.find((entry) => entry.id === id)
}

export function getPreviousLessonId(lesson: AcademyLesson): string | undefined {
  const level = getLevel(lesson.levelId)
  if (!level) {
    return undefined
  }
  const index = level.lessonIds.indexOf(lesson.id)
  if (index <= 0) {
    return undefined
  }
  return level.lessonIds[index - 1]
}
