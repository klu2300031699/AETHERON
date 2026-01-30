import { useState, useRef, useEffect } from 'react';
import './Header.css';

const Header = ({ onCoursesClick, onHomeClick, onTTCommunityClick, onAboutClick, onSignUpClick, onLogout, user, currentPage, onAdminDashboardClick, onMyLearningClick, onSearch }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [showResourcesDropdown, setShowResourcesDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dropdownRef = useRef(null);
  const resourcesDropdownRef = useRef(null);

  const handleSearch = () => {
    if (searchQuery.trim() && onSearch) {
      onSearch(searchQuery.trim());
      setSearchQuery('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  useEffect(() => {
    console.log('Header component - user:', user);
    console.log('Header component - user.role:', user?.role);
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
      if (resourcesDropdownRef.current && !resourcesDropdownRef.current.contains(event.target)) {
        setShowResourcesDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);
  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <div className="logo-block" onClick={onHomeClick} style={{ cursor: 'pointer' }}>
            <img src="/logo.jpg" alt="Logo" className="logo-image" />
            <div className="logo-text-wrapper">
              <div className="logo">
                <span className="logo-part logo-orange">Teachy</span>
                <span className="logo-part logo-violet">Techie</span>
              </div>
              <div className="logo-tagline">Core. Code. Career. </div>
            </div>
          </div>
          
          <nav className="nav">
            <a 
              href="#home" 
              className={`nav-link ${currentPage === 'home' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); onHomeClick && onHomeClick(); }}
            >
              Home
            </a>
            <a 
              href="#about" 
              className={`nav-link ${currentPage === 'about' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); onAboutClick && onAboutClick(); }}
            >
              About Us
            </a>
            <a 
              href="#courses" 
              className={`nav-link ${currentPage === 'courses' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); onCoursesClick && onCoursesClick(); }}
            >
              Courses
            </a>
            <a 
              href="#learning" 
              className={`nav-link ${currentPage === 'my-learning' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); onMyLearningClick && onMyLearningClick(); }}
            >
              My Learning
            </a>
            <div className="resources-dropdown" ref={resourcesDropdownRef}>
              <button 
                className="nav-link resources-btn"
                onClick={() => setShowResourcesDropdown(!showResourcesDropdown)}
              >
                Resources
                <svg className="dropdown-icon-small" width="10" height="10" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showResourcesDropdown && (
                <div className="resources-dropdown-menu">
                  <button className="resources-dropdown-item" onClick={() => { /* Add Book handler */ setShowResourcesDropdown(false); }}>
                    Books
                  </button>
                  <button className="resources-dropdown-item" onClick={() => { /* Add Projects handler */ setShowResourcesDropdown(false); }}>
                    Projects
                  </button>
                  <button className="resources-dropdown-item" onClick={() => { /* Add Online Exam handler */ setShowResourcesDropdown(false); }}>
                    Online Exams
                  </button>
                </div>
              )}
            </div>
            <a 
              href="#ttcommunity" 
              className={`nav-link ${currentPage === 'ttcommunity' ? 'active' : ''}`}
              onClick={(e) => { e.preventDefault(); onTTCommunityClick && onTTCommunityClick(); }}
            >
              TT Community
            </a>
            {user && user.role === 'admin' && (
              <a 
                href="#admin" 
                className={`nav-link ${currentPage === 'admin' ? 'active' : ''}`}
                onClick={(e) => { e.preventDefault(); onAdminDashboardClick && onAdminDashboardClick(); }}
              >
                Admin 
              </a>
            )}
            
          </nav>
          
          {/* Search bar for non-admin users and guests */}
          {(!user || user.role !== 'admin') && (
            <div className="header-search-container">
              <input 
                type="text" 
                className="header-search-input" 
                placeholder="Courses Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button className="header-search-btn" onClick={handleSearch}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19 19L14.65 14.65" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          )}
          
          {user ? (
            <div className="user-menu" ref={dropdownRef}>
              <button 
                className="user-btn" 
                onClick={() => setShowDropdown(!showDropdown)}
              >
                <span className="user-email">
                  {user.firstName ? user.firstName : (user.email || user.mobileNumber)}
                </span>
                <svg className="dropdown-icon" width="12" height="12" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M2.5 4.5L6 8L9.5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {showDropdown && (
                <div className="dropdown-menu">
                   <button className="dropdown-item profile-item" onClick={() => { /* Add profile handler */ setShowDropdown(false); }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M8 8C10.21 8 12 6.21 12 4C12 1.79 10.21 0 8 0C5.79 0 4 1.79 4 4C4 6.21 5.79 8 8 8Z" fill="currentColor"/>
                      <path d="M8 10C4.13 10 1 11.57 1 13.5V16H15V13.5C15 11.57 11.87 10 8 10Z" fill="currentColor"/>
                    </svg>
                    Profile
                  </button>
                  <button className="dropdown-item" onClick={() => { onMyLearningClick && onMyLearningClick(); setShowDropdown(false); }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M2 2H5.5C6.16304 2 6.79893 2.26339 7.26777 2.73223C7.73661 3.20107 8 3.83696 8 4.5V14C8 13.4696 7.78929 12.9609 7.41421 12.5858C7.03914 12.2107 6.53043 12 6 12H2V2Z" fill="currentColor"/>
                      <path d="M14 2H10.5C9.83696 2 9.20107 2.26339 8.73223 2.73223C8.26339 3.20107 8 3.83696 8 4.5V14C8 13.4696 8.21071 12.9609 8.58579 12.5858C8.96086 12.2107 9.46957 12 10 12H14V2Z" fill="currentColor"/>
                    </svg>
                    My Learning
                  </button>
                  <button className="dropdown-item logout-btn" onClick={() => { onLogout(); setShowDropdown(false); }}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M6 14H3.33333C2.97971 14 2.64057 13.8595 2.39052 13.6095C2.14048 13.3594 2 13.0203 2 12.6667V3.33333C2 2.97971 2.14048 2.64057 2.39052 2.39052C2.64057 2.14048 2.97971 2 3.33333 2H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M10.6667 11.3333L14 8L10.6667 4.66667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button className="signup-btn" onClick={onSignUpClick}>Sign In</button>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
