import { useState } from 'react';
import './SignUp.css';
import API_BASE_URL from '../config';
import { encryptCredential, hashPassword, antiTimingDelay, createSecureSession } from '../utils/security';

const SignUp = ({ onLoginClick, onClose, onRegister }) => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    mobileNumber: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    // First Name validation
    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    // Last Name validation
    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    // Mobile Number validation
    if (!formData.mobileNumber.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    } else if (!/^\d{10}$/.test(formData.mobileNumber)) {
      newErrors.mobileNumber = 'Please enter a valid 10-digit mobile number';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Confirm Password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setErrors({});
      setSuccessMessage('');
      
      try {
        // Add anti-timing attack delay
        await antiTimingDelay();
        
        // Encrypt sensitive data before sending
        const encryptedEmail = encryptCredential(formData.email);
        const encryptedMobile = encryptCredential(formData.mobileNumber);
        const hashedPassword = await hashPassword(formData.password);
        
        // Create an abort controller for timeout
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout
        
        const response = await fetch(`${API_BASE_URL}/api/users/create`, {
          method: 'POST',
          credentials: 'include',
          mode: 'cors',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Security-Token': crypto.randomUUID(),
          },
          signal: controller.signal,
          body: JSON.stringify({
            firstName: formData.firstName,
            lastName: formData.lastName,
            mobileNumber: formData.mobileNumber,
            email: formData.email,
            password: formData.password,
            confirmPassword: formData.confirmPassword,
            encryptedEmail: encryptedEmail, // For security logging
            encryptedMobile: encryptedMobile, // For security logging
            hashedPassword: hashedPassword // For security verification
          })
        });
        
        clearTimeout(timeoutId);

        if (response.ok) {
          const userData = await response.json();
          
          // Create secure session
          const sessionToken = createSecureSession(userData);
          
          setSuccessMessage('Registration successful! Logging you in...');
          setTimeout(() => {
            onRegister({
              firstName: userData.firstName,
              lastName: userData.lastName,
              email: userData.email,
              mobileNumber: userData.mobileNumber,
              role: userData.role || 'user',
              id: userData.id,
              sessionToken: sessionToken
            });
            
            // Clear form data from memory
            setFormData({
              firstName: '',
              lastName: '',
              mobileNumber: '',
              email: '',
              password: '',
              confirmPassword: ''
            });
          }, 1000);
        } else {
          // Add delay even on error to prevent timing attacks
          await antiTimingDelay();
          
          let errorMsg = 'Registration failed. Please try again.';
          try {
            const errorData = await response.json();
            if (errorData && errorData.message) {
              if (errorData.message.includes('Email already exists')) {
                errorMsg = 'Email already exists';
              } else if (errorData.message.includes('Mobile number already exists')) {
                errorMsg = 'Mobile number already exists';
              } else {
                errorMsg = errorData.message;
              }
            }
          } catch (e) {
            // fallback to text if not JSON
            const errorText = await response.text();
            if (errorText.includes('Email already exists')) {
              errorMsg = 'Email already exists';
            } else if (errorText.includes('Mobile number already exists')) {
              errorMsg = 'Mobile number already exists';
            } else if (errorText) {
              errorMsg = errorText;
            }
          }
          setErrors({ general: errorMsg });
        }
      } catch (error) {
        console.error('Registration error:', error);
        
        // Add delay on error to prevent timing attacks
        await antiTimingDelay();
        
        let errorMessage = 'Unable to connect to server. Please try again later.';
        
        if (error.name === 'AbortError') {
          errorMessage = 'Request timeout. The server is taking too long to respond. Please try again.';
        } else if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else if (error.message.includes('CORS')) {
          errorMessage = 'Connection blocked. Please refresh the page and try again.';
        }
        
        setErrors({ general: errorMessage });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-container">
        <button className="close-btn" onClick={onClose}>×</button>
        
        <div className="auth-header">
          <div className="auth-logo">
            <span className="auth-logo-orange">Teachy</span>
            <span className="auth-logo-violet">Techie</span>
          </div>
          <h2 className="auth-title">Create Account</h2>
          <p className="auth-subtitle">Join us and start your learning journey</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="alert alert-error">
              {errors.general}
            </div>
          )}
          
          {successMessage && (
            <div className="alert alert-success">
              {successMessage}
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                className={errors.firstName ? 'error' : ''}
                placeholder="Enter your first name"
              />
              {errors.firstName && <span className="error-message">{errors.firstName}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                className={errors.lastName ? 'error' : ''}
                placeholder="Enter your last name"
              />
              {errors.lastName && <span className="error-message">{errors.lastName}</span>}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="mobileNumber">Mobile Number</label>
            <input
              type="tel"
              id="mobileNumber"
              name="mobileNumber"
              value={formData.mobileNumber}
              onChange={handleChange}
              className={errors.mobileNumber ? 'error' : ''}
              placeholder="Enter your 10-digit mobile number"
              maxLength="10"
            />
            {errors.mobileNumber && <span className="error-message">{errors.mobileNumber}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'error' : ''}
              placeholder="Enter your email"
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPassword ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? 'error' : ''}
                placeholder="Create a password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="password-input-wrapper">
              <input
                type={showConfirmPassword ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                className={errors.confirmPassword ? 'error' : ''}
                placeholder="Confirm your password"
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>

          <button type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? 'Creating Account...' : 'Sign Up'}
          </button>

          <div className="auth-footer">
            <span>Already have an account? </span>
            <a href="#login" className="auth-link" onClick={(e) => { e.preventDefault(); onLoginClick(); }}>
              Log in
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignUp;