export type Language = 'en' | 'fr';

export interface Translations {
  // Common
  loading: string;
  save: string;
  cancel: string;
  delete: string;
  edit: string;
  done: string;
  share: string;
  copy: string;
  copied: string;
  confirm: string;
  yes: string;
  no: string;
  
  // Auth
  login: string;
  signUp: string;
  logout: string;
  email: string;
  password: string;
  forgotPassword: string;
  
  // Navigation
  home: string;
  goals: string;
  posts: string;
  planner: string;
  profile: string;
  readApp: string;
  
  // Home
  today: string;
  stayIntentional: string;
  welcome: string;
  todaysFocus: string;
  intention: string;
  actionsPlanned: string;
  next: string;
  doneForToday: string;
  noActionsYet: string;
  noPlanForToday: string;
  tapToFix: string;
  sharedGoals: string;
  noGoalsYet: string;
  goals_: string;
  completed: string;
  posts_: string;
  daysGone: string;
  daysLeft: string;
  progress: string;
  live: string;
  close: string;
  dayForecast: string;
  
  // Profile
  editProfile: string;
  name: string;
  partner: string;
  noPartner: string;
  selectPartner: string;
  viewPrivacyPolicy: string;
  backToProfile: string;
  privacyPolicy: string;
  lastUpdated: string;
  logoutConfirm: string;
  areYouSure: string;
  partnerLinked: string;
  
  // Planner
  morning: string;
  reflection: string;
  mood: string;
  addTask: string;
  time: string;
  money: string;
  yourDailyPlan: string;
  setYourIntention: string;
  reflectOnYourDay: string;
  tasks: string;
  income: string;
  expense: string;
  amount: string;
  category: string;
  description: string;
  recurringTask: string;
  repeatEvery: string;
  day: string;
  week: string;
  month: string;
  until: string;
  visibility: string;
  private: string;
  shared: string;
  linkToVision: string;
  
  // Goals
  newGoal: string;
  title: string;
  dueDate: string;
  priority: string;
  status: string;
  inProgress: string;
  
  // Posts
  whatsOnYourMind: string;
  createPost: string;
  meditations: string;
  createMeditation: string;
  deleteMeditation: string;
  shareToFeed: string;
  
  // Reading
  library: string;
  read: string;
  quiz: string;
  create: string;
  readingStreak: string;
  comingSoon: string;
  
  // Free Time
  freeTimeToday: string;
  shareYourSchedule: string;
  shareSchedule: string;
  copyToClipboard: string;
  copiedToClipboard: string;
  noFreeTime: string;
  
  // Stats
  totalGoals: string;
  completedGoals: string;
  totalPosts: string;
  todayDue: string;
  overdue: string;
  thisWeek: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    // Common
    loading: 'Loading',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    done: 'Done',
    share: 'Share',
    copy: 'Copy',
    copied: 'Copied',
    confirm: 'Confirm',
    yes: 'Yes',
    no: 'No',
    
    // Auth
    login: 'Login',
    signUp: 'Sign Up',
    logout: 'Logout',
    email: 'Email',
    password: 'Password',
    forgotPassword: 'Forgot Password',
    
    // Navigation
    home: 'Home',
    goals: 'Goals',
    posts: 'Posts',
    planner: 'Planner',
    profile: 'Profile',
    readApp: 'Library',
    
    // Home
    today: 'Today',
    stayIntentional: 'Stay intentional',
    welcome: 'Welcome back',
    todaysFocus: "Today's Focus",
    intention: 'Intention',
    actionsPlanned: 'Actions Planned',
    next: 'Next',
    doneForToday: 'Done for today! 🎉',
    noActionsYet: 'No actions in timeline yet.',
    noPlanForToday: '⚠️ No plan for today.',
    tapToFix: 'Tap to fix this.',
    sharedGoals: 'Shared Goals',
    noGoalsYet: 'No goals yet — get started!',
    goals_: 'Goals',
    completed: 'Completed',
    posts_: 'Posts',
    daysGone: 'days gone',
    daysLeft: 'left',
    progress: 'Progress',
    live: 'LIVE',
    close: 'CLOSE',
    dayForecast: '3-DAY FORECAST',
    
    // Profile
    editProfile: 'Edit Profile',
    name: 'Name',
    partner: 'Partner',
    noPartner: 'No Partner',
    selectPartner: 'Select Partner',
    viewPrivacyPolicy: 'View Privacy Policy',
    backToProfile: 'Back to Profile',
    privacyPolicy: 'Privacy Policy',
    lastUpdated: 'Last Updated',
    logoutConfirm: 'Logout',
    areYouSure: 'Are you sure you want to log out?',
    partnerLinked: 'Partner linked',
    
    // Planner
    morning: 'Morning',
    reflection: 'Reflection',
    mood: 'Mood',
    addTask: 'Add Task',
    time: 'Time',
    money: 'Money',
    yourDailyPlan: 'Your Daily Plan',
    setYourIntention: 'Set your intention for the day',
    reflectOnYourDay: 'Reflect on your day',
    tasks: 'Tasks',
    income: 'Income',
    expense: 'Expense',
    amount: 'Amount',
    category: 'Category',
    description: 'Description',
    recurringTask: 'Recurring Task',
    repeatEvery: 'Repeat every',
    day: 'Day',
    week: 'Week',
    month: 'Month',
    until: 'Until',
    visibility: 'Visibility',
    private: 'Private',
    shared: 'Shared',
    linkToVision: 'Link to Vision',
    
    // Goals
    newGoal: 'New Goal',
    title: 'Title',
    dueDate: 'Due Date',
    priority: 'Priority',
    status: 'Status',
    inProgress: 'In Progress',
    
    // Posts
    whatsOnYourMind: "What's on your mind?",
    createPost: 'Create Post',
    meditations: 'Meditations',
    createMeditation: 'Create Meditation',
    deleteMeditation: 'Delete Meditation',
    shareToFeed: 'Share to Feed',
    
    // Reading
    library: 'Library',
    read: 'READ',
    quiz: 'QUIZ',
    create: 'CREATE',
    readingStreak: 'Reading Streak',
    comingSoon: 'Coming soon!',
    
    // Free Time
    freeTimeToday: 'Free Time Today',
    shareYourSchedule: 'Share Your Schedule',
    shareSchedule: 'Share Schedule',
    copyToClipboard: 'Copy to Clipboard',
    copiedToClipboard: 'Copied to clipboard!',
    noFreeTime: 'No free time available today.',
    
    // Stats
    totalGoals: 'Total Goals',
    completedGoals: 'Completed Goals',
    totalPosts: 'Total Posts',
    todayDue: 'Today Due',
    overdue: 'Overdue',
    thisWeek: 'This Week',
  },
  
  fr: {
    // Common
    loading: 'Chargement',
    save: 'Enregistrer',
    cancel: 'Annuler',
    delete: 'Supprimer',
    edit: 'Modifier',
    done: 'Terminé',
    share: 'Partager',
    copy: 'Copier',
    copied: 'Copié',
    confirm: 'Confirmer',
    yes: 'Oui',
    no: 'Non',
    
    // Auth
    login: 'Connexion',
    signUp: 'Inscription',
    logout: 'Déconnexion',
    email: 'E-mail',
    password: 'Mot de passe',
    forgotPassword: 'Mot de passe oublié',
    
    // Navigation
    home: 'Accueil',
    goals: 'Objectifs',
    posts: 'Publications',
    planner: 'Planificateur',
    profile: 'Profil',
    readApp: 'Bibliothèque',
    
    // Home
    today: "Aujourd'hui",
    stayIntentional: 'Restez intentionnel',
    welcome: 'Bienvenue',
    todaysFocus: "Focus d'aujourd'hui",
    intention: 'Intention',
    actionsPlanned: 'Actions planifiées',
    next: 'Suivant',
    doneForToday: "Terminé pour aujourd'hui ! 🎉",
    noActionsYet: 'Aucune action dans la chronologie pour le moment.',
    noPlanForToday: "⚠️ Aucun plan pour aujourd'hui.",
    tapToFix: 'Appuyez pour corriger cela.',
    sharedGoals: 'Objectifs partagés',
    noGoalsYet: 'Aucun objectif pour le moment — commencez !',
    goals_: 'Objectifs',
    completed: 'Complété',
    posts_: 'Publications',
    daysGone: 'jours écoulés',
    daysLeft: 'restants',
    progress: 'Progrès',
    live: 'EN DIRECT',
    close: 'FERMER',
    dayForecast: 'PRÉVISIONS 3 JOURS',
    
    // Profile
    editProfile: 'Modifier le profil',
    name: 'Nom',
    partner: 'Partenaire',
    noPartner: 'Aucun partenaire',
    selectPartner: 'Sélectionner un partenaire',
    viewPrivacyPolicy: 'Voir la politique de confidentialité',
    backToProfile: 'Retour au profil',
    privacyPolicy: 'Politique de confidentialité',
    lastUpdated: 'Dernière mise à jour',
    logoutConfirm: 'Déconnexion',
    areYouSure: 'Êtes-vous sûr de vouloir vous déconnecter ?',
    partnerLinked: 'Partenaire lié',
    
    // Planner
    morning: 'Matin',
    reflection: 'Réflexion',
    mood: 'Humeur',
    addTask: 'Ajouter une tâche',
    time: 'Temps',
    money: 'Argent',
    yourDailyPlan: 'Votre plan quotidien',
    setYourIntention: "Définissez votre intention pour la journée",
    reflectOnYourDay: "Réfléchissez sur votre journée",
    tasks: 'Tâches',
    income: 'Revenu',
    expense: 'Dépense',
    amount: 'Montant',
    category: 'Catégorie',
    description: 'Description',
    recurringTask: 'Tâche récurrente',
    repeatEvery: 'Répéter tous les',
    day: 'Jour',
    week: 'Semaine',
    month: 'Mois',
    until: "Jusqu'à",
    visibility: 'Visibilité',
    private: 'Privé',
    shared: 'Partagé',
    linkToVision: 'Lier à la vision',
    
    // Goals
    newGoal: 'Nouvel objectif',
    title: 'Titre',
    dueDate: "Date d'échéance",
    priority: 'Priorité',
    status: 'Statut',
    inProgress: 'En cours',
    
    // Posts
    whatsOnYourMind: 'À quoi pensez-vous ?',
    createPost: 'Créer une publication',
    meditations: 'Méditations',
    createMeditation: 'Créer une méditation',
    deleteMeditation: 'Supprimer la méditation',
    shareToFeed: 'Partager dans le fil',
    
    // Reading
    library: 'Bibliothèque',
    read: 'LIRE',
    quiz: 'QUIZ',
    create: 'CRÉER',
    readingStreak: 'Série de lecture',
    comingSoon: 'Bientôt disponible !',
    
    // Free Time
    freeTimeToday: "Temps libre aujourd'hui",
    shareYourSchedule: 'Partagez votre emploi du temps',
    shareSchedule: "Partager l'emploi du temps",
    copyToClipboard: 'Copier dans le presse-papiers',
    copiedToClipboard: 'Copié dans le presse-papiers !',
    noFreeTime: "Aucun temps libre disponible aujourd'hui.",
    
    // Stats
    totalGoals: 'Total des objectifs',
    completedGoals: 'Objectifs complétés',
    totalPosts: 'Total des publications',
    todayDue: "Dû aujourd'hui",
    overdue: 'En retard',
    thisWeek: 'Cette semaine',
  },
};
