
export type UserRole = 'client' | 'admin';
export type Theme = 'dark' | 'light' | 'midnight';
export type ExperienceMode = 'beginner' | 'pro';

export interface QuizQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ModuleBeginnerContent {
  summary: string;
  analogy: string;
  keyPoints: string[];
  exercise: string;
  promptTemplate: string;
}

export interface ModuleProContent {
  summary: string;
  checklist: string[];
  prodPitfalls: string[];
  exercise: string;
  promptTemplate: string;
}

export interface CourseModule {
  id: string;
  title: string;
  durationMin: number;
  beginner: ModuleBeginnerContent;
  pro: ModuleProContent;
  quiz: QuizQuestion[];
}

export interface CourseProgress {
  completedModules: string[];
  quizScores: Record<string, number>;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  expertName: string;
  category: string;
  difficulty: 'Débutant' | 'Intermédiaire' | 'Expert' | 'Tous Niveaux';
  duration: string;
  icon: string;
  systemPrompt: string;
  knowledgeBase?: string;
  price?: number;
  isFeatured?: boolean;
  externalUrl?: string;
  stripeUrl?: string;
  modules?: CourseModule[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export enum View {
  Home = 'home',
  Catalog = 'catalog',
  Learning = 'learning',
  Checkout = 'checkout',
  MyLearning = 'my-learning',
  AdminDashboard = 'admin-dashboard',
  AdminCourses = 'admin-courses',
  CreateCourse = 'create-course',
  SubscriptionPage = 'subscription',
  About = 'about',
  LegalNotice = 'legal-notice',
  CGV = 'cgv',
  CGU = 'cgu',
  Privacy = 'privacy',
  Contact = 'contact'
}