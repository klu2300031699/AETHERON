import { useState, useEffect } from 'react';
import ChatWidget from './components/ChatWidget';
import Header from './components/Header';
import MyLearning from './components/MyLearning';
import Hero from './components/Hero';
import Courses from './components/Courses';
import CoursesPage from './components/CoursesPage';
import CourseDetailPage from './components/CourseDetailPage';
import CourseLearnPage from './components/CourseLearnPage';
import TTCommunity from './components/TTCommunity';
import AboutUs from './components/AboutUs';
import FAQ from './components/FAQ';
import TermsAndConditions from './components/TermsAndConditions';
import PrivacyPolicy from './components/PrivacyPolicy';
import Footer from './components/Footer';
import SignUp from './components/SignUp';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import SecurityProtection from './components/SecurityProtection';
import { NetworkStatusBanner } from './utils/networkStatus';
import API_BASE_URL from './config';
import './App.css'

function App() {
  // Initialize navigation state from sessionStorage
  const getInitialNavState = () => {
    try {
      const savedNavState = sessionStorage.getItem('navState');
      if (savedNavState) {
        return JSON.parse(savedNavState);
      }
    } catch (e) {
      console.error('Error reading navigation state:', e);
    }
    return {
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null
    };
  };

  const initialNavState = getInitialNavState();

  const [showCoursesPage, setShowCoursesPage] = useState(initialNavState.showCoursesPage);
  const [showTTCommunityPage, setShowTTCommunityPage] = useState(initialNavState.showTTCommunityPage);
  const [showAboutPage, setShowAboutPage] = useState(initialNavState.showAboutPage);
  const [showAdminDashboard, setShowAdminDashboard] = useState(initialNavState.showAdminDashboard);
  const [showMyLearning, setShowMyLearning] = useState(initialNavState.showMyLearning);
  const [showFAQPage, setShowFAQPage] = useState(initialNavState.showFAQPage);
  const [showTermsPage, setShowTermsPage] = useState(initialNavState.showTermsPage);
  const [showPrivacyPage, setShowPrivacyPage] = useState(initialNavState.showPrivacyPage);
  const [selectedCategory, setSelectedCategory] = useState(initialNavState.selectedCategory);
  const [selectedCourse, setSelectedCourse] = useState(initialNavState.selectedCourse);
  const [showCourseDetail, setShowCourseDetail] = useState(initialNavState.showCourseDetail);
  const [showCourseLearn, setShowCourseLearn] = useState(initialNavState.showCourseLearn);
  const [learningCourse, setLearningCourse] = useState(initialNavState.learningCourse);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSignUp, setShowSignUp] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(false);

  // Check for active session on component mount
  useEffect(() => {
    const checkSession = async () => {
      try {
        // First, try to get user from sessionStorage - this is our primary source of truth
        const storedUser = sessionStorage.getItem('currentUser');
        if (storedUser) {
          try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            console.log('User restored from sessionStorage:', parsedUser);
          } catch (parseError) {
            console.error('Failed to parse stored user:', parseError);
            sessionStorage.removeItem('currentUser');
          }
        }

        // Then verify with backend session (optional, non-blocking)
        // This runs in background and doesn't block app loading
        if (storedUser) {
          try {
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout for session check

            const response = await fetch(`${API_BASE_URL}/api/users/session`, {
              method: 'GET',
              credentials: 'include',
              mode: 'cors',
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
              },
              signal: controller.signal
            });

            clearTimeout(timeoutId);

            if (response.ok) {
              const userData = await response.json();
              const userToSet = {
                firstName: userData.firstName,
                email: userData.email,
                mobileNumber: userData.mobileNumber,
                role: userData.role || 'user',
                id: userData.id
              };
              setUser(userToSet);
              // Update sessionStorage with fresh session data
              sessionStorage.setItem('currentUser', JSON.stringify(userToSet));
              console.log('Session verified with backend');
            } else {
              // Backend session expired - sessionStorage user is still valid for read-only
              console.log('Backend session expired - using sessionStorage');
            }
          } catch (sessionError) {
            // Session check failed - silently fail, sessionStorage user still valid
            if (sessionError.name === 'AbortError') {
              console.log('Session check timeout - continuing with sessionStorage');
            } else {
              console.log('Session check failed - continuing with sessionStorage');
            }
          }
        }
      } catch (error) {
        console.error('Session initialization error:', error);
      } finally {
        setIsCheckingSession(false);
      }
    };

    checkSession();
  }, []);

  // Save navigation state to sessionStorage whenever it changes
  useEffect(() => {
    const navState = {
      showCoursesPage,
      showTTCommunityPage,
      showAboutPage,
      showAdminDashboard,
      showMyLearning,
      showCourseDetail,
      showCourseLearn,
      showFAQPage,
      showTermsPage,
      showPrivacyPage,
      selectedCategory,
      selectedCourse,
      learningCourse
    };
    sessionStorage.setItem('navState', JSON.stringify(navState));
  }, [showCoursesPage, showTTCommunityPage, showAboutPage, showAdminDashboard, showMyLearning, showCourseDetail, showCourseLearn, showFAQPage, showTermsPage, showPrivacyPage, selectedCategory, selectedCourse, learningCourse]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = (event) => {
      if (event.state) {
        const state = event.state;
        // Restore the previous page state from browser history
        setShowCoursesPage(state.showCoursesPage || false);
        setShowTTCommunityPage(state.showTTCommunityPage || false);
        setShowAboutPage(state.showAboutPage || false);
        setShowAdminDashboard(state.showAdminDashboard || false);
        setShowMyLearning(state.showMyLearning || false);
        setShowCourseDetail(state.showCourseDetail || false);
        setShowCourseLearn(state.showCourseLearn || false);
        setShowFAQPage(state.showFAQPage || false);
        setShowTermsPage(state.showTermsPage || false);
        setShowPrivacyPage(state.showPrivacyPage || false);
        setSelectedCategory(state.selectedCategory || null);
        setSelectedCourse(state.selectedCourse || null);
        setLearningCourse(state.learningCourse || null);
        setSearchQuery(state.searchQuery || '');
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };

    // Listen for browser back/forward button clicks
    window.addEventListener('popstate', handlePopState);

    // Set initial state if not already set
    if (!window.history.state) {
      const initialState = {
        showCoursesPage: false,
        showTTCommunityPage: false,
        showAboutPage: false,
        showAdminDashboard: false,
        showMyLearning: false,
        showCourseDetail: false,
        showCourseLearn: false,
        showFAQPage: false,
        showTermsPage: false,
        showPrivacyPage: false,
        selectedCategory: null,
        selectedCourse: null,
        learningCourse: null,
        searchQuery: '',
        page: 'home'
      };
      window.history.replaceState(initialState, '', window.location.pathname);
    }

    // Cleanup
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  const handleCoursesClick = () => {
    const newState = {
      showCoursesPage: true,
      showTTCommunityPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'courses'
    };
    window.history.pushState(newState, '', '#courses');
    setShowCoursesPage(true);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowCourseLearn(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    setLearningCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHomeClick = () => {
    const newState = {
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showMyLearning: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'home'
    };
    window.history.pushState(newState, '', '#home');
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowCourseDetail(false);
    setShowCourseLearn(false);
    setShowMyLearning(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    setLearningCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTTCommunityClick = () => {
    const newState = {
      showTTCommunityPage: true,
      showCoursesPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'ttcommunity'
    };
    window.history.pushState(newState, '', '#ttcommunity');
    setShowTTCommunityPage(true);
    setShowCoursesPage(false);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowCourseLearn(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    setLearningCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAboutClick = () => {
    const newState = {
      showAboutPage: true,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'about'
    };
    window.history.pushState(newState, '', '#about');
    setShowAboutPage(true);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFAQClick = () => {
    const newState = {
      showFAQPage: true,
      showAboutPage: false,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'faq'
    };
    window.history.pushState(newState, '', '#faq');
    setShowFAQPage(true);
    setShowAboutPage(false);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTermsClick = () => {
    const newState = {
      showTermsPage: true,
      showFAQPage: false,
      showAboutPage: false,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'terms'
    };
    window.history.pushState(newState, '', '#terms');
    setShowTermsPage(true);
    setShowFAQPage(false);
    setShowAboutPage(false);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrivacyClick = () => {
    const newState = {
      showPrivacyPage: true,
      showTermsPage: false,
      showFAQPage: false,
      showAboutPage: false,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'privacy'
    };
    window.history.pushState(newState, '', '#privacy');
    setShowPrivacyPage(true);
    setShowTermsPage(false);
    setShowFAQPage(false);
    setShowAboutPage(false);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminDashboardClick = () => {
    const newState = {
      showAdminDashboard: true,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAboutPage: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'admin'
    };
    window.history.pushState(newState, '', '#admin');
    setShowAdminDashboard(true);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowCourseLearn(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    setLearningCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMyLearningClick = () => {
    const newState = {
      showMyLearning: true,
      showAdminDashboard: false,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAboutPage: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'mylearning'
    };
    window.history.pushState(newState, '', '#mylearning');
    setShowMyLearning(true);
    setShowAdminDashboard(false);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowCourseDetail(false);
    setShowCourseLearn(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    setLearningCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleContinueLearning = (course) => {
    const newState = {
      learningCourse: course,
      showCourseLearn: true,
      showMyLearning: false,
      showAdminDashboard: false,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAboutPage: false,
      showCourseDetail: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      searchQuery: '',
      page: 'course-learn'
    };
    window.history.pushState(newState, '', `#learn/${course.id}`);
    setLearningCourse(course);
    setShowCourseLearn(true);
    setShowMyLearning(false);
    setShowAdminDashboard(false);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowCourseDetail(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackFromLearn = () => {
    setShowCourseLearn(false);
    setShowMyLearning(true);
    setLearningCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategoryClick = (category) => {
    const newState = {
      showCoursesPage: true,
      showTTCommunityPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: category,
      selectedCourse: null,
      learningCourse: null,
      searchQuery: '',
      page: 'courses'
    };
    window.history.pushState(newState, '', `#courses/${category}`);
    setShowCoursesPage(true);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(category);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleCourseClick = (course) => {
    const newState = {
      selectedCourse: course,
      showCourseDetail: true,
      showCoursesPage: false,
      showTTCommunityPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      learningCourse: null,
      searchQuery: '',
      page: 'course-detail'
    };
    window.history.pushState(newState, '', `#course/${course.id}`);
    setSelectedCourse(course);
    setShowCourseDetail(true);
    setShowCoursesPage(false);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCourses = () => {
    setShowCourseDetail(false);
    setShowCoursesPage(true);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearch = (query) => {
    const newState = {
      searchQuery: query,
      showCoursesPage: true,
      showTTCommunityPage: false,
      showAboutPage: false,
      showAdminDashboard: false,
      showMyLearning: false,
      showCourseDetail: false,
      showCourseLearn: false,
      showFAQPage: false,
      showTermsPage: false,
      showPrivacyPage: false,
      selectedCategory: null,
      selectedCourse: null,
      learningCourse: null,
      page: 'search'
    };
    window.history.pushState(newState, '', `#search?q=${encodeURIComponent(query)}`);
    setSearchQuery(query);
    setShowCoursesPage(true);
    setShowTTCommunityPage(false);
    setShowAboutPage(false);
    setShowAdminDashboard(false);
    setShowMyLearning(false);
    setShowCourseDetail(false);
    setShowFAQPage(false);
    setShowTermsPage(false);
    setShowPrivacyPage(false);
    setSelectedCategory(null);
    setSelectedCourse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };


  // Open Login modal from header
  const handleSignInClick = () => {
    setShowLogin(true);
    setShowSignUp(false);
  };

  // Open SignUp modal from Login
  const handleCreateAccountClick = () => {
    setShowSignUp(true);
    setShowLogin(false);
  };

  // Open Login modal from SignUp
  const handleLoginClick = () => {
    setShowLogin(true);
    setShowSignUp(false);
  };

  const handleCloseAuth = () => {
    setShowSignUp(false);
    setShowLogin(false);
  };

  const handleLogin = (userData) => {
    console.log('handleLogin received userData:', userData);
    // userData may be a string (email) or an object (from Login.jsx)
    if (typeof userData === 'object' && userData !== null) {
      const userToSet = {
        firstName: userData.firstName,
        email: userData.email,
        mobileNumber: userData.mobileNumber,
        role: userData.role || 'user',
        id: userData.id
      };
      console.log('Setting user state to:', userToSet);
      setUser(userToSet);
      // Persist user data to sessionStorage
      sessionStorage.setItem('currentUser', JSON.stringify(userToSet));
    } else {
      const userToSet = { email: userData };
      setUser(userToSet);
      sessionStorage.setItem('currentUser', JSON.stringify(userToSet));
    }
    setShowLogin(false);
  };

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/users/logout`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
    // Clear user from state and sessionStorage
    setUser(null);
    sessionStorage.removeItem('currentUser');
  };

  const handleRegister = (userData) => {
    const userToSet = {
      firstName: userData.firstName,
      email: userData.email,
      mobileNumber: userData.mobileNumber,
      role: userData.role || 'user',
      id: userData.id
    };
    setUser(userToSet);
    // Persist user data to sessionStorage
    sessionStorage.setItem('currentUser', JSON.stringify(userToSet));
    setShowSignUp(false);
  };

  // Make handleCategoryClick globally accessible for footer links
  useEffect(() => {
    window.handleCategoryClick = handleCategoryClick;
    return () => { window.handleCategoryClick = undefined; };
  }, []);

  // Make navigation handlers globally accessible for footer quick links
  useEffect(() => {
    window.handleHomeClick = handleHomeClick;
    window.handleCoursesClick = handleCoursesClick;
    window.handleTTCommunityClick = handleTTCommunityClick;
    window.handleAboutClick = handleAboutClick;
    window.handleMyLearningClick = handleMyLearningClick;
    window.handleFAQClick = handleFAQClick;
    window.handleTermsClick = handleTermsClick;
    window.handlePrivacyClick = handlePrivacyClick;
    return () => {
      window.handleHomeClick = undefined;
      window.handleCoursesClick = undefined;
      window.handleTTCommunityClick = undefined;
      window.handleAboutClick = undefined;
      window.handleMyLearningClick = undefined;
      window.handleFAQClick = undefined;
      window.handleTermsClick = undefined;
      window.handlePrivacyClick = undefined;
    };
  });

  return (
    <div className="app">
      <NetworkStatusBanner />      <SecurityProtection>      {isCheckingSession ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontSize: '1.2rem', color: '#718096' }}>
          Loading...
        </div>
      ) : (
        <>
          {!showCourseLearn && (
            <Header
              onCoursesClick={handleCoursesClick}
              onHomeClick={handleHomeClick}
              onTTCommunityClick={handleTTCommunityClick}
              onAboutClick={handleAboutClick}
              onSignUpClick={handleSignInClick}
              onLogout={handleLogout}
              onAdminDashboardClick={handleAdminDashboardClick}
              onMyLearningClick={handleMyLearningClick}
              onSearch={handleSearch}
              user={user}
              currentPage={showCourseLearn ? 'my-learning' : showCourseDetail ? 'courses' : showCoursesPage ? 'courses' : showTTCommunityPage ? 'ttcommunity' : showAboutPage ? 'about' : showAdminDashboard ? 'admin' : showMyLearning ? 'my-learning' : 'home'}
            />
          )}
          {showAdminDashboard ? (
            <AdminDashboard user={user} />
          ) : showCourseLearn ? (
            <CourseLearnPage
              course={learningCourse}
              user={user}
              onBack={handleBackFromLearn}
            />
          ) : showMyLearning ? (
            <MyLearning
              user={user}
              onCourseClick={handleCourseClick}
              onContinueLearning={handleContinueLearning}
            />
          ) : showCourseDetail ? (
            <CourseDetailPage
              course={selectedCourse}
              onBack={handleBackToCourses}
              user={user}
              onMyLearningClick={handleMyLearningClick}
            />
          ) : showTTCommunityPage ? (
            <TTCommunity user={user} />
          ) : showAboutPage ? (
            <AboutUs onCoursesClick={handleCoursesClick} />
          ) : showFAQPage ? (
            <FAQ />
          ) : showTermsPage ? (
            <TermsAndConditions />
          ) : showPrivacyPage ? (
            <PrivacyPolicy />
          ) : !showCoursesPage ? (
            <>
              <Hero onSearch={handleSearch} />
              <Courses onCategoryClick={handleCategoryClick} />
            </>
          ) : (
            <CoursesPage
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              onClearSearch={handleClearSearch}
              onCourseClick={handleCourseClick}
              user={user}
              onContinueLearning={handleContinueLearning} />
          )}
          {!showCourseLearn && <Footer />}

          {showSignUp && (
            <SignUp
              onLoginClick={handleLoginClick}
              onClose={handleCloseAuth}
              onRegister={handleRegister}
            />
          )}

          {showLogin && (
            <Login
              onSignUpClick={handleCreateAccountClick}
              onClose={handleCloseAuth}
              onLogin={handleLogin}
            />
          )}
        </>
      )}
      </SecurityProtection>
      <ChatWidget />
    </div>
  );
}

export default App
