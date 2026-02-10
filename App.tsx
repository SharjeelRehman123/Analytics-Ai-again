
import React, { useState, useEffect, useMemo } from 'react';
import { User, UserRole, AppMode, Question, Dataset, Course, UserModuleProgress, QuestionCategory, EnrollmentStatus, MegaQuiz, Theme } from './types';
import { login, logout, storeSession, restoreSession } from './services/authService';
import { submitNewRegistration, getStudentStatus, submitCertificateRequest, declineCertificateRequest, getCertificatePrice, updateStudentProfile, deleteStudent } from './services/adminService'; 
import { INITIAL_COURSES, MOCK_QUESTIONS, MOCK_DATASETS } from './constants';
import { Button, Icons, ProgressBar, Card, Badge } from './components/UIComponents';
import { SlideViewer } from './components/learning/SlideViewer';
import { QuizSession } from './components/test/QuizSession';
import { MegaQuizIntro } from './components/test/MegaQuizIntro';
import { EditorDashboard } from './components/editor/EditorDashboard';
import { SidebarDrawer } from './components/layout/SidebarDrawer';
import { TopRightStarIndicator } from './components/progress/TopRightStarIndicator';
import { ProgressModal } from './components/progress/ProgressModal';
import { ModuleCompletionCelebration } from './components/progress/ModuleCompletionCelebration';
import { MidModuleQuestionInterstitial } from './components/learning/MidModuleQuestionInterstitial';
import { LandingPage } from './components/auth/LandingPage';
import { LoginPage } from './components/auth/LoginPage';
import { AdminLoginPage } from './components/auth/AdminLoginPage';
import { RegistrationPage } from './components/auth/RegistrationPage';
import { PendingPage } from './components/auth/PendingPage';
import { CourseSelectionPage } from './components/auth/CourseSelectionPage';
import { PaymentVerificationDashboard } from './components/admin/PaymentVerificationDashboard';
import { StudentDashboard } from './components/dashboard/StudentDashboard';
import { RevisionView } from './components/revision/RevisionView';
import { CertificateRequestModal } from './components/certificate/CertificateRequestModal';
import { useStudyTimeTracker } from './lib/hooks/useStudyTimeTracker';
import { MyCertificates } from './components/dashboard/MyCertificates';
import { SettingsPage } from './components/settings/SettingsPage';
import { PublicCourseCatalog } from './components/public/PublicCourseCatalog';
import { MegaQuizList } from './components/test/MegaQuizList';

const ADMIN_EMAIL = 'researchsharjeel@gmail.com';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<AppMode>(AppMode.LANDING);
  const [isLoading, setIsLoading] = useState(true); // Start loading to check session
  const [loginError, setLoginError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const [theme, setTheme] = useState<Theme>('original');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // -- Data State --
  const [courses, setCourses] = useState<Course[]>(INITIAL_COURSES);
  const [questions, setQuestions] = useState<Question[]>(MOCK_QUESTIONS);
  const [datasets, setDatasets] = useState<Dataset[]>(MOCK_DATASETS);
  // Mock Mega Quiz Data (In real app, fetch from DB)
  const [megaQuizzes, setMegaQuizzes] = useState<MegaQuiz[]>([
      { id: 'mq1', title: 'SPSS Master Certification Exam', description: 'Complete all-in-one test covering T-Tests, ANOVA, and Regression.', passingScorePercent: 80, timeLimitMinutes: 60, price: 'PKR 1000' },
      { id: 'mq2', title: 'Data Analysis Basics', description: 'Free starter quiz to test your fundamentals.', passingScorePercent: 70, timeLimitMinutes: 30 },
  ]);
  const [certPrice, setCertPrice] = useState<string>('');

  // -- Progress State --
  const [userProgress, setUserProgress] = useState<Record<string, UserModuleProgress>>({});
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [showCompletionCelebration, setShowCompletionCelebration] = useState(false);
  const [isCertificateModalOpen, setIsCertificateModalOpen] = useState(false);

  // Learning State
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [currentModuleIndex, setCurrentModuleIndex] = useState(0);
  const [currentTopicIndex, setCurrentTopicIndex] = useState(0);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  
  // Interstitial Question State
  const [interstitialQuestionId, setInterstitialQuestionId] = useState<string | null>(null);
  
  // Post-Module Assessment State
  const [isPostModuleAssessment, setIsPostModuleAssessment] = useState(false);

  // Quiz State (Practice Mode)
  const [practiceModeState, setPracticeModeState] = useState<'MENU' | 'MEGA_QUIZ_LIST' | 'MEGA_QUIZ_INTRO' | 'MEGA_QUIZ' | 'RANDOM'>('MENU');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [activeQuizQuestions, setActiveQuizQuestions] = useState<Question[]>([]);

  // Initialize App
  useEffect(() => {
    // 1. Dark Mode
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setDarkMode(true);
    }
    
    // 2. Fetch Prices
    getCertificatePrice().then(setCertPrice);

    // 3. Restore Session (Remember Me)
    const initSession = async () => {
        const savedUser = await restoreSession();
        if (savedUser) {
            handleLoginSuccess(savedUser, false); // Don't re-save, just set state
        }
        setIsLoading(false);
    };
    initSession();
  }, []);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // --- GLOBAL SECURITY GUARD ---
  useEffect(() => {
    if (!user) return;

    // 1. Admin Guard
    const isAdminMode = mode === AppMode.ADMIN;
    const isEditorMode = mode === AppMode.EDITOR;
    
    const isActualAdmin = user.role === UserRole.TEACHER;
    const isEditor = user.role === UserRole.EDITOR;
    
    // If attempting Admin Verification dashboard but not Chief Admin
    if (isAdminMode && !isActualAdmin) {
      // Editor can stay in Editor mode, but not Admin
      if (isEditor) {
          setMode(AppMode.EDITOR);
      } else if (user.enrollmentStatus === EnrollmentStatus.ACTIVE) {
          setMode(AppMode.DASHBOARD);
      } else {
          setMode(AppMode.PENDING);
      }
      return;
    }

    // If attempting Editor but not Admin or Editor
    if (isEditorMode && !isActualAdmin && !isEditor) {
        setMode(AppMode.DASHBOARD); // Kick back to student
        return;
    }

    // 2. Student Access Guard
    const isProtectedMode = mode === AppMode.LEARNING || mode === AppMode.TEST || mode === AppMode.DASHBOARD || mode === AppMode.REVISION || mode === AppMode.CERTIFICATES || mode === AppMode.SETTINGS;
    const isStudent = user.role === UserRole.STUDENT;
    
    if (isProtectedMode && isStudent && !isActualAdmin) {
      if (user.enrollmentStatus !== EnrollmentStatus.ACTIVE) {
        setMode(AppMode.PENDING);
        return;
      }
      
      // 3. Course Context Guard
      if (mode === AppMode.LEARNING && activeCourseId) {
          if (!user.enrolledCourseIds.includes(activeCourseId)) {
              alert("Access Denied: You are not enrolled in this course.");
              setMode(AppMode.DASHBOARD);
              setActiveCourseId(null);
          }
      }
    }
  }, [mode, user, activeCourseId]);


  const activeCourse = courses.find(c => c.id === activeCourseId);
  const activeModule = activeCourse?.modules[currentModuleIndex];
  const activeTopic = activeModule?.topics[currentTopicIndex];
  const activeSlide = activeTopic?.slides[currentSlideIndex];

  // Derived state for navigation
  const hasPrev = currentSlideIndex > 0 || currentTopicIndex > 0 || currentModuleIndex > 0;

  // --- Helpers for Progress Logic ---

  const getModuleProgress = (moduleId: string): UserModuleProgress => {
      return userProgress[moduleId] || {
          userId: user?.id || 'anon',
          moduleId,
          completedSlideIds: [],
          totalStudySeconds: 0,
          isCompleted: false,
          lastActiveAt: Date.now()
      };
  };

  const updateModuleProgress = (moduleId: string, updates: Partial<UserModuleProgress>) => {
      setUserProgress(prev => ({
          ...prev,
          [moduleId]: { ...getModuleProgress(moduleId), ...updates }
      }));
  };

  const currentModuleProgress = useMemo(() => {
      if (!activeModule) return null;
      return getModuleProgress(activeModule.id);
  }, [userProgress, activeModule?.id]);
  
  const completedModuleIds = useMemo(() => {
      if (!activeCourse) return [];
      return activeCourse.modules
        .filter(m => getModuleProgress(m.id).isCompleted)
        .map(m => m.id);
  }, [activeCourse, userProgress]);


  const completedTopicsCount = useMemo(() => {
      if (!activeModule || !currentModuleProgress) return 0;
      return activeModule.topics.filter(t => 
          t.slides.every(s => currentModuleProgress.completedSlideIds.includes(s.id))
      ).length;
  }, [activeModule, currentModuleProgress]);

  const totalModuleSlides = useMemo(() => {
      return activeModule?.topics.reduce((acc, t) => acc + t.slides.length, 0) || 1;
  }, [activeModule]);

  const moduleProgressPercent = useMemo(() => {
      if (!currentModuleProgress) return 0;
      return (currentModuleProgress.completedSlideIds.length / totalModuleSlides) * 100;
  }, [currentModuleProgress, totalModuleSlides]);


  useStudyTimeTracker(
    mode === AppMode.LEARNING && !!activeModule && !interstitialQuestionId && !isPostModuleAssessment,
    (seconds) => {
        if (activeModule) {
            updateModuleProgress(activeModule.id, {
                totalStudySeconds: getModuleProgress(activeModule.id).totalStudySeconds + seconds,
                lastActiveAt: Date.now()
            });
        }
    }
  );

  // --- Handlers ---

  const handleSelectModuleFromSidebar = (index: number) => {
      const isLocked = index > 0 && !completedModuleIds.includes(activeCourse?.modules[index-1].id || '');
      if (!isLocked) {
          setCurrentModuleIndex(index);
          setCurrentTopicIndex(0);
          setCurrentSlideIndex(0);
          setIsPostModuleAssessment(false);
          setShowCompletionCelebration(false);
      }
  };

  const handleNextModule = () => {
      if (!activeCourse) return;
      const nextIndex = currentModuleIndex + 1;
      if (nextIndex < activeCourse.modules.length) {
          setCurrentModuleIndex(nextIndex);
          setCurrentTopicIndex(0);
          setCurrentSlideIndex(0);
          setShowCompletionCelebration(false);
          setIsPostModuleAssessment(false);
      } else {
          setShowCompletionCelebration(false);
          setMode(AppMode.LEARNING);
      }
  };

  const markSlideAsViewed = () => {
      if (!activeModule || !activeSlide) return;
      
      const currentProgress = getModuleProgress(activeModule.id);
      if (!currentProgress.completedSlideIds.includes(activeSlide.id)) {
          const newCompleted = [...currentProgress.completedSlideIds, activeSlide.id];
          updateModuleProgress(activeModule.id, { completedSlideIds: newCompleted });
      }
  };

  useEffect(() => {
      if (mode === AppMode.LEARNING && activeSlide && !interstitialQuestionId && !isPostModuleAssessment) {
          const timer = setTimeout(markSlideAsViewed, 2000); 
          return () => clearTimeout(timer);
      }
  }, [activeSlide?.id, mode, interstitialQuestionId, isPostModuleAssessment]);

  // --- NAVIGATION HELPERS ---

  const handleBack = () => {
      if (mode === AppMode.TEST) {
          if (practiceModeState === 'MEGA_QUIZ' || practiceModeState === 'RANDOM' || practiceModeState === 'MEGA_QUIZ_INTRO') {
              // If deep in quiz, go back to list if in list mode, or menu
              if (practiceModeState === 'MEGA_QUIZ' || practiceModeState === 'MEGA_QUIZ_INTRO') {
                  setPracticeModeState('MEGA_QUIZ_LIST'); // Go back to list, not main menu
              } else {
                  setPracticeModeState('MENU');
              }
              return;
          }
          if (practiceModeState === 'MEGA_QUIZ_LIST') {
              setPracticeModeState('MENU');
              return;
          }
          setMode(AppMode.DASHBOARD);
          return;
      }
      
      if (mode === AppMode.REVISION) {
          setMode(AppMode.DASHBOARD);
          return;
      }

      if (mode === AppMode.CERTIFICATES) {
          setMode(AppMode.DASHBOARD);
          return;
      }

      if (mode === AppMode.SETTINGS) {
          setMode(AppMode.DASHBOARD);
          return;
      }
      
      if (mode === AppMode.LEARNING) {
          if (isPostModuleAssessment) {
              setIsPostModuleAssessment(false);
              return;
          }
          setMode(AppMode.DASHBOARD);
          setActiveCourseId(null);
          return;
      }

      if (mode === AppMode.EDITOR || mode === AppMode.ADMIN) {
         setIsDrawerOpen(true);
      }
  };

  const shouldShowBackButton = () => {
      if (mode === AppMode.TEST) return true;
      if (mode === AppMode.REVISION) return true;
      if (mode === AppMode.LEARNING) return true;
      if (mode === AppMode.CERTIFICATES) return true;
      if (mode === AppMode.SETTINGS) return true;
      return false;
  };


  // --- QUESTION INTERCEPTION LOGIC ---
  
  const checkForMidModuleQuestions = (targetSlideId: string) => {
      const linkedQuestions = questions.filter(q => 
          q.category === QuestionCategory.MID_MODULE && 
          q.moduleId === activeModule?.id && 
          q.slideId === targetSlideId
      );
      
      if (linkedQuestions.length > 0) {
          setInterstitialQuestionId(linkedQuestions[0].id);
          return true;
      }
      return false;
  };

  const handleNextSlide = () => {
    if (!activeCourse || !activeModule || !activeTopic) return;
    
    if (activeSlide && checkForMidModuleQuestions(activeSlide.id)) {
        return; 
    }

    if (currentSlideIndex < activeTopic.slides.length - 1) {
      setCurrentSlideIndex(prev => prev + 1);
    } else {
      if (currentTopicIndex < activeModule.topics.length - 1) {
        setCurrentTopicIndex(prev => prev + 1);
        setCurrentSlideIndex(0);
      } else {
        const postModuleQuestions = questions.filter(q => 
            q.category === QuestionCategory.POST_MODULE && 
            q.moduleId === activeModule.id
        );
        
        if (postModuleQuestions.length > 0) {
            setIsPostModuleAssessment(true);
            setActiveQuizQuestions(postModuleQuestions);
            setCurrentQuestionIndex(0);
        } else {
            completeModule();
        }
      }
    }
  };

  const completeModule = () => {
      if (activeModule) {
        const currentProgress = getModuleProgress(activeModule.id);
        if (!currentProgress.isCompleted) {
             updateModuleProgress(activeModule.id, { isCompleted: true });
        }
        setShowCompletionCelebration(true);
      }
  };

  const handlePrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex(prev => prev - 1);
    } else {
      if (currentTopicIndex > 0) {
        const prevTopic = activeModule?.topics[currentTopicIndex - 1];
        setCurrentTopicIndex(prev => prev - 1);
        setCurrentSlideIndex((prevTopic?.slides.length || 1) - 1);
      } else {
        if (currentModuleIndex > 0) {
          const prevModule = activeCourse?.modules[currentModuleIndex - 1];
          const prevModuleLastTopic = prevModule?.topics[prevModule.topics.length - 1];
          setCurrentModuleIndex(prev => prev - 1);
          setCurrentTopicIndex((prevModule?.topics.length || 1) - 1);
          setCurrentSlideIndex((prevModuleLastTopic?.slides.length || 1) - 1);
        }
      }
    }
  };

  // --- AUTH HANDLERS ---

  const handleLoginSuccess = (u: User, remember: boolean = false) => {
      setUser(u);
      setLoginError(null);
      
      // Store session if needed
      if (remember) {
          storeSession(u, true);
      } else if (!localStorage.getItem('analytics_masters_user')) {
          // If not persistent, store in session
          storeSession(u, false);
      }

      if (u.role === UserRole.TEACHER) {
          setMode(AppMode.EDITOR); // Admin/Chief starts in Editor but has extra nav
          return;
      }
      if (u.role === UserRole.EDITOR) {
          setMode(AppMode.EDITOR); // Editor starts in Editor
          return;
      }

      if (u.enrollmentStatus === EnrollmentStatus.ACTIVE) {
          setMode(AppMode.DASHBOARD);
      } else if (u.enrollmentStatus === EnrollmentStatus.PENDING || u.enrollmentStatus === EnrollmentStatus.REJECTED) {
          setMode(AppMode.PENDING);
      } else {
          setMode(AppMode.ENROLL);
      }
  };

  const handleStudentLogin = async (email: string, password?: string, remember: boolean = false) => {
    // If called from Login Page, password is provided. If from remembered session, it might be auto (but we skip login for that).
    setIsLoading(true);
    setLoginError(null);
    try {
      const u = await login(email, password);
      handleLoginSuccess(u, remember);
    } catch (err: any) {
      setLoginError(err.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdminLogin = async (email: string, password?: string) => {
      setIsLoading(true);
      setLoginError(null);
      try {
          const u = await login(email, password);
          // Allow both Chief Admin (TEACHER) and Content Editor (EDITOR) to login here
          if (u.role !== UserRole.TEACHER && u.role !== UserRole.EDITOR) {
              await logout();
              setLoginError("Access Denied. Admin/Editor privileges required.");
              setUser(null);
              setMode(AppMode.LANDING);
          } else {
              handleLoginSuccess(u, false); // Admin sessions generally not persistent for security, or explicit
          }
      } catch (err: any) {
          setLoginError(err.message || "Login failed");
      } finally {
          setIsLoading(false);
      }
  };

  const handleRegistration = async (email: string, username: string, whatsapp: string, discipline: string, semester: string, courseId: string, proof: File, password: string, remember: boolean) => {
      setIsLoading(true);
      try {
          await submitNewRegistration(email, username, whatsapp, discipline, semester, courseId, proof, password, courses);
          const pendingUser: User = { 
              id: `new_${Date.now()}`,
              name: email.split('@')[0],
              username: username,
              whatsappNumber: whatsapp,
              discipline: discipline,
              semester: semester,
              email: email,
              role: UserRole.STUDENT,
              enrollmentStatus: EnrollmentStatus.PENDING,
              currentCourseId: courseId,
              enrolledCourseIds: []
          };
          
          // Auto-login after registration (Pending State)
          setUser(pendingUser);
          setMode(AppMode.PENDING);
          storeSession(pendingUser, remember);
      } catch (err: any) {
          console.error(err);
          throw err; // Let page handle error
      } finally {
          setIsLoading(false);
      }
  };

  const handleEnrollmentRequest = async (courseId: string, message: string) => {
      setIsLoading(true);
      await new Promise(resolve => setTimeout(resolve, 1000));
      if (user) {
          const updated = { 
              ...user, 
              enrollmentStatus: EnrollmentStatus.PENDING,
              currentCourseId: courseId 
          };
          setUser(updated);
          setMode(AppMode.PENDING);
          // Update session storage
          storeSession(updated, !!localStorage.getItem('analytics_masters_user'));
      }
      setIsLoading(false);
  };

  const handleRefreshUserData = async () => {
      if (!user) return;
      try {
          const { status, enrolledCourseIds } = await getStudentStatus(user.email);
          const updated = { ...user, enrollmentStatus: status, enrolledCourseIds };
          setUser(updated);
          // Update session
          storeSession(updated, !!localStorage.getItem('analytics_masters_user'));
          console.log('User data refreshed');
      } catch (error) {
          console.error("Failed to refresh user data", error);
      }
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
    setMode(AppMode.LANDING);
    setActiveCourseId(null);
    setCurrentModuleIndex(0);
    setCurrentTopicIndex(0);
    setCurrentSlideIndex(0);
    setCurrentQuestionIndex(0);
    setScore(0);
    setUserProgress({});
    setLoginError(null);
  };

  // --- Profile Management ---
  const handleUpdateProfile = async (updates: { name: string; whatsapp: string; password?: string }) => {
    if (!user) return;
    await updateStudentProfile(user.email, {
        name: updates.name,
        whatsappNumber: updates.whatsapp,
        password: updates.password
    });
    // Update local user state
    const updatedUser = { 
        ...user, 
        name: updates.name, 
        whatsappNumber: updates.whatsapp 
    };
    setUser(updatedUser);
    storeSession(updatedUser, !!localStorage.getItem('analytics_masters_user'));
  };

  const handleDeleteAccount = async () => {
    if (!user) return;
    await deleteStudent(user.id);
    handleLogout();
  };

  // --- Certificate Logic ---
  const handleCertificateRequest = async (details: { name: string, email: string, whatsapp: string, proofFile: File }) => {
      await submitCertificateRequest(details);
      // Wait a moment before updating UI state if needed
      await new Promise(resolve => setTimeout(resolve, 1500)); 
      setIsCertificateModalOpen(false);
      setShowCompletionCelebration(false);
      setMode(AppMode.DASHBOARD);
  };

  const handleDeclineCertificate = async () => {
      if (user) {
          await declineCertificateRequest(user.email);
      }
      setShowCompletionCelebration(false);
      setMode(AppMode.DASHBOARD);
  };

  // --- Mega Quiz Logic ---
  const handleStartMegaQuiz = (quizId: string) => {
      const selectedQuiz = megaQuizzes.find(q => q.id === quizId);
      if (!selectedQuiz) return;

      const questionsForQuiz = questions.filter(q => q.megaQuizId === quizId || (q.category === QuestionCategory.MEGA_QUIZ && !q.megaQuizId));
      
      if (questionsForQuiz.length === 0) {
          alert("This quiz has no questions yet.");
          return;
      }
      
      setActiveQuizQuestions(questionsForQuiz);
      setPracticeModeState('MEGA_QUIZ_INTRO');
  };

  const startMegaQuizSession = () => {
      setCurrentQuestionIndex(0);
      setScore(0);
      setPracticeModeState('MEGA_QUIZ');
  };

  // --- RENDERERS ---

  const renderPracticeMenu = () => (
      <div className="max-w-4xl mx-auto p-6 md:p-12">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Practice Mode</h1>
          <p className="text-slate-500 mb-8">Choose how you want to test your knowledge.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6 hover:shadow-lg transition-all cursor-pointer border-l-4 border-amber-500 group" onClick={() => setPracticeModeState('MEGA_QUIZ_LIST')}>
                  <div className="flex justify-between items-start mb-4">
                      <div className="bg-amber-100 dark:bg-amber-900/30 p-3 rounded-xl text-amber-600 group-hover:scale-110 transition-transform">
                          <Icons.Beaker className="w-8 h-8"/>
                      </div>
                      <Badge color="yellow">High Challenge</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">Mega Quizzes</h3>
                  <p className="text-slate-500 text-sm mb-4">Select from a list of comprehensive assessments covering multiple topics.</p>
              </Card>

              <Card className="p-6 hover:shadow-lg transition-all cursor-pointer border-l-4 border-blue-500 group" onClick={() => {
                  const mix = questions.filter(q => q.category !== QuestionCategory.MEGA_QUIZ).sort(() => 0.5 - Math.random()).slice(0, 10);
                  setActiveQuizQuestions(mix);
                  setCurrentQuestionIndex(0);
                  setScore(0);
                  setPracticeModeState('RANDOM');
              }}>
                  <div className="flex justify-between items-start mb-4">
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl text-blue-600 group-hover:scale-110 transition-transform">
                          <Icons.CheckCircle className="w-8 h-8"/>
                      </div>
                      <Badge color="blue">Flexible</Badge>
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">Quick Mix</h3>
                  <p className="text-slate-500 text-sm mb-4">A random selection of 10 questions from various modules to keep you sharp.</p>
              </Card>
          </div>
      </div>
  );

  const renderQuizSession = (quizQuestions: Question[], isPostModule: boolean = false) => {
      const question = quizQuestions[currentQuestionIndex];
      const dataset = question?.datasetId ? datasets.find(d => d.id === question.datasetId) : undefined;
      
      return (
          <div className="flex flex-col h-full w-full">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-between items-center shrink-0">
              <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                  {isPostModule ? `Assessment: ${activeModule?.title}` : (practiceModeState === 'MEGA_QUIZ' ? 'Mega Quiz' : 'Practice Session')}
              </h2>
              <div className="flex items-center space-x-4">
                 <div className="bg-primary-50 dark:bg-primary-900/20 px-3 py-1 rounded-full text-sm font-medium text-primary-700 dark:text-primary-300">
                   Score: {score}
                 </div>
                 <div className="w-32 hidden sm:block">
                   <ProgressBar current={currentQuestionIndex + 1} total={quizQuestions.length} label="Progress" />
                 </div>
              </div>
            </div>
            <div className="flex-1 overflow-hidden bg-slate-50 dark:bg-slate-900">
              {currentQuestionIndex < quizQuestions.length && question ? (
                <QuizSession 
                  question={question}
                  dataset={dataset}
                  onAnswerSubmit={(isCorrect) => {
                     if (isCorrect) setScore(s => s + 10);
                  }}
                  onNextQuestion={() => setCurrentQuestionIndex(prev => prev + 1)}
                  isLastQuestion={currentQuestionIndex === quizQuestions.length - 1}
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in">
                  <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full flex items-center justify-center mb-6">
                    <Icons.CheckCircle className="w-10 h-10" />
                  </div>
                  <h2 className="text-3xl font-bold mb-2 text-slate-900 dark:text-white">
                      {isPostModule ? 'Assessment Complete' : 'Session Complete!'}
                  </h2>
                  <p className="text-slate-500 mb-8">You scored {score} points.</p>
                  
                  {isPostModule ? (
                      <Button onClick={() => {
                          setIsPostModuleAssessment(false);
                          completeModule(); 
                      }}>
                          Complete Module
                      </Button>
                  ) : (
                      <div className="flex gap-3">
                          <Button variant="secondary" onClick={() => setPracticeModeState('MENU')}>Back to Menu</Button>
                          <Button onClick={() => { setCurrentQuestionIndex(0); setScore(0); }}>Retry</Button>
                      </div>
                  )}
                </div>
              )}
            </div>
          </div>
      );
  };

  const renderContent = () => {
    // Initial loading state while checking session
    if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
           <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      );
    }

    switch (mode) {
      case AppMode.ADMIN:
        // Only allow Teacher/Chief Admin here
        if (user?.role !== UserRole.TEACHER) return null;
        return (
          <div className="flex flex-col h-full bg-slate-50 dark:bg-slate-900 overflow-hidden">
             <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-2 flex justify-end gap-2">
                 <Button size="sm" variant="ghost" onClick={() => setMode(AppMode.EDITOR)}>Content Editor</Button>
                 <Button size="sm" variant="ghost" onClick={() => setMode(AppMode.ADMIN)} className="bg-slate-100 dark:bg-slate-700">Verifications & Team</Button>
             </div>
             <PaymentVerificationDashboard />
          </div>
        );

      case AppMode.DASHBOARD:
        if (!user) return null;
        return (
            <StudentDashboard 
                user={user}
                courses={courses}
                onSelectCourse={(courseId) => {
                    setActiveCourseId(courseId);
                    setMode(AppMode.LEARNING);
                    setCurrentModuleIndex(0);
                    setCurrentTopicIndex(0);
                    setCurrentSlideIndex(0);
                }}
                onRefresh={handleRefreshUserData}
            />
        );

      case AppMode.LEARNING:
        if (isPostModuleAssessment) {
            return renderQuizSession(activeQuizQuestions, true);
        }

        if (!activeSlide) {
            return <div className="p-8 text-center text-slate-500">No content available for this module.</div>;
        }

        return (
          <div className="flex flex-col h-full w-full">
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-between items-center shrink-0">
              <div>
                 <h2 className="text-xl font-bold text-slate-800 dark:text-white truncate max-w-[200px] sm:max-w-md">{activeModule?.title}</h2>
                 <p className="text-xs text-slate-500 hidden sm:block">{activeCourse?.title} - {activeTopic?.title}</p>
              </div>
              <div className="w-1/3 hidden sm:block">
                 <ProgressBar current={currentSlideIndex + 1} total={totalModuleSlides} label="Topic Progress" />
              </div>
            </div>
            <div className="flex-1 overflow-hidden bg-slate-50 dark:bg-slate-900 relative">
               <SlideViewer 
                 slide={activeSlide}
                 topicTitle={activeTopic?.title || ''}
                 onNext={handleNextSlide}
                 onPrev={handlePrevSlide}
                 hasPrev={hasPrev}
                 hasNext={true} 
                 chapterProgressStr={`Slide ${currentSlideIndex + 1} of ${activeTopic?.slides.length}`}
               />
               
               {interstitialQuestionId && (
                   <MidModuleQuestionInterstitial 
                       question={questions.find(q => q.id === interstitialQuestionId)!}
                       dataset={questions.find(q => q.id === interstitialQuestionId)?.datasetId ? datasets.find(d => d.id === questions.find(q => q.id === interstitialQuestionId)?.datasetId) : undefined}
                       onComplete={() => setInterstitialQuestionId(null)}
                       onSkip={() => setInterstitialQuestionId(null)}
                   />
               )}
            </div>
          </div>
        );

      case AppMode.REVISION:
          if (!user) return null;
          return <RevisionView courses={courses} enrolledCourseIds={user.enrolledCourseIds} />;

      case AppMode.CERTIFICATES:
          if (!user) return null;
          return <MyCertificates user={user} />;

      case AppMode.SETTINGS:
          if (!user) return null;
          return (
            <SettingsPage 
                user={user} 
                onUpdateProfile={handleUpdateProfile} 
                onDeleteAccount={handleDeleteAccount}
                onBack={handleBack}
            />
          );

      case AppMode.TEST:
        if (!user) return null;
        if (practiceModeState === 'MENU') return renderPracticeMenu();
        if (practiceModeState === 'MEGA_QUIZ_LIST') {
            return <MegaQuizList 
                megaQuizzes={megaQuizzes} 
                courses={courses}
                user={user}
                onStartQuiz={handleStartMegaQuiz} 
                onBack={() => setPracticeModeState('MENU')} 
            />;
        }
        if (practiceModeState === 'MEGA_QUIZ_INTRO') {
            return <MegaQuizIntro questionCount={activeQuizQuestions.length} onStart={startMegaQuizSession} onCancel={() => setPracticeModeState('MEGA_QUIZ_LIST')} />;
        }
        return renderQuizSession(activeQuizQuestions);

      case AppMode.EDITOR:
        // Allow Teacher OR Editor
        if (user?.role !== UserRole.TEACHER && user?.role !== UserRole.EDITOR) return null;

        return (
          <div className="flex flex-col h-full w-full overflow-hidden bg-slate-50 dark:bg-slate-900">
             <div className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-2 flex justify-end gap-2 shrink-0">
                 <Button size="sm" variant="ghost" onClick={() => setMode(AppMode.EDITOR)} className="bg-slate-100 dark:bg-slate-700">Content Editor</Button>
                 {user?.role === UserRole.TEACHER && (
                     <Button size="sm" variant="ghost" onClick={() => setMode(AppMode.ADMIN)}>Verifications</Button>
                 )}
             </div>
             <EditorDashboard 
                courses={courses}
                questions={questions}
                datasets={datasets}
                onUpdateCourses={setCourses}
                onUpdateQuestions={setQuestions}
             />
          </div>
        );

      case AppMode.PUBLIC_COURSES:
          return (
              <PublicCourseCatalog 
                  courses={courses} 
                  onBack={() => setMode(AppMode.LANDING)}
                  onLoginRequest={() => setMode(AppMode.LOGIN)} 
              />
          );
        
      default:
        return null;
    }
  };

  if (isLoading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900">
           <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-500 border-t-transparent"></div>
        </div>
      );
  }

  // --- ORDER MATTERS: Specific Modes Check BEFORE User Check ---

  if (mode === AppMode.LANDING) {
      return <LandingPage 
        onLogin={() => { setLoginError(null); setMode(AppMode.LOGIN); }} 
        onAdminLogin={() => { setLoginError(null); setMode(AppMode.ADMIN_LOGIN); }} 
        onCheckCourses={() => setMode(AppMode.PUBLIC_COURSES)}
      />;
  }

  if (mode === AppMode.PUBLIC_COURSES) {
      return (
          <PublicCourseCatalog 
              courses={courses} 
              onBack={() => setMode(AppMode.LANDING)}
              onLoginRequest={() => setMode(AppMode.LOGIN)} 
          />
      );
  }

  if (mode === AppMode.LOGIN) {
      return <LoginPage onLoginSubmit={handleStudentLogin} onRegisterClick={() => setMode(AppMode.REGISTER)} onBack={() => setMode(AppMode.LANDING)} isLoading={isLoading} error={loginError} />;
  }

  if (mode === AppMode.ADMIN_LOGIN) {
      return <AdminLoginPage onLoginSubmit={handleAdminLogin} onBack={() => setMode(AppMode.LANDING)} isLoading={isLoading} error={loginError} />;
  }

  if (mode === AppMode.REGISTER) {
      return <RegistrationPage courses={courses} onSubmitRegistration={handleRegistration} onBack={() => setMode(AppMode.LOGIN)} isLoading={isLoading} />;
  }

  // --- User Check ---
  if (!user) {
      // Fallback for any other state if user is missing
      return <LandingPage 
        onLogin={() => setMode(AppMode.LOGIN)} 
        onAdminLogin={() => setMode(AppMode.ADMIN_LOGIN)} 
        onCheckCourses={() => setMode(AppMode.PUBLIC_COURSES)}
      />;
  }

  if (mode === AppMode.PENDING) {
      const pendingCourse = courses.find(c => c.id === user?.currentCourseId);
      return <PendingPage onLogout={handleLogout} user={user} courseName={pendingCourse?.title} />;
  }

  if (mode === AppMode.ENROLL) {
     return <CourseSelectionPage 
        courses={courses} 
        onSubmitRequest={handleEnrollmentRequest} 
        onLogout={handleLogout} 
     />;
  }

  return (
    <div className={`h-full flex ${darkMode ? 'dark' : ''}`}>
      
      <SidebarDrawer 
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        user={user}
        currentMode={mode}
        onNavigate={(m) => {
            if (m === AppMode.ADMIN && user.role !== UserRole.TEACHER) {
                alert("Restricted Access: Chief Editor only.");
                return;
            }
            if (m === AppMode.EDITOR && user.role !== UserRole.TEACHER && user.role !== UserRole.EDITOR) {
                alert("Restricted Access: Editors only.");
                return;
            }
            setMode(m);
            if (m === AppMode.TEST) setPracticeModeState('MENU');
        }}
        onLogout={handleLogout}
        onOpenProgress={() => setIsProgressModalOpen(true)}
        
        activeCourseModules={activeCourse?.modules}
        completedModuleIds={completedModuleIds}
        currentModuleId={activeModule?.id}
        onSelectModule={handleSelectModuleFromSidebar}
        
        currentTheme={theme}
        onThemeChange={setTheme}
      />

      {activeModule && currentModuleProgress && (
          <ProgressModal 
              isOpen={isProgressModalOpen}
              onClose={() => setIsProgressModalOpen(false)}
              module={activeModule}
              progress={currentModuleProgress}
              onNavigateToSlide={(sIdx, tIdx) => {
                  setCurrentTopicIndex(tIdx);
                  setCurrentSlideIndex(sIdx);
                  setIsProgressModalOpen(false);
              }}
              onStartPractice={() => {
                  setMode(AppMode.TEST);
                  setPracticeModeState('MENU');
                  setIsProgressModalOpen(false);
              }}
          />
      )}

      {user && (
          <CertificateRequestModal 
              isOpen={isCertificateModalOpen}
              onClose={() => setIsCertificateModalOpen(false)}
              user={user}
              onSubmit={handleCertificateRequest}
          />
      )}

      {showCompletionCelebration && activeModule && currentModuleProgress && (
          <ModuleCompletionCelebration 
              moduleTitle={activeModule.title}
              timeSpentSeconds={currentModuleProgress.totalStudySeconds}
              onClose={() => setShowCompletionCelebration(false)}
              onReview={() => setShowCompletionCelebration(false)}
              onNextModule={handleNextModule}
              isLastModule={!activeCourse || currentModuleIndex >= activeCourse.modules.length - 1}
              onRequestCertificate={() => setIsCertificateModalOpen(true)}
              onDeclineCertificate={handleDeclineCertificate}
              certificatePrice={certPrice}
          />
      )}
      
      <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <div className="md:hidden h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between px-4 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <button onClick={() => setIsDrawerOpen(true)} className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
              <Icons.Menu className="w-6 h-6" />
            </button>
            {shouldShowBackButton() && (
                <button onClick={handleBack} className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                    <Icons.ArrowLeft className="w-6 h-6" />
                </button>
            )}
            <h2 className="font-bold text-slate-900 dark:text-white truncate">Analytics Masters</h2>
          </div>
          <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full text-slate-500">
             {darkMode ? <Icons.Sun className="w-5 h-5"/> : <Icons.Moon className="w-5 h-5"/>}
          </button>
        </div>
        
        <div className="hidden md:flex h-16 bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 items-center justify-between px-6 sticky top-0 z-30">
           <div className="flex items-center gap-4">
              <button onClick={() => setIsDrawerOpen(true)} className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                 <Icons.Menu className="w-6 h-6" />
              </button>
              {shouldShowBackButton() && (
                  <button onClick={handleBack} className="p-2 -ml-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors group flex items-center gap-2">
                      <Icons.ArrowLeft className="w-6 h-6 group-hover:text-slate-800 dark:group-hover:text-white" />
                      <span className="text-sm font-medium">Back</span>
                  </button>
              )}
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 capitalize border-l border-slate-200 dark:border-slate-700 pl-4">
                {mode === AppMode.LEARNING ? 'Learning Modules' : mode === AppMode.TEST ? 'Practice Mode' : mode === AppMode.REVISION ? 'Quick Revision' : mode === AppMode.ADMIN ? 'Admin Dashboard' : mode === AppMode.DASHBOARD ? 'Student Dashboard' : mode === AppMode.CERTIFICATES ? 'My Certificates' : mode === AppMode.SETTINGS ? 'Settings' : 'Content Editor'}
              </span>
           </div>
           
           <div className="flex items-center gap-3">
              {mode === AppMode.LEARNING && activeModule && !isPostModuleAssessment && (
                   <TopRightStarIndicator 
                      completedTopicsCount={completedTopicsCount}
                      totalTopicsCount={activeModule.topics.length}
                      progressPercentage={moduleProgressPercent}
                   />
              )}
              <button onClick={() => setDarkMode(!darkMode)} className="p-2 rounded-full text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700">
                {darkMode ? <Icons.Sun className="w-5 h-5"/> : <Icons.Moon className="w-5 h-5"/>}
              </button>
              <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center font-bold text-xs border border-primary-200">
                 {user.name.charAt(0)}
              </div>
           </div>
        </div>

        <main className="flex-1 overflow-hidden relative">
           {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
