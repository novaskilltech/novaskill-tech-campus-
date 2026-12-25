
export type UserRole = 'client' | 'admin';
export type Theme = 'dark' | 'light' | 'midnight';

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