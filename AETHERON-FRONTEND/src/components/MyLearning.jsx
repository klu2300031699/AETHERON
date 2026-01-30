import { useState, useEffect } from 'react';
import './MyLearning.css';
import API_BASE_URL from '../config';

const MyLearning = ({ user, onCourseClick, onContinueLearning }) => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseDetails, setCourseDetails] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const coursesPerPage = 4;

  useEffect(() => {
    fetchCourses();
    fetchCourseDetails();
    if (user && user.id) {
      fetchEnrollments();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchCourses = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${API_BASE_URL}/api/courses/all`, {
        credentials: 'include',
        mode: 'cors',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    }
  };

  const fetchCourseDetails = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${API_BASE_URL}/api/course-details/all`, {
        credentials: 'include',
        mode: 'cors',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        setCourseDetails(data);
      }
    } catch (error) {
      console.error('Error fetching course details:', error);
    }
  };

  const fetchEnrollments = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000);
      
      const response = await fetch(`${API_BASE_URL}/api/enrollments/user/${user.id}`, {
        credentials: 'include',
        mode: 'cors',
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (response.ok) {
        const data = await response.json();
        setEnrollments(data);
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCourseDetails = (courseId) => {
    return courses.find(course => course.id === courseId) || {};
  };

  const getTotalLearningHours = () => {
    let totalMinutes = 0;
    console.log('Calculating total hours for enrollments:', enrollments.length);
    console.log('Available course details:', courseDetails.length);
    
    enrollments.forEach(enrollment => {
      const courseDetail = courseDetails.find(cd => cd.courseId === enrollment.courseId);
      console.log(`Processing enrollment for courseId ${enrollment.courseId}:`, courseDetail ? 'Found' : 'Not Found');
      
      if (courseDetail && courseDetail.modules) {
        try {
          const modules = JSON.parse(courseDetail.modules);
          console.log(`Course ${enrollment.courseId} has ${modules.length} modules`);
          
          modules.forEach(module => {
            if (module.duration) {
              // Parse duration like "45 mins" or "1 hour 30 mins"
              const duration = module.duration.toLowerCase();
              const hourMatch = duration.match(/(\d+)\s*hour/);
              const minMatch = duration.match(/(\d+)\s*min/);
              
              let moduleMinutes = 0;
              if (hourMatch) moduleMinutes += parseInt(hourMatch[1]) * 60;
              if (minMatch) moduleMinutes += parseInt(minMatch[1]);
              
              totalMinutes += moduleMinutes;
              console.log(`  Module "${module.title}" duration: ${module.duration} = ${moduleMinutes} mins`);
            }
          });
        } catch (e) {
          console.error('Error parsing modules for course:', enrollment.courseId, e);
        }
      } else {
        console.warn(`No course detail found for courseId: ${enrollment.courseId}`);
      }
    });
    
    const totalHours = Math.round(totalMinutes / 60);
    console.log(`Total minutes: ${totalMinutes}, Total hours: ${totalHours}`);
    return totalHours;
  };

  const getCategoryColor = (category) => {
    const colors = {
      'programming': 'pink',
      'webdev': 'orange',
      'concepts': 'cyan',
      'database': 'purple'
    };
    return colors[category] || 'purple';
  };

  if (!user) {
    return (
      <div className="my-learning-page">
        <div className="container">
          <h1 className="page-title">
            <span className="title-my">My</span>
            <span className="title-learning">Learning</span>
          </h1>
          <div className="login-prompt">
            <div className="prompt-card">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2L2 7l10 5 10-5-10-5z"/>
                <path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
              <h2>Please Login to View Your Courses</h2>
              <p>Sign in to access your enrolled courses and track your learning progress.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="my-learning-page">
      <div className="container">
        <h1 className="page-title">
          <span className="title-my">My</span>
          <span className="title-learning">Learning</span>
        </h1>
        <p className="page-subtitle">Track your progress and continue learning</p>

        {/* Enrollment Stats */}
        {!loading && enrollments.length > 0 && (
          <div className="enrollment-stats">
            <div className="stat-card">
              <div className="stat-icon violet">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3 className="stat-number orange">{enrollments.length}</h3>
                <p className="stat-label">Courses Enrolled</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg>
              </div>
              <div className="stat-info">
                <h3 className="stat-number violet">{getTotalLearningHours()}+</h3>
                <p className="stat-label">Hours of Learning</p>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Loading your courses...</p>
          </div>
        ) : enrollments.length === 0 ? (
          <div className="no-courses">
            <div className="no-courses-card">
              <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/>
                <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>
              </svg>
              <h2>No Courses Yet</h2>
              <p>Start your learning journey by exploring our courses!</p>
              <button className="browse-btn" onClick={() => window.handleCoursesClick && window.handleCoursesClick()}>
                Browse Courses
              </button>
            </div>
          </div>
        ) : (
          <div className="enrolled-courses">
            <div className="courses-grid">
              {enrollments
                .slice((currentPage - 1) * coursesPerPage, currentPage * coursesPerPage)
                .map((enrollment) => {
                const course = getCourseDetails(enrollment.courseId);
                return (
                  <div key={enrollment.id} className="enrolled-course-card-new">
                    <div className="course-image-wrapper">
                      <img src={course.image || '/default-course.jpg'} alt={enrollment.courseTitle} className="course-image" />
                    </div>
                    
                    <div className="course-content">
                      <div className="course-meta">
                        <span className="category-badge">{enrollment.courseCategory}</span>
                        <span className="course-duration">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12 6 12 12 16 14"/>
                          </svg>
                          {course.duration}
                        </span>
                      </div>
                      
                      <h3 className="course-title-new">{enrollment.courseTitle}</h3>
                      <p className="course-description">{course.description}</p>
                      
                      <div className="course-footer-new">
                        <div className="instructor-info">
                          <div className="instructor-avatar-new">
                            {course.instructor ? course.instructor.charAt(0) : 'A'}
                          </div>
                          <span className="instructor-name">{course.instructor || 'Ashesh K'}</span>
                          <div className="progress-indicator">
                            <svg className="progress-ring" width="36" height="36">
                              <circle
                                className="progress-ring-circle-bg"
                                cx="18"
                                cy="18"
                                r="14"
                              />
                              <circle
                                className="progress-ring-circle"
                                cx="18"
                                cy="18"
                                r="14"
                                strokeDasharray={`${2 * Math.PI * 14}`}
                                strokeDashoffset={`${2 * Math.PI * 14 * (1 - (enrollment.progress || 0) / 100)}`}
                              />
                            </svg>
                            <span className="progress-text">{enrollment.progress || 0}%</span>
                          </div>
                        </div>
                        
                        <button 
                          className="continue-learning-btn-new"
                          onClick={() => onContinueLearning && onContinueLearning(course)}
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="5 3 19 12 5 21 5 3"/>
                          </svg>
                          Continue Learning
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            
            {enrollments.length > coursesPerPage && (
              <div className="pagination">
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="15 18 9 12 15 6"/>
                  </svg>
                  Previous
                </button>
                
                <div className="pagination-info">
                  <span className="page-numbers">
                    {Array.from({ length: Math.ceil(enrollments.length / coursesPerPage) }, (_, i) => i + 1).map(pageNum => (
                      <button
                        key={pageNum}
                        className={`page-number ${currentPage === pageNum ? 'active' : ''}`}
                        onClick={() => setCurrentPage(pageNum)}
                      >
                        {pageNum}
                      </button>
                    ))}
                  </span>
                  <span className="page-info">
                    Page {currentPage} of {Math.ceil(enrollments.length / coursesPerPage)}
                  </span>
                </div>
                
                <button 
                  className="pagination-btn"
                  onClick={() => setCurrentPage(prev => Math.min(Math.ceil(enrollments.length / coursesPerPage), prev + 1))}
                  disabled={currentPage === Math.ceil(enrollments.length / coursesPerPage)}
                >
                  Next
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyLearning;
