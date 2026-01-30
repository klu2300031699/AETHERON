import { useState } from 'react';
import './Login.css';
import API_BASE_URL from '../config';
import { encryptCredential, hashPassword, antiTimingDelay, createSecureSession } from '../utils/security';

const Login = ({ onSignUpClick, onClose, onLogin }) => {
  const [formData, setFormData] = useState({
    emailOrMobile: '',
    password: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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

    // Email or Mobile validation
    if (!formData.emailOrMobile.trim()) {
      newErrors.emailOrMobile = 'Email or mobile number is required';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (validateForm()) {
      setIsLoading(true);
      setErrors({});
      
      try {
        // Add anti-timing attack delay
        await antiTimingDelay();
        
        // Encrypt credentials before sending
        const encryptedEmail = encryptCredential(formData.emailOrMobile);
        const hashedPassword = await hashPassword(formData.password);
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);
        
        const response = await fetch(`${API_BASE_URL}/api/users/login`, {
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
            emailOrMobile: formData.emailOrMobile, // Backend needs plain for DB lookup
            password: formData.password, // Backend will hash
            encryptedEmail: encryptedEmail, // For security logging
            hashedPassword: hashedPassword // For security verification
          })
        });
        
        clearTimeout(timeoutId);

        if (response.ok) {
          const userData = await response.json();
          console.log('Login response userData:', userData);
          
          // Create secure session
          const sessionToken = createSecureSession(userData);
          
          // Store user data in localStorage if remember me is checked
          if (rememberMe) {
            // Store encrypted email
            localStorage.setItem('rememberedUser', encryptCredential(formData.emailOrMobile));
          }
          
          const userToSet = {
            firstName: userData.firstName,
            email: userData.email,
            mobileNumber: userData.mobileNumber,
            role: userData.role || 'user',
            id: userData.id,
            sessionToken: sessionToken
          };
          console.log('Calling onLogin with:', userToSet);
          onLogin(userToSet);
          
          // Clear form data from memory
          setFormData({ emailOrMobile: '', password: '' });
        } else {
          // Add delay even on error to prevent timing attacks
          await antiTimingDelay();
          
          // Parse the error response properly
          const errorData = await response.json();
          setErrors({ general: errorData.message || 'Incorrect email/mobile or password' });
        }
      } catch (error) {
        console.error('Login error:', error);
        
        // Add delay on error
        await antiTimingDelay();
        
        let errorMessage = 'Unable to connect to server. Please try again later.';
        
        if (error.name === 'AbortError') {
          errorMessage = 'Request timeout. Please check your connection and try again.';
        } else if (error.message === 'Failed to fetch' || error.message.includes('NetworkError')) {
          errorMessage = 'Network error. Please check your internet connection.';
        }
        
        setErrors({ general: errorMessage });
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="auth-overlay">
      <div className="auth-container login-container">
        <button className="close-btn" onClick={onClose}>×</button>
        
        <div className="auth-header">
          <div className="auth-logo">
            <span className="auth-logo-orange">Teachy</span>
            <span className="auth-logo-violet">Techie</span>
          </div>
          <h2 className="auth-title">Welcome Back!</h2>
          <p className="auth-subtitle">Login to continue your learning journey</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="alert alert-error">
              {errors.general}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="emailOrMobile">Email or Mobile Number</label>
            <input
              type="text"
              id="emailOrMobile"
              name="emailOrMobile"
              value={formData.emailOrMobile}
              onChange={handleChange}
              className={errors.emailOrMobile ? 'error' : ''}
              placeholder="Enter your email or mobile number"
            />
            {errors.emailOrMobile && <span className="error-message">{errors.emailOrMobile}</span>}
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
                placeholder="Enter your password"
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

          <div className="login-options">
            <label className="remember-me">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember me</span>
            </label>
            <a href="#forgot" className="forgot-password">Forgot Password?</a>
          </div>

          <button type="submit" className="submit-btn" disabled={isLoading}>
            {isLoading ? 'Logging in...' : 'Login'}
          </button>

          <div className="auth-footer">
            <span>Not having an account? </span>
            <a href="#signup" className="auth-link" onClick={(e) => { e.preventDefault(); onSignUpClick(); }}>
              Create Account
            </a>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;