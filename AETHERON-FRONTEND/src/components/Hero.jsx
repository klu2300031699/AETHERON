import { useState } from 'react';
import './Hero.css';

const Hero = ({ onSearch }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = () => {
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
      setSearchQuery('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  return (
    <section className="hero">
      <div className="container">
        <div className="hero-content">
          <div className="hero-left">
            <h1 className="hero-title">
              Empowering learners for{' '}
              <span className="hero-highlight">future-ready </span>
              <span className="hero-violet">success.</span>
            </h1>
            
            <p className="hero-description">
              Where knowledge meets opportunity, empowering every learner’s journey.
            </p>
            
            <div className="search-container">
              <input 
                type="text" 
                className="search-input" 
                placeholder="Search for courses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
              />
              <button className="search-btn" onClick={handleSearch}>
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M9 17C13.4183 17 17 13.4183 17 9C17 4.58172 13.4183 1 9 1C4.58172 1 1 4.58172 1 9C1 13.4183 4.58172 17 9 17Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M19 19L14.65 14.65" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            </div>
          </div>
          
          <div className="hero-right">
            <div className="hero-visual">
              <div className="student-badge">
                <div className="badge-icon">👤</div>
                <div className="badge-info">
                  <span className="badge-number">0.1K</span>
                  <span className="badge-text">Assorted Students</span>
                </div>
              </div>
              
              <div className="student-image">
                <div className="image-placeholder">
                  <div className="student-silhouette">🎓</div>
                </div>
              </div>
              
              <div className="learning-chart">
                <div className="chart-header">Learning Chart</div>
                <div className="chart-bars">
                  <div className="chart-bar" style={{height: '40%'}}></div>
                  <div className="chart-bar" style={{height: '70%'}}></div>
                  <div className="chart-bar" style={{height: '50%'}}></div>
                  <div className="chart-bar" style={{height: '60%'}}></div>
                  <div className="chart-bar" style={{height: '80%'}}></div>
                  <div className="chart-bar" style={{height: '90%'}}></div>
                </div>
              </div>
              
              <div className="decorative-circles">
                <div className="circle circle-1"></div>
                <div className="circle circle-2"></div>
                <div className="circle circle-3"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
