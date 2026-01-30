import { useState } from 'react';
import './FAQ.css';

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  const faqs = [
    {
      category: 'General',
      questions: [
        {
          question: 'What is Teachy Techie?',
          answer: 'Teachy Techie is a comprehensive online learning platform that provides industry-ready courses in programming, web development, databases, and core engineering concepts. We empower learners worldwide with quality education and practical skills needed for career success.'
        },
        {
          question: 'Do I need any prior experience to start learning?',
          answer: 'No prior experience is required! Our courses are designed for learners at all levels - from complete beginners to advanced professionals. Each course clearly states its prerequisites, and we have courses suitable for everyone.'
        },
        {
          question: 'How are the courses structured?',
          answer: 'Each course is divided into comprehensive modules with video lessons, hands-on projects, and exercises. You\'ll learn through a combination of theoretical concepts and practical applications, ensuring you gain real-world skills.'
        }
      ]
    },
    {
      category: 'Courses & Learning',
      questions: [
        {
          question: 'What courses are available on Teachy Techie?',
          answer: 'We offer courses in four main categories: Programming (C, C++, Python), Web Development (HTML, CSS, JavaScript, React), Core Engineering Concepts (Operating Systems, Data Structures), and Databases (SQL, Database Fundamentals). Each course is designed by industry experts.'
        },
        {
          question: 'Do I get a certificate after completing a course?',
          answer: 'Yes! Upon successful completion of any course, you\'ll receive a certificate of completion that you can add to your resume and share on professional networks like LinkedIn.'
        },
        {
          question: 'How long does it take to complete a course?',
          answer: 'Course duration varies from 20 to 40+ hours depending on the subject. However, since you can learn at your own pace, the actual completion time depends on how much time you dedicate to learning each week.'
        }
      ]
    },
    {
      category: 'Pricing & Payment',
      questions: [
        {
          question: 'Are the courses free?',
          answer: 'We offer both free and premium courses. Many foundational courses are completely free, while advanced and specialized courses require a one-time payment. Check individual course pages for specific pricing.'
        },
        {
          question: 'Is there a subscription model?',
          answer: 'Currently, we offer one-time payments for premium courses with lifetime access. There are no recurring subscription fees - pay once and learn forever.'
        },
        {
          question: 'What payment methods do you accept?',
          answer: 'We accept all major payment methods including credit/debit cards, UPI, and digital wallets. All payments are processed securely through encrypted payment gateways.'
        }
      ]
    },
    {
      category: 'Learning Support',
      questions: [
        {
          question: 'Will I get support if I have questions?',
          answer: 'Absolutely! Each course has a dedicated Q&A section where you can ask questions. You can also join our active community of learners and instructors who are always ready to help.'
        },
        {
          question: 'Can I download course materials?',
          answer: 'Yes! Most courses include downloadable resources such as code files, PDFs, cheat sheets, and project templates that you can keep forever.'
        },
        {
          question: 'Is there a community forum?',
          answer: 'Yes! We have an active community where you can connect with fellow learners, share your projects, ask questions, and collaborate on assignments.'
        }
      ]
    },
    {
      category: 'Career & Placement',
      questions: [
        {
          question: 'Will these courses help me get a job?',
          answer: 'Our courses are designed to provide industry-ready skills. With a 90% job placement rate among our students, we focus on practical, real-world projects that employers value. Many students have successfully transitioned to tech careers after completing our courses.'
        },
        {
          question: 'Do you provide job placement assistance?',
          answer: 'Yes! We offer career guidance, resume reviews, interview preparation resources, and connect students with job opportunities through our network of partner companies.'
        },
        {
          question: 'Can I showcase my projects to employers?',
          answer: 'Absolutely! Each course includes hands-on projects that you can add to your portfolio. We encourage you to showcase your completed projects on GitHub, LinkedIn, and your personal portfolio.'
        }
      ]
    },
  ];

  return (
    <div className="faq-page">
      {/* Hero Section */}
      <section className="faq-hero">
        <div className="container">
          <div className="faq-hero-content">
            <h1 className="faq-hero-title">
              Frequently Asked{' '}
              <span className="faq-highlight">Questions</span>
            </h1>
            <p className="faq-hero-description">
              Find answers to common questions about Teachy Techie courses, enrollment, learning, and more.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ Content */}
      <section className="faq-content">
        <div className="container">
          <div className="faq-intro">
            <p>
              Can't find what you're looking for? Feel free to{' '}
              <a href="#community" className="faq-link">contact our support team</a> or join our{' '}
              <a href="#community" className="faq-link">community forum</a>.
            </p>
          </div>

          {faqs.map((section, sectionIndex) => (
            <div key={sectionIndex} className="faq-section">
              <h2 className="faq-category-title">{section.category}</h2>
              <div className="faq-list">
                {section.questions.map((faq, index) => {
                  const globalIndex = `${sectionIndex}-${index}`;
                  const isActive = activeIndex === globalIndex;

                  return (
                    <div
                      key={index}
                      className={`faq-item ${isActive ? 'active' : ''}`}
                    >
                      <button
                        className="faq-question"
                        onClick={() => toggleFAQ(globalIndex)}
                      >
                        <span className="faq-question-text">{faq.question}</span>
                        <svg
                          className={`faq-icon ${isActive ? 'rotated' : ''}`}
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M6 9L12 15L18 9"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                      <div className={`faq-answer ${isActive ? 'show' : ''}`}>
                        <p>{faq.answer}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Still Have Questions Section */}
      <section className="faq-cta">
        <div className="container">
          <div className="faq-cta-card">
            <div className="faq-cta-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M21 15C21 15.5304 20.7893 16.0391 20.4142 16.4142C20.0391 16.7893 19.5304 17 19 17H7L3 21V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H19C19.5304 3 20.0391 3.21071 20.4142 3.58579C20.7893 3.96086 21 4.46957 21 5V15Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h2 className="faq-cta-title">Still Have Questions?</h2>
            <p className="faq-cta-description">
              Our support team is here to help! Reach out to us through our community forum or send us a message.
            </p>
            <div className="faq-cta-buttons">
              <button className="faq-cta-btn primary">Contact Support</button>
              <button className="faq-cta-btn secondary">Join Community</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FAQ;
