import { useState, useEffect, useRef } from 'react';
import './TTCommunity.css';
import API_BASE_URL from '../config';

const TTCommunity = ({ user }) => {
  const [enrollments, setEnrollments] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [messages, setMessages] = useState([]);
  const [messageAttachments, setMessageAttachments] = useState({});
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const prevMessagesLengthRef = useRef(0);

  // Fetch user enrollments
  useEffect(() => {
    if (user) {
      fetchEnrollments();
    } else {
      setLoading(false);
    }
  }, [user]);

  // Fetch messages when course is selected
  useEffect(() => {
    if (selectedCourse) {
      fetchMessages();
      // Poll for new messages every 3 seconds
      const interval = setInterval(fetchMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedCourse]);

  // Scroll to bottom only when new messages are added
  useEffect(() => {
    if (messages.length > prevMessagesLengthRef.current) {
      scrollToBottom();
    }
    prevMessagesLengthRef.current = messages.length;
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchEnrollments = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/enrollments/user/${user.id}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setEnrollments(data);
        if (data.length > 0) {
          setSelectedCourse(data[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!selectedCourse) return;
    
    try {
      const response = await fetch(`${API_BASE_URL}/api/community/messages/${selectedCourse.courseId}`, {
        credentials: 'include'
      });
      if (response.ok) {
        const data = await response.json();
        setMessages(data);
        
        // Create file URLs for file/image messages
        const attachmentsMap = {};
        for (const msg of data) {
          if (msg.messageType !== 'TEXT' && msg.filename) {
            // Create URL for file download/display
            attachmentsMap[msg.id] = {
              fileName: msg.filename,
              fileType: msg.filetype,
              filePath: `${API_BASE_URL}/api/community/messages/${msg.id}/file`,
              fileSize: 0 // Size not needed for display
            };
          }
        }
        setMessageAttachments(attachmentsMap);
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      const formData = new FormData();
      formData.append('courseId', selectedCourse.courseId);
      formData.append('courseTitle', selectedCourse.courseTitle);
      formData.append('userId', user.id);
      formData.append('userName', user.firstName || user.email);
      formData.append('userEmail', user.email);
      formData.append('messageText', newMessage.trim());
      formData.append('messageType', 'TEXT');

      const response = await fetch(`${API_BASE_URL}/api/community/messages`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      if (response.ok) {
        setNewMessage('');
        fetchMessages();
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    // Check file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'];
    if (!allowedTypes.includes(file.type)) {
      alert('Only images (JPG, PNG, GIF), PDF, and PPT files are allowed');
      return;
    }

    setSending(true);
    try {
      const formData = new FormData();
      formData.append('courseId', selectedCourse.courseId);
      formData.append('courseTitle', selectedCourse.courseTitle);
      formData.append('userId', user.id);
      formData.append('userName', user.firstName || user.email);
      formData.append('userEmail', user.email);
      formData.append('messageText', `Shared a file: ${file.name}`);
      formData.append('messageType', file.type.startsWith('image/') ? 'IMAGE' : 'FILE');
      formData.append('file', file);

      const response = await fetch(`${API_BASE_URL}/api/community/messages`, {
        method: 'POST',
        credentials: 'include',
        body: formData
      });

      if (response.ok) {
        fetchMessages();
      } else {
        alert('Failed to upload file. Please try again.');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file. Please try again.');
    } finally {
      setSending(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday ' + date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ' ' + 
             date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }
  };

  const handleDownloadFile = async (messageId, filename) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/community/messages/${messageId}/file`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        alert('Failed to download file');
      }
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Error downloading file');
    }
  };

  // Not logged in
  if (!user) {
    return (
      <div className="ttcomm-page">
        <div className="ttcomm-hero">
          <div className="container">
            <h1 className="ttcomm-hero-title">
              Welcome to <span className="ttcomm-highlight">TT Community</span>
            </h1>
            <p className="ttcomm-hero-subtitle">Connect with fellow learners in your courses</p>
          </div>
        </div>
        <div className="ttcomm-content">
          <div className="ttcomm-empty-state">
            <svg className="ttcomm-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
            <h2>Please Sign In</h2>
            <p>You need to sign in to access the TT Community and connect with other learners.</p>
          </div>
        </div>
      </div>
    );
  }

  // No enrollments
  if (loading) {
    return (
      <div className="ttcomm-page">
        <div className="ttcomm-hero">
          <div className="container">
            <h1 className="ttcomm-hero-title">
              Welcome to <span className="ttcomm-highlight">TT Community</span>
            </h1>
          </div>
        </div>
        <div className="ttcomm-content">
          <div className="ttcomm-empty-state">
            <div className="ttcomm-loader"></div>
            <p>Loading your communities...</p>
          </div>
        </div>
      </div>
    );
  }

  if (enrollments.length === 0) {
    return (
      <div className="ttcomm-page">
        <div className="ttcomm-hero">
          <div className="container">
            <h1 className="ttcomm-hero-title">
              Welcome to <span className="ttcomm-highlight">TT Community</span>
            </h1>
            <p className="ttcomm-hero-subtitle">Connect with fellow learners in your courses</p>
          </div>
        </div>
        <div className="ttcomm-content">
          <div className="ttcomm-empty-state">
            <svg className="ttcomm-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
            <h2>No Course Communities Yet</h2>
            <p>Enroll in courses to join their communities and connect with other learners!</p>
            <button className="ttcomm-cta-btn" onClick={() => window.handleCoursesClick && window.handleCoursesClick()}>
              Browse Courses
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Has enrollments - show chat interface
  return (
    <div className="ttcomm-page">
      <div className="ttcomm-hero-small">
        <div className="container">
          <h1 className="ttcomm-hero-title-small">
            <span className="ttcomm-highlight">TT Community</span>
          </h1>
        </div>
      </div>

      <div className="ttcomm-chat-container">
        {/* Sidebar - Course List */}
        <div className="ttcomm-sidebar">
          <div className="ttcomm-sidebar-header">
            <h3>Your Communities</h3>
            <span className="ttcomm-badge">{enrollments.length}</span>
          </div>
          <div className="ttcomm-course-list">
            {enrollments.map((enrollment) => (
              <div
                key={enrollment.id}
                className={`ttcomm-course-item ${selectedCourse?.id === enrollment.id ? 'active' : ''}`}
                onClick={() => setSelectedCourse(enrollment)}
              >
                <div className="ttcomm-course-icon">
                  <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <div className="ttcomm-course-info">
                  <h4>{enrollment.courseTitle}</h4>
                  <p>{enrollment.courseCategory}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="ttcomm-chat-main">
          {/* Chat Header */}
          <div className="ttcomm-chat-header">
            <div className="ttcomm-chat-header-info">
              <h3>{selectedCourse?.courseTitle} Community</h3>
              <p>{enrollments.find(e => e.id === selectedCourse?.id)?.courseCategory}</p>
            </div>
          </div>

          {/* Messages Area */}
          <div className="ttcomm-messages">
            {messages.length === 0 ? (
              <div className="ttcomm-no-messages">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message, index) => {
                const isOwnMessage = message.userId === user.id;
                const showAvatar = index === 0 || messages[index - 1].userId !== message.userId;
                
                return (
                  <div
                    key={message.id}
                    className={`ttcomm-message ${isOwnMessage ? 'own' : 'other'}`}
                  >
                    {!isOwnMessage && showAvatar && (
                      <div className="ttcomm-avatar">
                        {message.userName.charAt(0).toUpperCase()}
                      </div>
                    )}
                    {!isOwnMessage && !showAvatar && <div className="ttcomm-avatar-spacer"></div>}

                    <div className="ttcomm-message-content">
                      {!isOwnMessage && showAvatar && (
                        <div className="ttcomm-message-name">{message.userName}</div>
                      )}
                      <div
                        className={`ttcomm-message-bubble ${message.messageType !== 'TEXT' ? 'has-file' : ''}`}
                        style={message.messageType !== 'TEXT' ? { background: 'none', boxShadow: 'none', padding: 0 } : {}}
                      >
                        {message.messageType === 'TEXT' ? (
                          <p>{message.messageText}</p>
                        ) : (
                          <div className="ttcomm-file-card">
                            <div className="ttcomm-file-card-icon">
                              {message.messageType === 'IMAGE' ? (
                                messageAttachments[message.id] ? (
                                  <img
                                    src={messageAttachments[message.id].filePath}
                                    alt={message.filename}
                                    className="ttcomm-file-card-image"
                                    onError={e => (e.target.style.display = 'none')}
                                  />
                                ) : (
                                  <svg viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
                                    <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
                                  </svg>
                                )
                              ) : (
                                <svg viewBox="0 0 24 24" fill="currentColor" width="48" height="48">
                                  <rect x="4" y="2" width="16" height="20" rx="4" fill="#e0e7ef"/>
                                  <path d="M8 6h8M8 10h8M8 14h4" stroke="#6366f1" strokeWidth="2" strokeLinecap="round"/>
                                  <rect x="10" y="16" width="4" height="2" rx="1" fill="#6366f1"/>
                                </svg>
                              )}
                            </div>
                            <div className="ttcomm-file-card-details">
                              <div className="ttcomm-file-card-name" title={message.filename}>{message.filename}</div>
                              <div className="ttcomm-file-card-type">{message.filetype || 'Unknown type'}</div>
                              <button
                                className="ttcomm-file-card-download"
                                onClick={e => {
                                  e.stopPropagation();
                                  handleDownloadFile(message.id, message.filename);
                                }}
                              >
                                <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18" style={{marginRight: '6px'}}>
                                  <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
                                </svg>
                                Download
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="ttcomm-message-time">{formatTime(message.createdAt)}</div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form className="ttcomm-input-area" onSubmit={handleSendMessage}>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              accept="image/*,.pdf,.ppt,.pptx"
            />
            <button
              type="button"
              className="ttcomm-attach-btn"
              onClick={() => fileInputRef.current?.click()}
              disabled={sending}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
              </svg>
            </button>
            <input
              type="text"
              className="ttcomm-message-input"
              placeholder="Type a message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              disabled={sending}
            />
            <button type="submit" className="ttcomm-send-btn" disabled={sending || !newMessage.trim()}>
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
              </svg>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TTCommunity;
