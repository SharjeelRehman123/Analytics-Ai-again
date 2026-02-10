
// User & Auth
export enum UserRole {
  STUDENT = 'STUDENT',
  TEACHER = 'TEACHER', // Maps to 'admin' (Chief Editor)
  EDITOR = 'EDITOR',   // Restricted Content Editor
}

export type Theme = 'original' | '1980s' | '2980s';

export enum EnrollmentStatus {
  NONE = 'NONE',         // 'new' in DB
  PENDING = 'PENDING',   // 'pending' in DB
  ACTIVE = 'ACTIVE',     // 'active' in DB
  REJECTED = 'REJECTED'  // 'rejected' in DB
}

export enum CertificateStatus {
  NONE = 'NONE',
  REQUESTED = 'REQUESTED', // Student said "Yes" and filled form
  DECLINED = 'DECLINED',   // Student said "No"
  ISSUED = 'ISSUED'        // Admin sent it
}

export interface User {
  id: string;
  name: string;
  username?: string;
  email: string;
  whatsappNumber?: string;
  discipline?: string; // New
  semester?: string;   // New
  role: UserRole;
  enrollmentStatus: EnrollmentStatus;
  currentCourseId?: string; // Track active course context
  enrolledCourseIds: string[]; // List of courses user has access to
  unlockedQuizIds?: string[]; // IDs of Mega Quizzes purchased or unlocked
}

// Enrollment Management
export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  approvedBy: string;
}

export interface PaymentRequest {
  id: string;
  userId?: string;
  userName: string;
  userUsername?: string;
  userEmail: string;
  userWhatsapp?: string;
  userDiscipline?: string; // New
  userSemester?: string;   // New
  courseId: string;
  courseTitle: string;
  status: 'pending' | 'approved' | 'rejected';
  paymentProofUrl: string;
  message?: string;
  submittedAt: string; // ISO date string
  reviewedAt?: string;
  reviewedBy?: string; // Email of admin
}

export interface EnrollmentRequest {
  id: string;
  userName: string;
  userEmail: string;
  courseTitle: string;
  status: 'pending' | 'approved' | 'rejected';
  message?: string;
  requestedAt: string; // ISO date string
}

// Admin Progress View
export interface ModuleProgressStats {
  moduleId: string;
  moduleTitle: string;
  slidesViewed: number;
  totalSlides: number;
  timeSpentSeconds: number;
  quizScore?: number;
  isCompleted: boolean;
}

export interface StudentProgress {
  userId: string;
  email: string;
  name: string;
  username?: string;
  whatsappNumber?: string;
  courseId: string;
  courseTitle: string;
  overallProgressPercent: number;
  totalStudyTimeSeconds: number;
  lastActiveAt: string; // ISO
  enrolledAt?: string; // ISO - Added for duration tracking
  completedTopicsCount: number;
  totalTopicsCount: number;
  moduleBreakdown: ModuleProgressStats[];
  certificateStatus?: CertificateStatus; // New field
  certificatePaymentProofUrl?: string; // URL for admin to verify
  certificateIssuedUrl?: string; // URL for student to download
  certificateRequestedAt?: string;
}

// Learning Content Hierarchy
// Course -> Module -> Topic -> Slide -> Block

export enum SlideContentType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  WARNING = 'WARNING',
  TIP = 'TIP',
  STEP_LIST = 'STEP_LIST',
}

export interface SlideContentBlock {
  id: string;
  type: SlideContentType;
  content: string; // Markdown or text
  imageUrl?: string;
  imageCaption?: string;
  listItems?: string[];
}

export interface Slide {
  id: string;
  orderIndex: number; // 1, 2, 3...
  blocks: SlideContentBlock[];
}

// --- Quick Revision Data Types ---
export type RevisionType = 'MINDMAP' | 'DIAGRAM' | 'KEY_POINTS' | 'SLIDE';

export interface RevisionItem {
  id: string;
  type: RevisionType;
  title: string;
  content?: string; // For text/bullets
  imageUrl?: string; // For mindmaps/diagrams
}

export interface Topic {
  id: string;
  title: string;
  slides: Slide[];
  revisionItems?: RevisionItem[]; // New field for quick preview content
}

export interface Module {
  id: string;
  title: string;
  description: string;
  topics: Topic[];
}

export interface Course {
  id: string;
  title: string;
  description: string;
  price?: string; 
  duration?: string; // e.g., "4 Weeks", "15 Hours"
  eligibility?: string; // e.g., "Undergraduates", "Researchers"
  certificateTemplateUrl?: string; // New: Specific certificate image for this course
  titleImageUrl?: string; // New: Main image for public catalog
  showcaseImageUrls?: string[]; // New: Gallery images for public catalog
  modules: Module[];
}

// Progress Tracking (Client/User side)
export interface UserModuleProgress {
  userId: string;
  moduleId: string;
  completedSlideIds: string[]; // Set of slide IDs viewed
  totalStudySeconds: number; // Active time in seconds
  isCompleted: boolean;
  lastActiveAt: number; // Timestamp
  quizScores?: Record<string, number>; // questionId -> score (0 or 1 usually)
}

// Test / Practice Mode

export enum QuestionType {
  GUIDED = 'GUIDED',      // Type A: Step-by-step, instructional
  SIMULATION = 'SIMULATION', // Type B: Full scenario, analysis choice
}

export enum QuestionCategory {
  MID_MODULE = 'MID_MODULE',   // Formative: During Learning
  POST_MODULE = 'POST_MODULE', // Summative: End of Module
  MEGA_QUIZ = 'MEGA_QUIZ',     // Independent Practice
}

export enum AnswerFormat {
  SINGLE_CHOICE = 'SINGLE_CHOICE',
  MULTI_CHOICE = 'MULTI_CHOICE',
  TEXT_INPUT = 'TEXT_INPUT',
}

export interface QuestionOption {
  id: string;
  label: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  title: string;
  description: string; // The scenario
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  
  // Categorization & Placement
  type: QuestionType;
  category: QuestionCategory;
  
  courseId?: string;       // Context
  moduleId?: string;       // For Mid/Post module
  topicId?: string;        // For Mid module
  slideId?: string;        // For Mid module (specific slide trigger)
  
  megaQuizId?: string;     // If part of a Mega Quiz
  
  // Content
  format: AnswerFormat;
  options?: QuestionOption[];
  correctTextAnswer?: string;
  
  // Assets & Hints
  images: { id: string; url: string; caption?: string }[]; // Scenario images
  hints: string[]; // List of hints
  
  // Feedback
  explanation: string;
  explanationImage?: string;
  
  datasetId?: string;
}

// Mega Quiz Definition
export interface MegaQuiz {
  id: string;
  title: string;
  description: string;
  timeLimitMinutes?: number;
  passingScorePercent: number;
  
  // New Fields for Access Control
  price?: string; // If defined, requires payment/unlock
  associatedCourseId?: string; // If defined, linked to a specific course
  requiredModuleId?: string; // If defined, user must complete this module to unlock (if free)
}

// Data
export interface Dataset {
  id: string;
  name: string;
  description: string;
  columns: string[];
  data: Array<Record<string, string | number>>;
}

// App State
export enum AppMode {
  LANDING = 'LANDING', // Root
  LOGIN = 'LOGIN',
  ADMIN_LOGIN = 'ADMIN_LOGIN',
  REGISTER = 'REGISTER',
  ENROLL = 'ENROLL',
  PUBLIC_COURSES = 'PUBLIC_COURSES', // New Mode: Public Catalog
  
  DASHBOARD = 'DASHBOARD', // Student Home (Course List)
  LEARNING = 'LEARNING',
  REVISION = 'REVISION', // New: Quick Preview Mode
  TEST = 'TEST',
  EDITOR = 'EDITOR', // Teacher Dashboard
  ADMIN = 'ADMIN', // Admin Dashboard
  CERTIFICATES = 'CERTIFICATES', // Student Certificate View
  SETTINGS = 'SETTINGS', // User Settings
  
  PENDING = 'PENDING',
}
