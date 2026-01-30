import { useState, useEffect } from 'react';
import './CourseDetailPage.css';
import API_BASE_URL from '../config';

const CourseDetailPage = ({ course, onBack, user, onMyLearningClick }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [enrollmentMessage, setEnrollmentMessage] = useState('');
  const [courseDetail, setCourseDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch course details from backend
  useEffect(() => {
    if (course && course.id) {
      fetchCourseDetail();
    }
  }, [course]);

  // Check if user is already enrolled
  useEffect(() => {
    if (user && user.id && course) {
      checkEnrollment();
    }
  }, [user, course]);

  const fetchCourseDetail = async () => {
    try {
      setLoading(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${API_BASE_URL}/api/course-details/course/${course.id}`, {
        credentials: 'include',
        mode: 'cors',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        // Parse JSON strings back to objects
        setCourseDetail({
          modules: JSON.parse(data.modules),
          reviews: JSON.parse(data.reviews),
          rating: data.rating,
          students: data.students,
          ratingDistribution: JSON.parse(data.ratingDistribution),
          overview: JSON.parse(data.overview)
        });
      } else {
        // Set default data if not found
        setCourseDetail({
          modules: [],
          reviews: [],
          rating: 0,
          students: '0',
          ratingDistribution: [],
          overview: {
            learn: ['Course details coming soon'],
            prerequisites: ['To be announced'],
            features: ['Details will be added']
          }
        });
      }
    } catch (error) {
      console.error('Error fetching course detail:', error);
      setCourseDetail({
        modules: [],
        reviews: [],
        rating: 0,
        students: '0',
        ratingDistribution: [],
        overview: {
          learn: ['Course details coming soon'],
          prerequisites: ['To be announced'],
          features: ['Details will be added']
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const checkEnrollment = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);
      
      const response = await fetch(`${API_BASE_URL}/api/enrollments/check/${user.id}/${course.id}`, {
        credentials: 'include',
        mode: 'cors',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        setIsEnrolled(data.enrolled);
      }
    } catch (error) {
      console.error('Error checking enrollment:', error);
    }
  };

  const handleEnroll = async () => {
    if (!user || !user.id) {
      setEnrollmentMessage('Please login to enroll in courses');
      setTimeout(() => setEnrollmentMessage(''), 3000);
      return;
    }

    if (course.price > 0) {
      setEnrollmentMessage('Payment gateway coming soon!');
      setTimeout(() => setEnrollmentMessage(''), 3000);
      return;
    }

    setEnrolling(true);
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);
      
      const response = await fetch(`${API_BASE_URL}/api/enrollments/enroll`, {
        method: 'POST',
        credentials: 'include',
        mode: 'cors',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          userId: user.id,
          courseId: course.id,
          courseTitle: course.title,
          courseCategory: course.category,
          coursePrice: course.price
        })
      });
      
      clearTimeout(timeoutId);

      if (response.ok) {
        setIsEnrolled(true);
        setEnrollmentMessage('Successfully enrolled! 🎉');
        setTimeout(() => {
          setEnrollmentMessage('');
          if (onMyLearningClick) {
            onMyLearningClick();
          }
        }, 2000);
      } else {
        const error = await response.json();
        setEnrollmentMessage(error.message || 'Enrollment failed');
        setTimeout(() => setEnrollmentMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error enrolling:', error);
      setEnrollmentMessage('Error enrolling. Please try again.');
      setTimeout(() => setEnrollmentMessage(''), 3000);
    } finally {
      setEnrolling(false);
    }
  };

  if (!course) return null; 
  if (loading) return <div className="loading">Loading course details...</div>;
  if (!courseDetail) return <div className="error">Course details not available</div>;

  const modules = courseDetail.modules || [];
  const reviews = courseDetail.reviews || [];
  const ratingDistribution = courseDetail.ratingDistribution || [];
  const overview = courseDetail.overview || {
    learn: ['Course details coming soon'],
    prerequisites: ['To be announced'],
    features: ['Details will be added']
  };

  return (
    <div className="course-detail-page">
      {/* Banner Section with Image */}
      <div className="course-banner">
        <button onClick={onBack} className="back-btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M19 12H5M12 19l-7-7 7-7"/>
          </svg>
          Back to Courses
        </button>
        
        <div className="banner-image-container">
          <img src={course.image} alt={course.title} className="banner-main-image" />
          <div className="banner-gradient-overlay"></div>
        </div>
        
        <div className="banner-content-wrapper">
          <div className="banner-content">
            <div className="banner-info">
              <div className="banner-main-info">
                <h1 className="course-detail-title">{course.title}</h1>
                <p className="course-detail-description">{course.description}</p>
                
                <div className="course-stats">
                  <div className="stat-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
                    </svg>
                    <span>{courseDetail.rating} Rating</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"/>
                      <circle cx="9" cy="7" r="4"/>
                    </svg>
                    <span>{courseDetail.students} Students</span>
                  </div>
                  <div className="stat-divider"></div>
                  <div className="stat-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10"/>
                      <polyline points="12 6 12 12 16 14"/>
                    </svg>
                    <span>{course.duration}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Course Info Section Below Banner */}
      <div className="course-info-section">
        <div className="course-info-container">
          {/* Left Side: Tabs Content */}
          <div className="course-main-content">
            {/* Tabs Navigation */}
            <div className="tabs-nav">
              <button 
                className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button 
                className={`tab-btn ${activeTab === 'modules' ? 'active' : ''}`}
                onClick={() => setActiveTab('modules')}
              >
                Modules
              </button>
              <button 
                className={`tab-btn ${activeTab === 'instructor' ? 'active' : ''}`}
                onClick={() => setActiveTab('instructor')}
              >
                Instructor
              </button>
              <button 
                className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
                onClick={() => setActiveTab('reviews')}
              >
                Reviews
              </button>
            </div>

            {/* Tabs Content */}
            <div className="tabs-content">
              {/* Overview Tab */}
              {activeTab === 'overview' && (
                <div className="tab-panel overview-panel">
                  <h2>Course Overview</h2>
                  <p className="overview-intro">
                    {course.description} This comprehensive course is designed to take you from beginner to advanced level, 
                    providing you with the skills and knowledge needed to excel in your career.
                  </p>

                  <div className="overview-sections">
                    <div className="overview-card">
                      <h3>🎯 What You'll Learn</h3>
                      <ul>
                        {overview.learn.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="overview-card">
                      <h3>📋 Prerequisites</h3>
                      <ul>
                        {overview.prerequisites.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="overview-card">
                      <h3>🏆 Course Features</h3>
                      <ul>
                        {overview.features.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Modules Tab */}
              {activeTab === 'modules' && (
                <div className="tab-panel modules-panel">
                  <h2>Course Curriculum</h2>
                  <p className="modules-intro">
                    This course is structured into {modules.length} comprehensive modules with hands-on projects and exercises.
                  </p>

                  <div className="modules-list">
                    {modules.map((module) => (
                      <div key={module.id} className="module-card">
                        <div className="module-header">
                          <div className="module-info">
                            <span className="module-number">Module {module.id}</span>
                            <h3 className="module-title">{module.title}</h3>
                          </div>
                          <div className="module-meta">
                            <span className="module-lessons">📚 {module.lessons} lessons</span>
                            <span className="module-duration">⏱️ {module.duration}</span>
                          </div>
                        </div>
                        <div className="module-topics">
                          {module.topics.map((topic, index) => (
                            <div key={index} className="topic-item">
                              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="9 11 12 14 22 4"/>
                                <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16"/>
                              </svg>
                              <span>{topic}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Instructor Tab */}
              {activeTab === 'instructor' && (
                <div className="tab-panel instructor-panel">
                  <h2>Meet Your Instructor</h2>
                  
                  <div className="instructor-profile">
                    <div className="instructor-avatar-large">
                      <img src="/k_ashesh.png" alt={course.instructor} className="instructor-photo" />
                    </div>
                    <div className="instructor-details">
                      <h3 className="instructor-name">{course.instructor}</h3>
                      <p className="instructor-title">Educator</p>
                      
                      <div className="instructor-stats">
                        <div className="instructor-stat">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"/>
                          </svg>
                          <span>4.8 Instructor Rating</span>
                        </div>
                        <div className="instructor-stat">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21V19C22.9993 18.1137 22.7044 17.2528 22.1614 16.5523C21.6184 15.8519 20.8581 15.3516 20 15.13"/>
                            <path d="M16 3.13C16.8604 3.35031 17.623 3.85071 18.1676 4.55232C18.7122 5.25392 19.0078 6.11683 19.0078 7.005C19.0078 7.89317 18.7122 8.75608 18.1676 9.45768C17.623 10.1593 16.8604 10.6597 16 10.88"/>
                          </svg>
                          <span>1000+ Students</span>
                        </div>
                        <div className="instructor-stat">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M22 11.08V12C21.9988 14.1564 21.3005 16.2547 20.0093 17.9818C18.7182 19.709 16.9033 20.9725 14.8354 21.5839C12.7674 22.1953 10.5573 22.1219 8.53447 21.3746C6.51168 20.6273 4.78465 19.2461 3.61096 17.4371C2.43727 15.628 1.87979 13.4881 2.02168 11.3363C2.16356 9.18455 2.99721 7.13631 4.39828 5.49706C5.79935 3.85781 7.69279 2.71537 9.79619 2.24013C11.8996 1.7649 14.1003 1.98232 16.07 2.85999"/>
                            <polyline points="22 4 12 14.01 9 11.01"/>
                          </svg>
                          <span>20 Courses</span>
                        </div>
                      </div>

                      <div className="instructor-bio">
                        <h4>About the Instructor</h4>
                        <p>
                          With over a decade of experience in education and application development, {course.instructor} brings a thoughtful, learner-centric approach inspired by his belief that knowledge grows when shared. His passion lies in simplifying complex ideas, encouraging curiosity, and connecting classroom learning with real-world practice.
                        </p>
                        <p>
                         Specializing in modern web development, automation, and emerging technologies, he focuses on meaningful, practical learning. Committed to continuous growth, he supports students not just in mastering skills, but in building confidence, careers, and a lifelong love for learning.
                        </p>
                      </div>

                      <div className="instructor-expertise">
                        <h4>Areas of Expertise</h4>
                        <div className="expertise-tags">
                          <span className="expertise-tag">Programming</span>
                          <span className="expertise-tag">Full-Stack Development</span>
                          <span className="expertise-tag">Core Engineering</span>
                          <span className="expertise-tag">Database Design</span>
                          <span className="expertise-tag">DevOps</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Reviews Tab */}
              {activeTab === 'reviews' && (
                <div className="tab-panel reviews-panel">
                  <h2>Student Reviews</h2>
                  
                  <div className="reviews-summary">
                    <div className="rating-overview">
                      <div className="overall-rating">
                        <span className="rating-number">{courseDetail.rating}</span>
                        <div className="stars">
                          {Array(5).fill(0).map((_, i) => (
                            <span key={i} className="star">{i < Math.floor(courseDetail.rating) ? '★' : '☆'}</span>
                          ))}
                        </div>
                        <span className="rating-text">Top Rating</span>
                      </div>

                      <div className="rating-bars">
                        {ratingDistribution.map((rating) => (
                          <div key={rating.stars} className="rating-bar-row">
                            <span className="stars-label">{rating.stars} Stars</span>
                            <div className="rating-bar">
                              <div 
                                className="rating-bar-fill" 
                                style={{ width: `${rating.percentage}%` }}
                              ></div>
                            </div>
                            <span className="rating-count">{rating.count}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="reviews-list">
                    {reviews.map((review) => (
                      <div key={review.id} className="review-card">
                        <div className="review-header">
                          <div className="reviewer-info">
                            <div className="reviewer-avatar">{review.avatar}</div>
                            <div className="reviewer-details">
                              <h4 className="reviewer-name">{review.name}</h4>
                              <div className="review-stars">
                                {'★★★★★'.split('').slice(0, review.rating).map((star, i) => (
                                  <span key={i} className="star-filled">{star}</span>
                                ))}
                                {'☆☆☆☆☆'.split('').slice(0, 5 - review.rating).map((star, i) => (
                                  <span key={i} className="star-empty">{star}</span>
                                ))}
                              </div>
                            </div>
                          </div>
                          <span className="review-time">{review.time}</span>
                        </div>
                        <p className="review-comment">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
          
          {/* Right Side: Sidebar with Course Details */}
          <div className="course-sidebar">
            <div className="sidebar-card">
              <div className="sidebar-content">
                <div className="price-section">
                  <span className="sidebar-price">₹{course.price}</span>
                  {course.price === 0 ? (
                    <span className="free-badge">FREE</span>
                  ) : (
                    <>
                      <span className="sidebar-original-price">₹{course.originalPrice}</span>
                      <span className="sidebar-discount">50% Off</span>
                    </>
                  )}
                </div>
                {course.price > 0 && <p className="time-left">⏰ 11 hour left at this price</p>}
                
                {enrollmentMessage && (
                  <div className={`enrollment-message ${enrollmentMessage.includes('Success') ? 'success' : 'error'}`}>
                    {enrollmentMessage}
                  </div>
                )}
                
                {isEnrolled ? (
                  <button className="enrolled-btn" onClick={onMyLearningClick}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12"/>
                    </svg>
                    Go to My Learning
                  </button>
                ) : (
                  <button 
                    className="buy-now-btn" 
                    onClick={handleEnroll}
                    disabled={enrolling}
                  >
                    {enrolling ? 'Enrolling...' : (course.price === 0 ? 'Enroll for Free' : 'Buy Now')}
                  </button>
                )}
                
                <div className="course-includes">
                  <h4>This Course included</h4>
                  <ul>
                    <li>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9 11 12 14 22 4"/>
                        <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16"/>
                      </svg>
                      Money back Guarantee
                    </li>
                    <li>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9 11 12 14 22 4"/>
                        <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16"/>
                      </svg>
                      Access on all devices
                    </li>
                    <li>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9 11 12 14 22 4"/>
                        <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16"/>
                      </svg>
                      Certification of completion
                    </li>
                    <li>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="9 11 12 14 22 4"/>
                        <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16"/>
                      </svg>
                      32 Modules
                    </li>
                  </ul>
                </div>

                <div className="share-section">
                  <h4>Share this course</h4>
                  <div className="share-icons">
                    <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="share-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
                      </svg>
                    </a>
                    <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="share-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                      </svg>
                    </a>
                    <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="share-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                      </svg>
                    </a>
                    <a href="https://www.instagram.com/teachytechie" target="_blank" rel="noopener noreferrer" className="share-icon">
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z"/>
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseDetailPage;
