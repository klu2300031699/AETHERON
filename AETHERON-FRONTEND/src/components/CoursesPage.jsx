import { useEffect, useRef, useState } from 'react';
import './CoursesPage.css';
import API_BASE_URL from '../config';

const CoursesPage = ({ selectedCategory, searchQuery, onClearSearch, onCourseClick, user, onContinueLearning }) => {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchCourses();
    if (user && user.id) {
      fetchEnrollments();
    }
  }, [user]);

  const fetchCourses = async (retries = 2) => {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 20000);
        
        const response = await fetch(`${API_BASE_URL}/api/courses/all`, {
          credentials: 'include',
          mode: 'cors',
          headers: {
            'Accept': 'application/json',
          },
          signal: controller.signal
        });
        
        clearTimeout(timeoutId);
        
        if (response.ok) {
          const data = await response.json();
          setCourses(data);
          setLoading(false);
          return; // Success, exit function
        }
      } catch (error) {
        console.error(`Error fetching courses (attempt ${attempt + 1}):`, error);
        if (attempt === retries) {
          console.error('All retry attempts failed for fetching courses');
        } else {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, attempt)));
        }
      }
    }
    setLoading(false);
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
    }
  };

  const isEnrolled = (courseId) => {
    return enrollments.some(enrollment => enrollment.courseId === courseId);
  };

  const getEnrollment = (courseId) => {
    return enrollments.find(enrollment => enrollment.courseId === courseId);
  };

  // Group courses by category
  const coursesData = {
    programming: courses.filter(course => course.category === 'Programming'),
    webdev: courses.filter(course => course.category === 'Web Development'),
    concepts: courses.filter(course => course.category === 'Core Concepts'),
    database: courses.filter(course => course.category === 'Database')
  };

  const categories = [
    { id: 'programming', name: 'Programming', courses: coursesData.programming },
    { id: 'webdev', name: 'Web Development', courses: coursesData.webdev },
    { id: 'concepts', name: 'Core Engineering', courses: coursesData.concepts },
      { id: 'database', name: 'Databases', courses: coursesData.database }
  ];

  const categoryRefs = useRef({});
  const scrollContainerRefs = useRef({});
  const [scrollPositions, setScrollPositions] = useState({});

  // Filter courses based on search query
  const getFilteredCategories = () => {
    if (!searchQuery) return categories;

    const query = searchQuery.toLowerCase();
    
    // Search in all courses across all categories
    const filteredCategories = categories.map(category => ({
      ...category,
      courses: category.courses.filter(course =>
        course.title.toLowerCase().includes(query) ||
        course.description.toLowerCase().includes(query) ||
        course.category.toLowerCase().includes(query)
      )
    })).filter(category => category.courses.length > 0);

    // If search matches a category name exactly and has results, prioritize that category
    const exactCategoryMatch = categories.find(cat => 
      cat.name.toLowerCase() === query.toLowerCase()
    );
    
    if (exactCategoryMatch && filteredCategories.some(c => c.id === exactCategoryMatch.id)) {
      // Return the exact match category first, followed by other matches
      return [
        exactCategoryMatch,
        ...filteredCategories.filter(c => c.id !== exactCategoryMatch.id)
      ];
    }

    return filteredCategories;
  };

  const displayCategories = getFilteredCategories();

  const scroll = (categoryId, direction) => {
    const container = scrollContainerRefs.current[categoryId];
    if (container) {
      const scrollAmount = container.offsetWidth * 0.8;
      const newScrollLeft = direction === 'left' 
        ? container.scrollLeft - scrollAmount 
        : container.scrollLeft + scrollAmount;
      
      container.scrollTo({
        left: newScrollLeft,
        behavior: 'smooth'
      });
    }
  };

  const checkScrollPosition = (categoryId) => {
    const container = scrollContainerRefs.current[categoryId];
    if (container) {
      setScrollPositions(prev => ({
        ...prev,
        [categoryId]: {
          isAtStart: container.scrollLeft <= 0,
          isAtEnd: container.scrollLeft >= container.scrollWidth - container.clientWidth - 10
        }
      }));
    }
  };

  useEffect(() => {
    categories.forEach(category => {
      checkScrollPosition(category.id);
      const container = scrollContainerRefs.current[category.id];
      if (container) {
        container.addEventListener('scroll', () => checkScrollPosition(category.id));
      }
    });

    return () => {
      categories.forEach(category => {
        const container = scrollContainerRefs.current[category.id];
        if (container) {
          container.removeEventListener('scroll', () => checkScrollPosition(category.id));
        }
      });
    };
  }, []);

  // Scroll to selected category - with retry logic for initial load
  useEffect(() => {
    if (selectedCategory && !loading) {
      // Retry scrolling multiple times to handle initial load timing
      const scrollToCategory = (attempts = 0, maxAttempts = 10) => {
        if (categoryRefs.current[selectedCategory]) {
          categoryRefs.current[selectedCategory].scrollIntoView({ 
            behavior: 'smooth', 
            block: 'start' 
          });
        } else if (attempts < maxAttempts) {
          // If ref not ready yet, retry after a delay
          setTimeout(() => scrollToCategory(attempts + 1, maxAttempts), 200);
        }
      };
      
      // Start scrolling after a brief delay to ensure rendering is complete
      setTimeout(() => scrollToCategory(), 300);
    }
  }, [selectedCategory, loading]);

  return (
    <section className="courses-page">
      {loading ? (
        <div className="loading">Loading courses...</div>
      ) : (
        <>
          {searchQuery && (
            <button className="clear-search-btn" onClick={onClearSearch}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="15 18 9 12 15 6"></polyline>
              </svg>
              Back to Courses
            </button>
          )}
          <div className="courses-page-header">
        <h1 className="courses-page-title">
          {searchQuery ? (
            `Search Results for "${searchQuery}"`
          ) : (
            <>
              <span className="title-explore">Explore </span>
              <span className="title-our">Our </span>
              <span className="title-courses">Courses</span>
            </>
          )}
        </h1>
        <p className="courses-page-subtitle">
          {searchQuery 
            ? `Found ${displayCategories.reduce((acc, cat) => acc + cat.courses.length, 0)} courses`
            : 'Choose from our comprehensive collection of professional courses'
          }
        </p>
      </div>

      {displayCategories.length === 0 ? (
        <div className="no-results">
          <h2>No courses found</h2>
          <p>Try searching with different keywords</p>
        </div>
      ) : (
        displayCategories.map(category => (
        <div 
          key={category.id} 
          className="category-section"
          ref={el => categoryRefs.current[category.id] = el}
        >
          <div className="container">
            <div className="category-section-header">
              <h2 className="category-section-title">{category.name}</h2>
              <button 
                className="see-all-link"
                onClick={() => scroll(category.id, 'right')}
              >
                See all →
              </button>
            </div>
            
            <div className="courses-row-wrapper">
              <button 
                className={`nav-arrow nav-arrow-left ${scrollPositions[category.id]?.isAtStart ? 'disabled' : ''}`}
                onClick={() => scroll(category.id, 'left')}
                disabled={scrollPositions[category.id]?.isAtStart}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="15 18 9 12 15 6"></polyline>
                </svg>
              </button>

              <div 
                className="courses-row"
                ref={el => scrollContainerRefs.current[category.id] = el}
              >
                {category.courses.map(course => (
                <div 
                  key={course.id} 
                  className="course-card-horizontal" 
                  style={{ '--card-color': course.color }}
                  onClick={() => onCourseClick && onCourseClick(course)}
                >
                  <div className="course-card-image">
                    <img src={course.image} alt={course.title} className="course-image" />
                  </div>
                  
                  <div className="course-card-content">
                    <div className="course-meta">
                      <span className="course-category">{course.category}</span>
                      <span className="course-duration">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10"/>
                          <polyline points="12 6 12 12 16 14"/>
                        </svg>
                        {course.duration}
                      </span>
                    </div>
                    
                    <h3 className="course-card-title">{course.title}</h3>
                    <p className="course-card-description">{course.description}</p>
                    
                    <div className={`course-card-footer ${isEnrolled(course.id) ? 'enrolled-footer' : ''}`}>
                      <div className="course-instructor">
                        <div className="instructor-avatar">
                          {course.instructor.charAt(0)}
                        </div>
                        <span>{course.instructor}</span>
                      </div>
                      
                      {isEnrolled(course.id) ? (
                        <button 
                          className="continue-learning-btn"
                          onClick={() => onContinueLearning && onContinueLearning(course)}
                        >
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polygon points="5 3 19 12 5 21 5 3"/>
                          </svg>
                          Continue Learning
                        </button>
                      ) : (
                        <div className="course-pricing">
                          <span className="original-price">₹{course.originalPrice}</span>
                          <span className="current-price">₹{course.price}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button 
              className={`nav-arrow nav-arrow-right ${scrollPositions[category.id]?.isAtEnd ? 'disabled' : ''}`}
              onClick={() => scroll(category.id, 'right')}
              disabled={scrollPositions[category.id]?.isAtEnd}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </div>
          </div>
        </div>
      ))
      )}
        </>
      )}
    </section>
  );
};

export default CoursesPage;