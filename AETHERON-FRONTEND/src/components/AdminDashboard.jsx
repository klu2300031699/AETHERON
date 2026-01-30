import { useState, useEffect } from 'react';
import './AdminDashboard.css';
import './AdminDashboard_modal.css';
import API_BASE_URL from '../config';

const AdminDashboard = ({ user }) => {
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [courseDetails, setCourseDetails] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [courseEditForm, setCourseEditForm] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [courseSearchQuery, setCourseSearchQuery] = useState('');
  const [courseDetailSearchQuery, setCourseDetailSearchQuery] = useState('');
  const [enrollmentSearchQuery, setEnrollmentSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAddCourseModal, setShowAddCourseModal] = useState(false);
  const [showAddCourseDetailModal, setShowAddCourseDetailModal] = useState(false);
  const [showAddEnrollmentModal, setShowAddEnrollmentModal] = useState(false);
  const [editingCourseDetail, setEditingCourseDetail] = useState(null);
  const [courseDetailForm, setCourseDetailForm] = useState({});
  const [showCourseDetailEditModal, setShowCourseDetailEditModal] = useState(false);
  const [newEnrollmentForm, setNewEnrollmentForm] = useState({
    userId: '',
    courseId: ''
  });
  
  // Syllabus management states
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [syllabusContent, setSyllabusContent] = useState('');
  const [syllabusStatus, setSyllabusStatus] = useState('DRAFT');
  const [showPreview, setShowPreview] = useState(false);
  const [allSyllabus, setAllSyllabus] = useState([]);
  const [newUserForm, setNewUserForm] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    email: '',
    password: '',
    role: 'user'
  });
  const [newCourseForm, setNewCourseForm] = useState({
    title: '',
    description: '',
    category: 'Programming',
    duration: '',
    instructor: '',
    image: '',
    originalPrice: 0,
    price: 0,
    color: '#ec4899'
  });

  // Verify admin access
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      return;
    }
    fetchUsers();
    fetchCourses();
    fetchCourseDetails();
    fetchEnrollments();
    if (activeTab === 'syllabus') {
      fetchAllSyllabus();
    }
  }, [user, activeTab]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/all`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      } else {
        showMessage('error', 'Failed to fetch users');
      }
    } catch (error) {
      showMessage('error', 'Error fetching users: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/courses/all`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCourses(data);
      } else {
        showMessage('error', 'Failed to fetch courses');
      }
    } catch (error) {
      showMessage('error', 'Error fetching courses: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchCourseDetails = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/course-details/all`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setCourseDetails(data);
      } else {
        showMessage('error', 'Failed to fetch course details');
      }
    } catch (error) {
      showMessage('error', 'Error fetching course details: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnrollments = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/enrollments/all`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setEnrollments(data);
      } else {
        showMessage('error', 'Failed to fetch enrollments');
      }
    } catch (error) {
      showMessage('error', 'Error fetching enrollments: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user.id);
    setEditForm({
      firstName: user.firstName,
      lastName: user.lastName,
      mobileNumber: user.mobileNumber,
      email: user.email,
      role: user.role,
      password: ''
    });
  };

  const handleCancelEdit = () => {
    setEditingUser(null);
    setEditForm({});
  };

  const handleUpdateUser = async (userId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/users/update/${userId}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(editForm),
      });

      if (response.ok) {
        showMessage('success', 'User updated successfully');
        fetchUsers();
        setEditingUser(null);
        setEditForm({});
      } else {
        showMessage('error', 'Failed to update user');
      }
    } catch (error) {
      showMessage('error', 'Error updating user: ' + error.message);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/delete/${userId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        showMessage('success', 'User deleted successfully');
        fetchUsers();
      } else {
        showMessage('error', 'Failed to delete user');
      }
    } catch (error) {
      showMessage('error', 'Error deleting user: ' + error.message);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  // Course Management Functions
  const handleEditCourse = (course) => {
    setEditingCourse(course.id);
    setCourseEditForm({
      title: course.title,
      description: course.description,
      category: course.category,
      duration: course.duration,
      instructor: course.instructor,
      image: course.image,
      originalPrice: course.originalPrice,
      price: course.price,
      color: course.color
    });
  };

  const handleCancelEditCourse = () => {
    setEditingCourse(null);
    setCourseEditForm({});
  };

  const handleUpdateCourse = async (courseId) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/courses/update/${courseId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(courseEditForm),
      });

      if (response.ok) {
        showMessage('success', 'Course updated successfully');
        fetchCourses();
        setEditingCourse(null);
        setCourseEditForm({});
      } else {
        showMessage('error', 'Failed to update course');
      }
    } catch (error) {
      showMessage('error', 'Error updating course: ' + error.message);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm('Are you sure you want to delete this course?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/courses/delete/${courseId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        showMessage('success', 'Course deleted successfully');
        fetchCourses();
      } else {
        showMessage('error', 'Failed to delete course');
      }
    } catch (error) {
      showMessage('error', 'Error deleting course: ' + error.message);
    }
  };

  // Course Details handlers
  const handleEditCourseDetail = (detail) => {
    setEditingCourseDetail(detail.id);
    setCourseDetailForm({
      courseId: detail.courseId,
      rating: detail.rating,
      students: detail.students,
      modules: detail.modules,
      reviews: detail.reviews,
      ratingDistribution: detail.ratingDistribution,
      overview: detail.overview
    });
    setShowCourseDetailEditModal(true);
  };

  const handleCancelEditCourseDetail = () => {
    setEditingCourseDetail(null);
    setCourseDetailForm({});
    setShowCourseDetailEditModal(false);
  };

  const handleUpdateCourseDetail = async (detailId) => {
    try {
      // Validate JSON fields
      try {
        if (courseDetailForm.modules) JSON.parse(courseDetailForm.modules);
        if (courseDetailForm.reviews) JSON.parse(courseDetailForm.reviews);
        if (courseDetailForm.ratingDistribution) JSON.parse(courseDetailForm.ratingDistribution);
        if (courseDetailForm.overview) JSON.parse(courseDetailForm.overview);
      } catch (e) {
        showMessage('error', 'Invalid JSON format in one of the fields');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/course-details/update/${detailId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseDetailForm)
      });

      if (response.ok) {
        showMessage('success', 'Course detail updated successfully');
        setShowCourseDetailEditModal(false);
        setEditingCourseDetail(null);
        setCourseDetailForm({});
        fetchCourseDetails();
      } else {
        showMessage('error', 'Failed to update course detail');
      }
    } catch (error) {
      showMessage('error', 'Error updating course detail: ' + error.message);
    }
  };

  const handleDeleteCourseDetail = async (detailId) => {
    if (!window.confirm('Are you sure you want to delete this course detail?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/course-details/delete/${detailId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        showMessage('success', 'Course detail deleted successfully');
        fetchCourseDetails();
      } else {
        showMessage('error', 'Failed to delete course detail');
      }
    } catch (error) {
      showMessage('error', 'Error deleting course detail: ' + error.message);
    }
  };

  const handleAddCourse = async () => {
    if (!newCourseForm.title || !newCourseForm.description || !newCourseForm.category) {
      showMessage('error', 'Title, description, and category are required');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/courses/create`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCourseForm),
      });

      if (response.ok) {
        const createdCourse = await response.json();
        showMessage('success', 'Course added successfully');
        
        // Automatically create empty course details for the new course
        await createEmptyCourseDetail(createdCourse.id);
        
        fetchCourses();
        setShowAddCourseModal(false);
        setNewCourseForm({
          title: '',
          description: '',
          category: 'Programming',
          duration: '',
          instructor: '',
          image: '',
          originalPrice: 0,
          price: 0,
          color: '#ec4899'
        });
      } else {
        const errorData = await response.text();
        showMessage('error', errorData || 'Failed to add course');
      }
    } catch (error) {
      showMessage('error', 'Error adding course: ' + error.message);
    }
  };

  const createEmptyCourseDetail = async (courseId) => {
    const defaultDetail = {
      courseId: courseId,
      modules: JSON.stringify([
        { id: 1, title: 'Getting Started', lessons: 8, duration: '2 hours', topics: ['Introduction', 'Environment Setup', 'First Program', 'Basic Syntax'] }
      ]),
      reviews: JSON.stringify([
        { id: 1, name: 'Student', avatar: 'S', rating: 5, time: '1 Month', comment: 'Great course!' }
      ]),
      rating: 4.5,
      students: '0',
      ratingDistribution: JSON.stringify([
        { stars: 5, count: 100, percentage: 70 },
        { stars: 4, count: 30, percentage: 20 },
        { stars: 3, count: 10, percentage: 7 },
        { stars: 2, count: 2, percentage: 2 },
        { stars: 1, count: 1, percentage: 1 }
      ]),
      overview: JSON.stringify({
        learn: ['Course details coming soon'],
        prerequisites: ['To be announced'],
        features: ['Details will be added']
      })
    };

    try {
      await fetch(`${API_BASE_URL}/api/course-details/create`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(defaultDetail)
      });
      fetchCourseDetails();
    } catch (error) {
      console.error('Error creating empty course detail:', error);
    }
  };

  const handleAddCourseDetail = async () => {
    if (!courseDetailForm.courseId) {
      showMessage('error', 'Please select a course');
      return;
    }

    try {
      // Validate JSON fields
      try {
        if (courseDetailForm.modules) JSON.parse(courseDetailForm.modules);
        if (courseDetailForm.reviews) JSON.parse(courseDetailForm.reviews);
        if (courseDetailForm.ratingDistribution) JSON.parse(courseDetailForm.ratingDistribution);
        if (courseDetailForm.overview) JSON.parse(courseDetailForm.overview);
      } catch (e) {
        showMessage('error', 'Invalid JSON format: ' + e.message);
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/course-details/create`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseDetailForm)
      });

      if (response.ok) {
        showMessage('success', 'Course detail added successfully');
        fetchCourseDetails();
        setShowAddCourseDetailModal(false);
        setCourseDetailForm({});
      } else {
        const errorData = await response.text();
        showMessage('error', errorData || 'Failed to add course detail');
      }
    } catch (error) {
      showMessage('error', 'Error adding course detail: ' + error.message);
    }
  };

  const handleAddUser = async () => {
    if (!newUserForm.firstName || !newUserForm.lastName || !newUserForm.email || !newUserForm.password || !newUserForm.mobileNumber) {
      showMessage('error', 'All fields are required');
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/register`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newUserForm),
      });

      if (response.ok) {
        showMessage('success', 'User added successfully');
        fetchUsers();
        setShowAddModal(false);
        setNewUserForm({
          firstName: '',
          lastName: '',
          mobileNumber: '',
          email: '',
          password: '',
          role: 'user'
        });
      } else {
        const errorData = await response.text();
        showMessage('error', errorData || 'Failed to add user');
      }
    } catch (error) {
      showMessage('error', 'Error adding user: ' + error.message);
    }
  };

  // Enrollment CRUD operations
  const handleDeleteEnrollment = async (enrollmentId) => {
    if (!window.confirm('Are you sure you want to delete this enrollment?')) {
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/enrollments/delete/${enrollmentId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (response.ok) {
        showMessage('success', 'Enrollment deleted successfully');
        fetchEnrollments();
      } else {
        showMessage('error', 'Failed to delete enrollment');
      }
    } catch (error) {
      showMessage('error', 'Error deleting enrollment: ' + error.message);
    }
  };

  const handleAddEnrollment = async () => {
    if (!newEnrollmentForm.userId || !newEnrollmentForm.courseId) {
      showMessage('error', 'User and Course are required');
      return;
    }

    try {
      const selectedUser = users.find(u => u.id === parseInt(newEnrollmentForm.userId));
      const selectedCourse = courses.find(c => c.id === parseInt(newEnrollmentForm.courseId));

      if (!selectedUser || !selectedCourse) {
        showMessage('error', 'Invalid user or course selected');
        return;
      }

      const enrollmentData = {
        userId: selectedUser.id,
        courseId: selectedCourse.id,
        courseTitle: selectedCourse.title,
        courseCategory: selectedCourse.category,
        coursePrice: selectedCourse.price
      };

      const response = await fetch(`${API_BASE_URL}/api/enrollments/enroll`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(enrollmentData),
      });

      if (response.ok) {
        showMessage('success', 'Enrollment added successfully');
        fetchEnrollments();
        setShowAddEnrollmentModal(false);
        setNewEnrollmentForm({ userId: '', courseId: '' });
      } else {
        const errorData = await response.json();
        showMessage('error', errorData.message || 'Failed to add enrollment');
      }
    } catch (error) {
      showMessage('error', 'Error adding enrollment: ' + error.message);
    }
  };

  // Syllabus Management Functions
  const fetchAllSyllabus = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/syllabus/all`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setAllSyllabus(data);
      }
    } catch (error) {
      console.error('Error fetching syllabus:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCourseSelect = async (courseId) => {
    const course = courses.find(c => c.id === parseInt(courseId));
    setSelectedCourse(course);
    setSelectedModule(null);
    setSelectedTopic(null);
    setSyllabusContent('');
    setSyllabusStatus('DRAFT');
  };

  const handleModuleSelect = (moduleIndex) => {
    if (!selectedCourse) return;
    
    const courseDetail = courseDetails.find(cd => cd.courseId === selectedCourse.id);
    if (courseDetail && courseDetail.modules) {
      const modules = typeof courseDetail.modules === 'string' 
        ? JSON.parse(courseDetail.modules) 
        : courseDetail.modules;
      setSelectedModule({ ...modules[moduleIndex], index: moduleIndex });
      setSelectedTopic(null);
      setSyllabusContent('');
      setSyllabusStatus('DRAFT');
    }
  };

  const handleTopicSelect = async (topicName) => {
    setSelectedTopic(topicName);
    
    // Fetch existing syllabus for this topic
    if (selectedCourse && selectedModule) {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/syllabus/admin/course/${selectedCourse.id}/module/${selectedModule.index}/topic/${encodeURIComponent(topicName)}`,
          { credentials: 'include' }
        );
        if (response.ok) {
          const data = await response.json();
          setSyllabusContent(data.content || '');
          setSyllabusStatus(data.status || 'DRAFT');
        } else {
          setSyllabusContent('');
          setSyllabusStatus('DRAFT');
        }
      } catch (error) {
        console.error('Error fetching syllabus:', error);
        setSyllabusContent('');
        setSyllabusStatus('DRAFT');
      }
    }
  };

  const handleSaveSyllabus = async (status) => {
    if (!selectedCourse || !selectedModule || !selectedTopic) {
      showMessage('error', 'Please select course, module, and topic');
      return;
    }

    const syllabusData = {
      courseId: selectedCourse.id,
      moduleId: selectedModule.index,
      moduleTitle: selectedModule.title,
      topicName: selectedTopic,
      content: syllabusContent,
      status: status,
      createdBy: user.email,
      updatedBy: user.email
    };

    try {
      const response = await fetch(`${API_BASE_URL}/api/syllabus/save`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(syllabusData),
      });

      if (response.ok) {
        showMessage('success', `Syllabus saved as ${status}`);
        setSyllabusStatus(status);
        fetchAllSyllabus();
      } else {
        showMessage('error', 'Failed to save syllabus');
      }
    } catch (error) {
      showMessage('error', 'Error saving syllabus: ' + error.message);
    }
  };

  const insertFormatting = (before, after = '') => {
    const textarea = document.querySelector('.syllabus-editor');
    if (!textarea) return;
    
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = syllabusContent.substring(start, end);
    const newText = syllabusContent.substring(0, start) + before + selectedText + after + syllabusContent.substring(end);
    
    setSyllabusContent(newText);
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, end + before.length);
    }, 0);
  };

  const filteredUsers = users.filter(user => {
    const query = searchQuery.toLowerCase();
    return (
      user.firstName.toLowerCase().includes(query) ||
      user.lastName.toLowerCase().includes(query) ||
      user.email.toLowerCase().includes(query) ||
      (user.mobileNumber && user.mobileNumber.includes(query))
    );
  });

  const filteredCourses = courses.filter(course => {
    const query = courseSearchQuery.toLowerCase();
    return (
      course.title.toLowerCase().includes(query) ||
      course.description.toLowerCase().includes(query) ||
      course.category.toLowerCase().includes(query) ||
      (course.instructor && course.instructor.toLowerCase().includes(query))
    );
  });

  const filteredEnrollments = enrollments.filter(enrollment => {
    const query = enrollmentSearchQuery.toLowerCase();
    return (
      (enrollment.userName && enrollment.userName.toLowerCase().includes(query)) ||
      (enrollment.userEmail && enrollment.userEmail.toLowerCase().includes(query)) ||
      (enrollment.courseTitle && enrollment.courseTitle.toLowerCase().includes(query)) ||
      (enrollment.courseCategory && enrollment.courseCategory.toLowerCase().includes(query))
    );
  });

  if (!user || user.role !== 'admin') {
    return (
      <div className="admin-dashboard">
        <div className="access-denied">
          <h2>Access Denied</h2>
          <p>You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="admin-container">
        <h1 className="admin-title">Admin </h1>
        
        {message.text && (
          <div className={`message ${message.type}`}>
            {message.text}
          </div>
        )}

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            Users Management
          </button>
          <button 
            className={`tab ${activeTab === 'courses' ? 'active' : ''}`}
            onClick={() => setActiveTab('courses')}
          >
            Courses
          </button>
          <button 
            className={`tab ${activeTab === 'courseDetails' ? 'active' : ''}`}
            onClick={() => setActiveTab('courseDetails')}
          >
            Course Details
          </button>
          <button 
            className={`tab ${activeTab === 'syllabus' ? 'active' : ''}`}
            onClick={() => setActiveTab('syllabus')}
          >
            Syllabus
          </button>
          <button 
            className={`tab ${activeTab === 'bookings' ? 'active' : ''}`}
            onClick={() => setActiveTab('bookings')}
          >
            Bookings
          </button>
        </div>

        <div className="tab-content">
          {activeTab === 'users' && (
            <div className="users-section">
              <div className="section-header">
                <h2>All Users</h2>
                <div className="header-actions">
                  <div className="search-bar">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    <input
                      type="text"
                      placeholder="Search by name, email, or mobile..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="search-input"
                    />
                    {searchQuery && (
                      <button 
                        className="clear-search"
                        onClick={() => setSearchQuery('')}
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <button className="add-user-btn" onClick={() => setShowAddModal(true)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"/>
                      <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Add User
                  </button>
                  <button className="refresh-btn" onClick={fetchUsers}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M14 8C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2C9.84804 2 11.5069 2.84286 12.6 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      <path d="M12 2V4.5H9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Refresh
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="loading">Loading users...</div>
              ) : (
                <div className="users-table-container">
                  <table className="users-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>First Name</th>
                        <th>Last Name</th>
                        <th>Email</th>
                        <th>Mobile</th>
                        <th>Role</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((userData) => (
                        <tr key={userData.id}>
                          {editingUser === userData.id ? (
                            <>
                              <td>{userData.id}</td>
                              <td>
                                <input
                                  type="text"
                                  value={editForm.firstName}
                                  onChange={(e) => setEditForm({ ...editForm, firstName: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={editForm.lastName}
                                  onChange={(e) => setEditForm({ ...editForm, lastName: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <input
                                  type="email"
                                  value={editForm.email}
                                  onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={editForm.mobileNumber}
                                  onChange={(e) => setEditForm({ ...editForm, mobileNumber: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <select
                                  value={editForm.role}
                                  onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                                  className="edit-select"
                                >
                                  <option value="user">User</option>
                                  <option value="admin">Admin</option>
                                </select>
                              </td>
                              <td>
                                <div className="action-buttons">
                                  <button 
                                    className="save-btn"
                                    onClick={() => handleUpdateUser(userData.id)}
                                  >
                                    Save
                                  </button>
                                  <button 
                                    className="cancel-btn"
                                    onClick={handleCancelEdit}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{userData.id}</td>
                              <td>{userData.firstName}</td>
                              <td>{userData.lastName}</td>
                              <td>{userData.email}</td>
                              <td>{userData.mobileNumber}</td>
                              <td>
                                <span className={`role-badge ${userData.role}`}>
                                  {userData.role}
                                </span>
                              </td>
                              <td>
                                <div className="action-buttons">
                                  <button 
                                    className="edit-btn"
                                    onClick={() => handleEdit(userData)}
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    className="delete-btn"
                                    onClick={() => handleDeleteUser(userData.id)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredUsers.length === 0 && (
                    <div className="no-data">
                      {searchQuery ? 'No users found matching your search' : 'No users found'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'courses' && (
            <div className="courses-section">
              <div className="section-header">
                <h2>All Courses</h2>
                <div className="header-actions">
                  <div className="search-bar">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    <input
                      type="text"
                      placeholder="Search courses..."
                      value={courseSearchQuery}
                      onChange={(e) => setCourseSearchQuery(e.target.value)}
                      className="search-input"
                    />
                    {courseSearchQuery && (
                      <button 
                        className="clear-search"
                        onClick={() => setCourseSearchQuery('')}
                      >
                        ×
                      </button>
                    )}
                  </div>
                  <button className="add-user-btn" onClick={() => setShowAddCourseModal(true)}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"/>
                      <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Add Course
                  </button>
                  <button className="refresh-btn" onClick={fetchCourses}>
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M14 8C14 11.3137 11.3137 14 8 14C4.68629 14 2 11.3137 2 8C2 4.68629 4.68629 2 8 2C9.84804 2 11.5069 2.84286 12.6 4.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      <path d="M12 2V4.5H9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Refresh
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="loading">Loading courses...</div>
              ) : (
                <div className="users-table-container">
                  <table className="users-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Title</th>
                        <th>Category</th>
                        <th>Duration</th>
                        <th>Instructor</th>
                        <th>Original Price</th>
                        <th>Price</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCourses.map((course) => (
                        <tr key={course.id}>
                          {editingCourse === course.id ? (
                            <>
                              <td>{course.id}</td>
                              <td>
                                <input
                                  type="text"
                                  value={courseEditForm.title}
                                  onChange={(e) => setCourseEditForm({ ...courseEditForm, title: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <select
                                  value={courseEditForm.category}
                                  onChange={(e) => setCourseEditForm({ ...courseEditForm, category: e.target.value })}
                                  className="edit-select"
                                >
                                  <option value="Programming">Programming</option>
                                  <option value="Web Development">Web Development</option>
                                  <option value="Core Concepts">Core Concepts</option>
                                  <option value="Database">Database</option>
                                </select>
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={courseEditForm.duration}
                                  onChange={(e) => setCourseEditForm({ ...courseEditForm, duration: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <input
                                  type="text"
                                  value={courseEditForm.instructor}
                                  onChange={(e) => setCourseEditForm({ ...courseEditForm, instructor: e.target.value })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  value={courseEditForm.originalPrice}
                                  onChange={(e) => setCourseEditForm({ ...courseEditForm, originalPrice: parseInt(e.target.value) })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <input
                                  type="number"
                                  value={courseEditForm.price}
                                  onChange={(e) => setCourseEditForm({ ...courseEditForm, price: parseInt(e.target.value) })}
                                  className="edit-input"
                                />
                              </td>
                              <td>
                                <div className="action-buttons">
                                  <button 
                                    className="save-btn"
                                    onClick={() => handleUpdateCourse(course.id)}
                                  >
                                    Save
                                  </button>
                                  <button 
                                    className="cancel-btn"
                                    onClick={handleCancelEditCourse}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td>{course.id}</td>
                              <td>{course.title}</td>
                              <td>
                                <span className="category-badge" style={{ backgroundColor: course.color }}>
                                  {course.category}
                                </span>
                              </td>
                              <td>{course.duration}</td>
                              <td>{course.instructor}</td>
                              <td>₹{course.originalPrice}</td>
                              <td>₹{course.price}</td>
                              <td>
                                <div className="action-buttons">
                                  <button 
                                    className="edit-btn"
                                    onClick={() => handleEditCourse(course)}
                                  >
                                    Edit
                                  </button>
                                  <button 
                                    className="delete-btn"
                                    onClick={() => handleDeleteCourse(course.id)}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {filteredCourses.length === 0 && (
                    <div className="no-data">
                      {courseSearchQuery ? 'No courses found matching your search' : 'No courses found'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'courseDetails' && (
            <div className="course-details-section">
              <div className="section-header">
                <h2>All Course Details</h2>
                <div className="header-actions">
                  <div className="search-bar">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    <input
                      type="text"
                      placeholder="Search by course ID or title..."
                      value={courseDetailSearchQuery}
                      onChange={(e) => setCourseDetailSearchQuery(e.target.value)}
                    />
                  </div>
                  <button className="add-btn" onClick={() => setShowAddCourseDetailModal(true)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"/>
                      <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Add Course Detail
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="loading-state">Loading course details...</div>
              ) : (
                <div className="table-container">
                  {courseDetails.filter(detail => {
                    const course = courses.find(c => c.id === detail.courseId);
                    const courseName = course ? course.title.toLowerCase() : '';
                    const query = courseDetailSearchQuery.toLowerCase();
                    return detail.courseId.toString().includes(query) || courseName.includes(query);
                  }).length > 0 ? (
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>Course ID</th>
                          <th>Course Title</th>
                          <th>Rating</th>
                          <th>Students</th>
                          <th>Modules</th>
                          <th>Reviews</th>
                          <th>Rating Distribution</th>
                          <th>Overview</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {courseDetails
                          .filter(detail => {
                            const course = courses.find(c => c.id === detail.courseId);
                            const courseName = course ? course.title.toLowerCase() : '';
                            const query = courseDetailSearchQuery.toLowerCase();
                            return detail.courseId.toString().includes(query) || courseName.includes(query);
                          })
                          .map((detail) => {
                            const course = courses.find(c => c.id === detail.courseId);
                            const modulesCount = detail.modules ? JSON.parse(detail.modules).length : 0;
                            const reviewsCount = detail.reviews ? JSON.parse(detail.reviews).length : 0;

                            return (
                              <tr key={detail.id}>
                                <td>{detail.id}</td>
                                <td>{detail.courseId}</td>
                                <td>{course ? course.title : 'Course Not Found'}</td>
                                <td>{detail.rating}</td>
                                <td>{detail.students}</td>
                                <td>{modulesCount} modules</td>
                                <td>{reviewsCount} reviews</td>
                                <td>
                                  {detail.ratingDistribution ? 
                                    `${JSON.parse(detail.ratingDistribution).length} levels` : 
                                    'Not set'}
                                </td>
                                <td>
                                  {detail.overview ? 
                                    `${JSON.parse(detail.overview).learn?.length || 0} items` : 
                                    'Not set'}
                                </td>
                                <td>
                                  <div className="action-buttons">
                                    <button className="edit-btn" onClick={() => handleEditCourseDetail(detail)}>Edit</button>
                                    <button className="delete-btn" onClick={() => handleDeleteCourseDetail(detail.id)}>Delete</button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  ) : (
                    <div className="no-results">
                      {courseDetailSearchQuery ? 'No course details found matching your search' : 'No course details found'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'syllabus' && (
            <div className="syllabus-section">
              <div className="section-header">
                <h2>Syllabus Management</h2>
              </div>

              <div className="syllabus-content-wrapper">
                <div className="syllabus-selector-panel">
                  <div className="selector-group">
                    <label>Select Course</label>
                    <select 
                      value={selectedCourse?.id || ''} 
                      onChange={(e) => handleCourseSelect(e.target.value)}
                      className="syllabus-select"
                    >
                      <option value="">Choose a course...</option>
                      {courses.map(course => (
                        <option key={course.id} value={course.id}>
                          {course.title} ({course.category})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedCourse && courseDetails.find(cd => cd.courseId === selectedCourse.id) && (
                    <div className="selector-group">
                      <label>Select Module</label>
                      <select 
                        value={selectedModule?.index ?? ''} 
                        onChange={(e) => handleModuleSelect(parseInt(e.target.value))}
                        className="syllabus-select"
                      >
                        <option value="">Choose a module...</option>
                        {(() => {
                          const courseDetail = courseDetails.find(cd => cd.courseId === selectedCourse.id);
                          const modules = typeof courseDetail.modules === 'string' 
                            ? JSON.parse(courseDetail.modules) 
                            : courseDetail.modules;
                          return modules.map((module, index) => (
                            <option key={index} value={index}>
                              {module.title} ({module.lessons} lessons)
                            </option>
                          ));
                        })()}
                      </select>
                    </div>
                  )}

                {/* Upload PDF Button for Syllabus - show when a course is selected */}
                {selectedCourse && (
                  <div className="selector-group">
                    <label>Upload Syllabus PDF</label>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={async (e) => {
                        if (!e.target.files || e.target.files.length === 0) return;
                        const file = e.target.files[0];
                        if (!selectedCourse) return;
                        const formData = new FormData();
                        formData.append('pdf', file);
                        formData.append('courseId', selectedCourse.id);
                        try {
                          const response = await fetch(`${API_BASE_URL}/api/syllabus/upload-pdf`, {
                            method: 'POST',
                            body: formData,
                            credentials: 'include',
                          });
                          if (response.ok) {
                            showMessage('success', 'PDF uploaded successfully!');
                          } else {
                            showMessage('error', 'Failed to upload PDF');
                          }
                        } catch (error) {
                          showMessage('error', 'Error uploading PDF: ' + error.message);
                        }
                      }}
                    />
                  </div>
                )}

                  {selectedModule && (
                    <div className="selector-group">
                      <label>Select Topic</label>
                      <select 
                        value={selectedTopic || ''} 
                        onChange={(e) => handleTopicSelect(e.target.value)}
                        className="syllabus-select"
                      >
                        <option value="">Choose a topic...</option>
                        {selectedModule.topics && selectedModule.topics.map((topic, index) => (
                          <option key={index} value={topic}>
                            {topic}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  {selectedTopic && (
                    <div className="syllabus-status-badge">
                      Status: <span className={`status-${syllabusStatus.toLowerCase()}`}>{syllabusStatus}</span>
                    </div>
                  )}
                </div>

                {selectedTopic && (
                  <div className="syllabus-editor-panel">
                    <div className="editor-toolbar">
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<h2>', '</h2>')}
                        title="Heading"
                      >
                        <strong>H</strong>
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<h3>', '</h3>')}
                        title="Subheading"
                      >
                        <strong>h</strong>
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<strong>', '</strong>')}
                        title="Bold"
                      >
                        <strong>B</strong>
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<em>', '</em>')}
                        title="Italic"
                      >
                        <em>I</em>
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<code>', '</code>')}
                        title="Inline Code"
                      >
                        {'</>'}
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<ul>\n<li>', '</li>\n</ul>')}
                        title="Unordered List"
                      >
                        • List
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<ol>\n<li>', '</li>\n</ol>')}
                        title="Ordered List"
                      >
                        1. List
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<pre><code class="language-cpp">\n', '\n</code></pre>')}
                        title="Code Block"
                      >
                        Code Block
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<img src="IMAGE_URL" alt="description" />')}
                        title="Insert Image"
                      >
                        🖼️ Image
                      </button>
                      <button 
                        className="toolbar-btn" 
                        onClick={() => insertFormatting('<p>', '</p>')}
                        title="Paragraph"
                      >
                        ¶
                      </button>
                      <div className="toolbar-divider"></div>
                      <button 
                        className="toolbar-btn preview-btn" 
                        onClick={() => setShowPreview(!showPreview)}
                        title="Toggle Preview"
                      >
                        {showPreview ? '✏️ Edit' : '👁️ Preview'}
                      </button>
                    </div>

                    {!showPreview ? (
                      <textarea
                        className="syllabus-editor"
                        value={syllabusContent}
                        onChange={(e) => setSyllabusContent(e.target.value)}
                        placeholder="Write your syllabus content here using HTML formatting...

Examples:
<h2>Introduction to C++</h2>
<p>C++ is a powerful programming language...</p>

<h3>Key Concepts</h3>
<ul>
  <li>Object-Oriented Programming</li>
  <li>Memory Management</li>
</ul>

<pre><code class='language-cpp'>
#include &lt;iostream&gt;
int main() {
    std::cout &lt;&lt; &quot;Hello World&quot;;
    return 0;
}
</code></pre>

<img src='https://example.com/image.png' alt='C++ Logo' />
"
                      />
                    ) : (
                      <div className="syllabus-preview">
                        <div 
                          className="learn-page-content-display"
                          dangerouslySetInnerHTML={{ __html: syllabusContent }}
                        />
                      </div>
                    )}

                    <div className="editor-actions">
                      <button 
                        className="save-draft-btn" 
                        onClick={() => handleSaveSyllabus('DRAFT')}
                      >
                        💾 Save as Draft
                      </button>
                      <button 
                        className="publish-btn" 
                        onClick={() => handleSaveSyllabus('PUBLISHED')}
                      >
                        ✅ Publish
                      </button>
                    </div>
                  </div>
                )}

                {!selectedTopic && (
                  <div className="empty-state">
                    <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <polyline points="10 9 9 9 8 9"></polyline>
                    </svg>
                    <p>Select a course, module, and topic to start editing syllabus</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'bookings' && (
            <div className="bookings-section">
              <div className="section-header">
                <h2>All Enrollments</h2>
                <div className="header-actions">
                  <div className="search-bar">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="11" cy="11" r="8"/>
                      <path d="m21 21-4.35-4.35"/>
                    </svg>
                    <input
                      type="text"
                      placeholder="Search by user, course..."
                      value={enrollmentSearchQuery}
                      onChange={(e) => setEnrollmentSearchQuery(e.target.value)}
                    />
                  </div>
                  <button className="add-btn" onClick={() => setShowAddEnrollmentModal(true)}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"/>
                      <line x1="5" y1="12" x2="19" y2="12"/>
                    </svg>
                    Add Enrollment
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="loading-state">Loading enrollments...</div>
              ) : (
                <div className="table-container">
                  {filteredEnrollments.length > 0 ? (
                    <table className="admin-table">
                      <thead>
                        <tr>
                          <th>ID</th>
                          <th>User Name</th>
                          <th>User Email</th>
                          <th>Course Title</th>
                          <th>Category</th>
                          <th>Price</th>
                          <th>Progress</th>
                          <th>Enrolled Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEnrollments.map((enrollment) => (
                          <tr key={enrollment.id}>
                            <td>{enrollment.id}</td>
                            <td>{enrollment.userName}</td>
                            <td>{enrollment.userEmail}</td>
                            <td>{enrollment.courseTitle}</td>
                            <td>
                              <span className="category-badge" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                                {enrollment.courseCategory}
                              </span>
                            </td>
                            <td>₹{enrollment.coursePrice || 0}</td>
                            <td>{enrollment.progress || 0}%</td>
                            <td>{new Date(enrollment.enrolledAt).toLocaleDateString()}</td>
                            <td>
                              <div className="action-buttons">
                                <button className="delete-btn" onClick={() => handleDeleteEnrollment(enrollment.id)}>Delete</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <div className="no-results">
                      {enrollmentSearchQuery ? 'No enrollments found matching your search' : 'No enrollments found'}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New User</h2>
              <button className="close-modal" onClick={() => setShowAddModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>First Name *</label>
                <input
                  type="text"
                  value={newUserForm.firstName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, firstName: e.target.value })}
                  placeholder="Enter first name"
                />
              </div>
              <div className="form-group">
                <label>Last Name *</label>
                <input
                  type="text"
                  value={newUserForm.lastName}
                  onChange={(e) => setNewUserForm({ ...newUserForm, lastName: e.target.value })}
                  placeholder="Enter last name"
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={newUserForm.email}
                  onChange={(e) => setNewUserForm({ ...newUserForm, email: e.target.value })}
                  placeholder="Enter email"
                />
              </div>
              <div className="form-group">
                <label>Mobile Number *</label>
                <input
                  type="text"
                  value={newUserForm.mobileNumber}
                  onChange={(e) => setNewUserForm({ ...newUserForm, mobileNumber: e.target.value })}
                  placeholder="Enter mobile number"
                />
              </div>
              <div className="form-group">
                <label>Password *</label>
                <input
                  type="password"
                  value={newUserForm.password}
                  onChange={(e) => setNewUserForm({ ...newUserForm, password: e.target.value })}
                  placeholder="Enter password"
                />
              </div>
              <div className="form-group">
                <label>Role *</label>
                <select
                  value={newUserForm.role}
                  onChange={(e) => setNewUserForm({ ...newUserForm, role: e.target.value })}
                >
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowAddModal(false)}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleAddUser}>
                Add User
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddCourseModal && (
        <div className="modal-overlay" onClick={() => setShowAddCourseModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Course</h2>
              <button className="close-modal" onClick={() => setShowAddCourseModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Title *</label>
                <input
                  type="text"
                  value={newCourseForm.title}
                  onChange={(e) => setNewCourseForm({ ...newCourseForm, title: e.target.value })}
                  placeholder="Enter course title"
                />
              </div>
              <div className="form-group">
                <label>Description *</label>
                <textarea
                  value={newCourseForm.description}
                  onChange={(e) => setNewCourseForm({ ...newCourseForm, description: e.target.value })}
                  placeholder="Enter course description"
                  rows="4"
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category *</label>
                  <select
                    value={newCourseForm.category}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, category: e.target.value })}
                  >
                    <option value="Programming">Programming</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Core Concepts">Core Concepts</option>
                    <option value="Database">Database</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    value={newCourseForm.duration}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, duration: e.target.value })}
                    placeholder="e.g., 3 Months"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Instructor</label>
                  <input
                    type="text"
                    value={newCourseForm.instructor}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, instructor: e.target.value })}
                    placeholder="Enter instructor name"
                  />
                </div>
                <div className="form-group">
                  <label>Image URL</label>
                  <input
                    type="text"
                    value={newCourseForm.image}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, image: e.target.value })}
                    placeholder="/course-image.jpg"
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Original Price (₹)</label>
                  <input
                    type="number"
                    value={newCourseForm.originalPrice}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, originalPrice: parseInt(e.target.value) || 0 })}
                    placeholder="299"
                  />
                </div>
                <div className="form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    value={newCourseForm.price}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, price: parseInt(e.target.value) || 0 })}
                    placeholder="99"
                  />
                </div>
                <div className="form-group">
                  <label>Color</label>
                  <input
                    type="color"
                    value={newCourseForm.color}
                    onChange={(e) => setNewCourseForm({ ...newCourseForm, color: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowAddCourseModal(false)}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleAddCourse}>
                Add Course
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddCourseDetailModal && (
        <div className="modal-overlay" onClick={() => setShowAddCourseDetailModal(false)}>
          <div className="modal-content modal-large" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Course Detail</h2>
              <button className="close-modal" onClick={() => setShowAddCourseDetailModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select Course *</label>
                <select
                  value={courseDetailForm.courseId || ''}
                  onChange={(e) => setCourseDetailForm({ ...courseDetailForm, courseId: parseInt(e.target.value) })}
                >
                  <option value="">-- Select a Course --</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.id} - {course.title}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="form-row">
                <div className="form-group">
                  <label>Rating</label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="5"
                    value={courseDetailForm.rating || '4.5'}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, rating: parseFloat(e.target.value) })}
                    placeholder="4.5"
                  />
                </div>
                <div className="form-group">
                  <label>Students</label>
                  <input
                    type="text"
                    value={courseDetailForm.students || '0'}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, students: e.target.value })}
                    placeholder="1.5K"
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Modules (JSON Array)</label>
                <textarea
                  value={courseDetailForm.modules || ''}
                  onChange={(e) => setCourseDetailForm({ ...courseDetailForm, modules: e.target.value })}
                  placeholder='[{"id":1,"title":"Module 1","lessons":10,"duration":"3 hours","topics":["Topic 1","Topic 2"]}]'
                  rows="6"
                />
                <small>Format: Array of objects with id, title, lessons, duration, topics</small>
              </div>

              <div className="form-group">
                <label>Reviews (JSON Array)</label>
                <textarea
                  value={courseDetailForm.reviews || ''}
                  onChange={(e) => setCourseDetailForm({ ...courseDetailForm, reviews: e.target.value })}
                  placeholder='[{"id":1,"name":"John Doe","avatar":"J","rating":5,"time":"1 Month","comment":"Excellent course!"}]'
                  rows="6"
                />
                <small>Format: Array of objects with id, name, avatar, rating, time, comment</small>
              </div>

              <div className="form-group">
                <label>Rating Distribution (JSON Array)</label>
                <textarea
                  value={courseDetailForm.ratingDistribution || ''}
                  onChange={(e) => setCourseDetailForm({ ...courseDetailForm, ratingDistribution: e.target.value })}
                  placeholder='[{"stars":5,"count":180,"percentage":72},{"stars":4,"count":50,"percentage":20}]'
                  rows="4"
                />
                <small>Format: Array of objects with stars, count, percentage</small>
              </div>

              <div className="form-group">
                <label>Overview (JSON Object)</label>
                <textarea
                  value={courseDetailForm.overview || ''}
                  onChange={(e) => setCourseDetailForm({ ...courseDetailForm, overview: e.target.value })}
                  placeholder='{"learn":["Skill 1","Skill 2"],"prerequisites":["Req 1"],"features":["Feature 1"]}'
                  rows="6"
                />
                <small>Format: Object with learn, prerequisites, features arrays</small>
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowAddCourseDetailModal(false)}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleAddCourseDetail}>
                Add Course Detail
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddEnrollmentModal && (
        <div className="modal-overlay" onClick={() => setShowAddEnrollmentModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add New Enrollment</h2>
              <button className="close-modal" onClick={() => setShowAddEnrollmentModal(false)}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Select User *</label>
                <select
                  value={newEnrollmentForm.userId}
                  onChange={(e) => setNewEnrollmentForm({ ...newEnrollmentForm, userId: e.target.value })}
                >
                  <option value="">Choose a user</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.firstName} {user.lastName} ({user.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Select Course *</label>
                <select
                  value={newEnrollmentForm.courseId}
                  onChange={(e) => setNewEnrollmentForm({ ...newEnrollmentForm, courseId: e.target.value })}
                >
                  <option value="">Choose a course</option>
                  {courses.map(course => (
                    <option key={course.id} value={course.id}>
                      {course.title} ({course.category})
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="modal-footer">
              <button className="cancel-btn" onClick={() => setShowAddEnrollmentModal(false)}>
                Cancel
              </button>
              <button className="submit-btn" onClick={handleAddEnrollment}>
                Add Enrollment
              </button>
            </div>
          </div>
        </div>
      )}

      {showCourseDetailEditModal && (
        <div className="admin-course-detail-edit-modal-overlay" onClick={handleCancelEditCourseDetail}>
          <div className="admin-course-detail-edit-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="admin-course-detail-edit-modal-header">
              <h2>Edit Course Detail</h2>
              <button className="admin-course-detail-edit-close-btn" onClick={handleCancelEditCourseDetail}>
                ×
              </button>
            </div>
            <div className="admin-course-detail-edit-modal-body">
              <div className="admin-course-detail-edit-form-grid">
                <div className="admin-course-detail-edit-form-group">
                  <label>Course *</label>
                  <select
                    value={courseDetailForm.courseId || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, courseId: parseInt(e.target.value) })}
                    className="admin-course-detail-edit-select"
                  >
                    <option value="">Select Course</option>
                    {courses.map(c => (
                      <option key={c.id} value={c.id}>{c.id} - {c.title}</option>
                    ))}
                  </select>
                </div>

                <div className="admin-course-detail-edit-form-group">
                  <label>Rating *</label>
                  <input
                    type="number"
                    step="0.1"
                    value={courseDetailForm.rating || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, rating: parseFloat(e.target.value) })}
                    className="admin-course-detail-edit-input"
                    placeholder="4.5"
                  />
                </div>

                <div className="admin-course-detail-edit-form-group">
                  <label>Students</label>
                  <input
                    type="text"
                    value={courseDetailForm.students || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, students: e.target.value })}
                    className="admin-course-detail-edit-input"
                    placeholder="1000"
                  />
                </div>

                <div className="admin-course-detail-edit-form-group admin-course-detail-full-width">
                  <label>Modules (JSON Array) *</label>
                  <textarea
                    value={courseDetailForm.modules || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, modules: e.target.value })}
                    className="admin-course-detail-edit-textarea"
                    placeholder='[{"id":1,"title":"Module 1","lessons":10,"duration":"3 hours","topics":["Topic 1","Topic 2"]}]'
                    rows="4"
                  />
                </div>

                <div className="admin-course-detail-edit-form-group admin-course-detail-full-width">
                  <label>Reviews (JSON Array)</label>
                  <textarea
                    value={courseDetailForm.reviews || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, reviews: e.target.value })}
                    className="admin-course-detail-edit-textarea"
                    placeholder='[{"id":1,"name":"John Doe","avatar":"J","rating":5,"time":"1 month ago","comment":"Great course!"}]'
                    rows="4"
                  />
                </div>

                <div className="admin-course-detail-edit-form-group admin-course-detail-full-width">
                  <label>Rating Distribution (JSON Array)</label>
                  <textarea
                    value={courseDetailForm.ratingDistribution || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, ratingDistribution: e.target.value })}
                    className="admin-course-detail-edit-textarea"
                    placeholder='[{"stars":5,"count":180,"percentage":72},{"stars":4,"count":40,"percentage":16}]'
                    rows="4"
                  />
                </div>

                <div className="admin-course-detail-edit-form-group admin-course-detail-full-width">
                  <label>Overview (JSON Object)</label>
                  <textarea
                    value={courseDetailForm.overview || ''}
                    onChange={(e) => setCourseDetailForm({ ...courseDetailForm, overview: e.target.value })}
                    className="admin-course-detail-edit-textarea"
                    placeholder='{"learn":["Skill 1","Skill 2"],"prerequisites":["Requirement 1"],"features":["Feature 1"]}'
                    rows="4"
                  />
                </div>
              </div>
            </div>
            <div className="admin-course-detail-edit-modal-footer">
              <button className="admin-course-detail-cancel-btn" onClick={handleCancelEditCourseDetail}>
                Cancel
              </button>
              <button className="admin-course-detail-save-btn" onClick={() => handleUpdateCourseDetail(editingCourseDetail)}>
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
