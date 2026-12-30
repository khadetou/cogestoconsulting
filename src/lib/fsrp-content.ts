export const fsrpFormUrl = "https://financement.fsrp.sn/fsrp/formulaire"

const media = "/media/cogesto/fsrp"

export const fsrpContent = {
  eyebrow: "Programme FSRP / PRSA - Dakar et Thiès",
  title: "Financez et développez votre projet agricole ou d’élevage",
  intro:
    "À travers le financement à coûts partagés, le FSRP accompagne les producteurs, les transformateurs et les commerçants actifs dans les chaînes de valeur.",
  heroPhotos: [
    { alt: "Une productrice examine ses épis de sorgho dans son champ", label: "Agriculture", src: `${media}/agriculture.webp` },
    { alt: "Une éleveuse tient un seau près de son troupeau", label: "Élevage", src: `${media}/elevage.webp` },
  ],
  figures: [
    { value: "14", label: "Régions couvertes par le programme" },
    { value: "5", label: "Chaînes de valeur prioritaires" },
    { value: "80 %", label: "De subvention maximum pour les femmes et les jeunes (petits projets)" },
    { value: "90 jours", label: "Par cycle de dépôt : l’appel à projets est permanent" },
  ],
  headings: {
    about: "Le programme en bref",
    zones: "Les zones d’intervention du FSRP",
    funding: "Comment fonctionne le financement ?",
    entries: "Deux portes d’entrée",
    applicants: "Qui peut postuler ?",
    sectors: "Les filières financées",
    windows: "Quel guichet pour votre projet ?",
    conditions: "Les conditions à remplir",
    steps: "Comment postuler en 4 étapes",
    offices: "Où déposer votre dossier ?",
    results: "Nos objectifs et résultats attendus",
    objective: "Notre objectif",
    support: "Notre accompagnement : le rôle du FAE",
    firms: "Dakar et Thiès : trois cabinets à vos côtés",
    framework: "Le cadre du programme",
    posters: "Les affiches de l’appel à projets",
    contacts: "Nous contacter",
    office: "Siège de Cogesto Consulting",
  },
  menu: [
    { href: "#programme", label: "Le programme" },
    { href: "#zones", label: "Zones" },
    { href: "#financement", label: "Financement" },
    { href: "#beneficiaires", label: "Qui peut postuler ?" },
    { href: "#guichets", label: "Guichets" },
    { href: "#conditions", label: "Conditions" },
    { href: "#postuler", label: "Comment postuler" },
    { href: "#accompagnement", label: "Accompagnement" },
    { href: "#contacts", label: "Contacts" },
  ],
  about: [
    "Le **Programme de Résilience du Système Alimentaire (PRSA / FSRP)** est une initiative régionale des États membres de la CEDEAO, appuyée par la Banque mondiale, le CILSS, le CORAF et l’Agence régionale pour l’agriculture et l’alimentation (ARAA).",
    "Son but : renforcer durablement la résilience des systèmes alimentaires face aux chocs climatiques, économiques, sanitaires et sécuritaires en Afrique de l’Ouest.",
    "Au Sénégal, il est financé par la **Banque mondiale et le FIDA**, et mis en œuvre par le Ministère de l’Agriculture, de la Souveraineté alimentaire et de l’Élevage (MASAE). Il soutient producteurs, éleveurs, transformateurs, MPME, structures publiques et organisations de producteurs, avec un accent sur les zones agroécologiques vulnérables.",
  ],
  problem: {
    title: "Le problème que nous aidons à résoudre",
    text: "Beaucoup de producteurs et d’éleveurs ont de bons projets mais n’arrivent pas à les financer : les banques demandent des plans d’affaires et des garanties qu’ils n’ont pas toujours.",
    solutionLabel: "La solution :",
    solution: "une subvention du FSRP, complétée par un accompagnement pour transformer votre idée en dossier bancable.",
  },
  zones: {
    lead: "Le FSRP intervient dans les **14 régions** du pays, à savoir :",
    paragraphs: [
      "Il ne fait pourtant pas la même chose partout : chaque zone reçoit des investissements pensés pour ses sols, son climat et ses activités principales.",
      "Derrière cette présence dans toutes les régions, il y a un principe : aucun territoire ne doit rester à l’écart. Des zones sahéliennes aux vallées rizicoles, des abords des villes aux zones forestières, le FSRP cherche à rendre l’agriculture et l’élevage plus solides face aux chocs, en y associant pleinement les jeunes et les femmes.",
    ],
    cogesto: "À Dakar et Thiès, ce sont Cogesto Consulting et ses partenaires qui accompagnent les porteurs de projets sur le terrain.",
  },
  regions: [
    "Dakar",
    "Diourbel",
    "Fatick",
    "Kaffrine",
    "Kaolack",
    "Kédougou",
    "Kolda",
    "Louga",
    "Matam",
    "Saint-Louis",
    "Sédhiou",
    "Tambacounda",
    "Thiès",
    "Ziguinchor",
  ],
  cogestoRegions: ["Dakar", "Thiès"],
  funding: "Le **Financement à Coûts Partagés (FCP)** combine trois sources pour financer votre projet :",
  sources: [
    {
      title: "Votre apport",
      text: "Apport propre du groupement, de la coopérative ou de l’individu.",
    },
    {
      title: "Un crédit bancaire",
      text: "Crédit ou fonds de roulement auprès d’une institution financière, via les fonds FADSR (agriculture) et FONSTAB (élevage).",
    },
    {
      title: "La subvention FSRP",
      text: "Subvention de type « Matching Grant » financée par le FSRP-SN.",
    },
  ],
  entries: [
    {
      title: "Sous-composante 3.2 : chaînes de valeur stratégiques.",
      text: "Elle finance les projets des filières prioritaires sur tout le territoire.",
    },
    {
      title: "Sous-composante 2.2 : gestion intégrée des paysages (GIP).",
      text: "Elle ouvre le FCP à toutes les chaînes de valeur agricoles et animales dans 12 communes retenues, avec une exigence renforcée de progression agroécologique.",
    },
  ],
  applicants: [
    "Producteurs, éleveurs, transformateurs et commerçants",
    "Groupements, GIE et coopératives",
    "PME agricoles et pastorales, entreprises agro-industrielles",
  ],
  bonus: {
    title: "Femmes et jeunes de 18 à 35 ans :",
    text: "Ils bénéficient d’une bonification de la subvention",
  },
  sectors: [
    {
      name: "Agriculture",
      items: ["Mil", "sorgho", "maïs", "fonio", "oignon", "pomme de terre", "banane"],
    },
    {
      name: "Élevage",
      items: ["Bovins", "ovins", "caprins", "volailles et œufs", "lait"],
    },
  ],
  windowsIntro:
    "Selon le coût total de votre projet, vous relevez de l’un des trois guichets. Le groupement vous oriente vers le bon guichet dès la première étape.",
  windowsNote:
    "**À retenir :** l’ouverture d’un compte bancaire ou de microfinance est obligatoire pour tout bénéficiaire.",
  windows: [
    {
      name: "Guichet 1",
      size: "Petite taille (SP-PT)",
      audience: "Individuels, coopératives, transformateurs, commerçants, PME, agro-industries",
      cost: "2 850 000 à 5 700 000 FCFA",
      grant: "Jusqu’à 4 000 000 FCFA",
      share: 70,
      bonus: { share: 80, text: "Jusqu’à 4 560 000 FCFA (80 %) pour les femmes, jeunes et zones GIP" },
      contribution: "20 à 30 % (apport propre ou crédit)",
    },
    {
      name: "Guichet 2",
      size: "Taille moyenne (SP-MT)",
      audience: "Groupements de producteurs et d’éleveurs, PME agricoles et pastorales, coopératives, agro-industries",
      cost: "5 700 000 à 28 500 000 FCFA",
      grant: "Jusqu’à 14 250 000 FCFA",
      share: 50,
      bonus: null,
      contribution: "50 % (apport propre ou crédit)",
    },
    {
      name: "Guichet 3",
      size: "Grande taille (SP-GT)",
      audience: "PME agricoles et pastorales, coopératives, entreprises agro-industrielles",
      cost: "28 500 000 à 285 000 000 FCFA",
      grant: "Jusqu’à 85 500 000 FCFA",
      share: 30,
      bonus: null,
      contribution: "70 % (apport propre ou crédit)",
    },
  ],
  conditions: [
    "Travailler dans l’une des **filières ciblées**.",
    "Avoir **1 an d’activité** pour un petit projet, **2 ans** pour un projet moyen.",
    "Avoir ou ouvrir un **compte en banque ou en microfinance**.",
    "Pouvoir apporter **votre part** du financement.",
    "Fournir une **pièce d’identité** et, pour un groupe ou une entreprise, ses papiers officiels (récépissé, RCCM, NINEA).",
    "Un seul projet par personne, une seule subvention.",
  ],
  steps: {
    first: {
      title: "Déposez votre dossier",
      before: "En ligne :",
      after:
        "Vous pouvez aussi passer par le service départemental de l’agriculture ou de l’élevage, ou contacter directement les FAE.",
    },
    next: [
      { title: "Nous vous contactons", text: "Notre équipe vous aide à préparer votre plan d’affaires." },
      { title: "Votre dossier est évalué", text: "Les comités évaluent les dossiers." },
      {
        title: "Vous êtes retenu",
        text: "Vous signez votre convention et nous vous suivons jusqu’à la réalisation de votre projet.",
      },
    ],
  },
  offices: [
    {
      sector: "Élevage :",
      text: "services départementaux de l’élevage et des productions animales (SDELPA).",
    },
    {
      sector: "Agriculture :",
      text: "Services Départementaux de Développement Rural (SDDR) ou Directions Régionales de Développement Rural (DRDR).",
    },
  ],
  objective:
    "Aider les porteurs de projets à obtenir la subvention du FSRP et à réussir leur investissement, avec des pratiques qui préservent les sols et l’environnement.",
  results: [
    { strong: "110 projets accompagnés par an et par région :", text: "55 en agriculture et 55 en élevage." },
    {
      strong: "Au moins 40 % de projets portés par des femmes et des jeunes",
      text: ", avec un appui renforcé (formation, mentorat).",
    },
    {
      strong: "Un accompagnement sur mesure :",
      text: "assistance technique, plan d’affaires, conseil en marketing, ressources humaines et chaîne d’approvisionnement.",
    },
    {
      strong: "Des porteurs formés",
      text: "à la gestion, aux normes, au post-récolte, à la transformation et aux pratiques agroécologiques.",
    },
    {
      strong: "Des projets financés, équipés et connectés aux marchés",
      text: "(agropoles, warrantage, stockage).",
    },
    { strong: "Des exploitations et entreprises viables, et des emplois créés.", text: "" },
  ],
  facilitator:
    "Le **Facilitateur d’Appui aux Entreprises (FAE)** est le maillon opérationnel du dispositif. Il intervient sur le terrain, aux côtés des agences d’exécution et des porteurs de projets, autour de trois axes :",
  axes: [
    {
      label: "Axe 1",
      title: "Intermédiation",
      text: "Le FAE fait le lien avec l’UGP, les agences d’exécution et les banques. Il transforme votre idée en dossier bancable et vous suit à chaque étape.",
    },
    {
      label: "Axe 2",
      title: "Renforcement de capacités",
      text: "Formation modulaire, coaching individuel et appui technique de proximité, avec une attention au genre et à la transition agroécologique.",
    },
    {
      label: "Axe 3",
      title: "Suivi et redevabilité",
      text: "Un reporting régulier et fiable, par sexe et par âge, pour ajuster l’accompagnement en temps réel.",
    },
  ],
  firmsIntro:
    "Chacune des 14 régions est couverte par un FAE. Pour Dakar et Thiès, l’accompagnement est assuré par un groupement de trois cabinets :",
  firms: [
    { name: "Cogesto Consulting", role: "(chef de file)" },
    { name: "TDC", role: "" },
    { name: "Agri Vision Sahel", role: "" },
  ],
  framework: [
    {
      term: "Cohérence nationale",
      text: "le FSRP s’inscrit dans l’Agenda National de Transformation « Sénégal 2050 » et la Lettre de politique sectorielle de développement de l’agriculture (LPSDA).",
    },
    {
      term: "Financement",
      text: "environ 200 M USD de la Banque mondiale (Crédit IDA N° 74860-SN) et 30 M USD du FIDA, dont 22,2 M USD pour le mécanisme FCP.",
    },
    {
      term: "Calendrier",
      text: "programme approuvé le 18 novembre 2021, d’une durée de six ans, jusqu’à l’horizon 2029.",
    },
    {
      term: "Dépôt des dossiers",
      text: "appel à projets permanent, en cycles de 90 jours, jusqu’à épuisement des fonds ou clôture du programme.",
    },
    { term: "Pilotage", text: "le MASAE, via l’Unité de Gestion du Programme (UGP)." },
    {
      term: "Agences d’exécution (AGEX) du FCP",
      text: "le Fonds d’Appui au Développement du Secteur Rural (FADSR) et le Fonds d’Appui à la Stabulation (FONSTAB).",
    },
  ],
  posters: [
    {
      alt: "Affiche de l’appel à projets FSRP, secteur de l’agriculture",
      file: `${media}/affiche-fsrp-agriculture.jpg`,
      height: 716,
      preview: `${media}/affiche-agriculture.webp`,
      title: "Secteur de l’agriculture",
    },
    {
      alt: "Affiche de l’appel à projets FSRP, secteur de l’élevage",
      file: `${media}/affiche-fsrp-elevage.jpg`,
      height: 713,
      preview: `${media}/affiche-elevage.webp`,
      title: "Secteur de l’élevage",
    },
  ],
  contacts: [
    {
      name: "M. Babacar SOW",
      role: "PDG de Cogesto Consulting, chef de file",
      email: "bsow@cogestoconsulting.com",
      phone: "77 769 69 12",
    },
    {
      name: "M. Cheikh Tidiane NDIAYE",
      role: "Agroéconomiste, Directeur Général de TDC",
      email: "tdc@orange.sn",
      phone: "77 639 80 05",
    },
    {
      name: "M. Cheikh Ahmadou Bamba BADJI",
      role: "Coordinateur du programme pour le groupement",
      email: "cbadji@cogestoconsulting.com",
      phone: "77 321 74 23",
    },
  ],
  office: {
    address: "Immeuble Saliou Ndione, 2e étage, Fenêtre Mermoz x Corniche Ouest, Dakar",
    phone: "33 868 43 11",
  },
}
