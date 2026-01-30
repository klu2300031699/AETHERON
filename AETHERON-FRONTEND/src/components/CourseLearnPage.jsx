import React, { useState, useEffect } from 'react';
import './CourseLearnPage.css';
import API_BASE_URL from '../config';

const CourseLearnPage = ({ course, user, onBack }) => {
  const [activeModule, setActiveModule] = useState(0);
  const [activeTopic, setActiveTopic] = useState(0);
  const [completedTopics, setCompletedTopics] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showCode, setShowCode] = useState(true);
  const [expandedModules, setExpandedModules] = useState([0]);
  const [modules, setModules] = useState([]);
  const [syllabusContent, setSyllabusContent] = useState('');
  const [loading, setLoading] = useState(true);
  const contentRef = React.useRef(null);

  // Fetch course modules and syllabus content from backend data
  useEffect(() => {
    if (course && course.id && user && user.id) {
      fetchCourseModules();
      fetchCompletedTopics();
    }
  }, [course, user]);

  useEffect(() => {
    if (modules.length > 0 && course) {
      fetchSyllabusContent();
    }
  }, [activeModule, activeTopic, modules, course]);

  // Sync progress when modules and completed topics are loaded
  useEffect(() => {
    if (modules.length > 0 && completedTopics.length >= 0 && user && course) {
      const totalTopics = modules.reduce((sum, module) => sum + (module.topics?.length || 0), 0);
      const progressPercentage = totalTopics > 0 ? Math.round((completedTopics.length / totalTopics) * 100) : 0;
      updateProgress(progressPercentage);
    }
  }, [modules, completedTopics]);

  // Auto-detect scroll to bottom and mark topic as completed
  useEffect(() => {
    const handleScroll = () => {
      if (!contentRef.current) return;
      
      const element = contentRef.current;
      const scrolledToBottom = element.scrollHeight - element.scrollTop - element.clientHeight < 50;
      
      if (scrolledToBottom) {
        const currentTopic = getCurrentTopicName();
        if (currentTopic && !completedTopics.includes(currentTopic)) {
          const updatedTopics = [...completedTopics, currentTopic];
          setCompletedTopics(updatedTopics);
          saveCompletedTopics(updatedTopics);
        }
      }
    };

    const element = contentRef.current;
    if (element) {
      element.addEventListener('scroll', handleScroll);
      return () => element.removeEventListener('scroll', handleScroll);
    }
  }, [completedTopics, activeModule, activeTopic, modules]);

  const fetchCourseModules = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/course-details/course/${course.id}`, {
        credentials: 'include'
      });
      
      if (response.ok) {
        const courseDetail = await response.json();
        const parsedModules = typeof courseDetail.modules === 'string' 
          ? JSON.parse(courseDetail.modules) 
          : courseDetail.modules;
        
        setModules(parsedModules || []);
        setLoading(false);
      } else {
        console.error('Failed to fetch course modules');
        setModules([]);
        setLoading(false);
      }
    } catch (error) {
      console.error('Error fetching course modules:', error);
      setModules([]);
      setLoading(false);
    }
  };

  const fetchCompletedTopics = async () => {
    if (!user || !course) return;
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/enrollments/completed-topics/${user.id}/${course.id}`,
        { credentials: 'include' }
      );
      
      if (response.ok) {
        const data = await response.json();
        const topics = JSON.parse(data.completedTopics || '[]');
        setCompletedTopics(topics);
      }
    } catch (error) {
      console.error('Error fetching completed topics:', error);
    }
  };

  const saveCompletedTopics = async (topics) => {
    if (!user || !course) return;
    
    try {
      // Save completed topics
      await fetch(
        `${API_BASE_URL}/api/enrollments/completed-topics/${user.id}/${course.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ completedTopics: JSON.stringify(topics) })
        }
      );
      
      // Calculate and update progress
      const totalTopics = modules.reduce((sum, module) => sum + (module.topics?.length || 0), 0);
      const progressPercentage = totalTopics > 0 ? Math.round((topics.length / totalTopics) * 100) : 0;
      
      // Update progress percentage
      await updateProgress(progressPercentage);
    } catch (error) {
      console.error('Error saving completed topics:', error);
    }
  };

  const updateProgress = async (progressPercentage) => {
    if (!user || !course) return;
    
    try {
      // First, get the enrollment ID
      const enrollmentResponse = await fetch(
        `${API_BASE_URL}/api/enrollments/user/${user.id}`,
        { credentials: 'include' }
      );
      
      if (enrollmentResponse.ok) {
        const enrollments = await enrollmentResponse.json();
        const enrollment = enrollments.find(e => e.courseId === course.id);
        
        if (enrollment) {
          // Update the progress
          await fetch(
            `${API_BASE_URL}/api/enrollments/progress/${enrollment.id}`,
            {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              credentials: 'include',
              body: JSON.stringify({ progress: progressPercentage })
            }
          );
        }
      }
    } catch (error) {
      console.error('Error updating progress:', error);
    }
  };

  const fetchSyllabusContent = async () => {
    if (!modules[activeModule] || !modules[activeModule].topics || !modules[activeModule].topics[activeTopic]) {
      setSyllabusContent('<p>No content available for this topic.</p>');
      return;
    }

    const topicName = modules[activeModule].topics[activeTopic];
    
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/syllabus/course/${course.id}/module/${activeModule}/topic/${encodeURIComponent(topicName)}`,
        { credentials: 'include' }
      );
      
      if (response.ok) {
        const syllabus = await response.json();
        setSyllabusContent(syllabus.content || '<p>No content available yet. Check back soon!</p>');
      } else {
        setSyllabusContent(`
          <div class="learn-page-no-content">
            <h2>Content Coming Soon!</h2>
            <p>The instructor is preparing content for this topic: <strong>${topicName}</strong></p>
            <p>Please check back later or explore other topics.</p>
          </div>
        `);
      }
    } catch (error) {
      console.error('Error fetching syllabus content:', error);
      setSyllabusContent('<p>Error loading content. Please try again.</p>');
    }
  };
  const demoModules = [
    {
      id: 1,
      title: 'Introduction',
      topics: [
        {
          id: 1,
          title: 'Getting Started',
          content: `
            <h2>Welcome to ${course?.title || 'the Course'}</h2>
            <p>This comprehensive course will guide you through fundamental and advanced concepts step by step.</p>
            
            <h3>What You'll Learn</h3>
            <ul>
              <li>Core concepts and fundamentals</li>
              <li>Best practices and design patterns</li>
              <li>Real-world applications and examples</li>
              <li>Hands-on coding exercises</li>
            </ul>

            <h3>Prerequisites</h3>
            <p>Before starting this course, you should have:</p>
            <ul>
              <li>Basic understanding of programming concepts</li>
              <li>A development environment set up</li>
              <li>Enthusiasm to learn!</li>
            </ul>

            <div class="learn-page-info-box">
              <strong>📚 Learning Tip:</strong> Practice regularly and build small projects to reinforce your learning.
            </div>
          `,
          codeExample: `// Welcome! Let's start coding
console.log("Hello, World!");

// Your learning journey begins here
function greet(name) {
  return \`Welcome \${name} to the course!\`;
}

console.log(greet("${user?.firstName || 'Student'}"));`,
          language: 'javascript'
        },
        {
          id: 2,
          title: 'Course Overview',
          content: `
            <h2>Course Structure</h2>
            <p>This course is organized into modules, each covering specific topics with theory, examples, and exercises.</p>

            <h3>How to Use This Platform</h3>
            <ol>
              <li><strong>Navigation:</strong> Use the sidebar to browse modules and topics</li>
              <li><strong>Code Examples:</strong> Interactive code snippets with syntax highlighting</li>
              <li><strong>Practice:</strong> Try modifying the code examples</li>
              <li><strong>Progress:</strong> Track your completion as you go</li>
            </ol>

            <h3>Learning Path</h3>
            <p>Follow the modules sequentially for the best learning experience, or jump to specific topics as needed.</p>

            <div class="learn-page-tip-box">
              <strong>💡 Pro Tip:</strong> Take notes and experiment with the code examples to maximize your learning.
            </div>
          `,
          codeExample: `// Course progress tracker example
const course = {
  title: "${course?.title || 'Programming Course'}",
  modules: 5,
  topics: 25,
  duration: "${course?.duration || '8 weeks'}"
};

// Calculate progress
function calculateProgress(completed, total) {
  return Math.round((completed / total) * 100);
}

console.log(\`Progress: \${calculateProgress(5, 25)}%\`);`,
          language: 'javascript'
        }
      ]
    },
    {
      id: 2,
      title: 'Fundamentals',
      topics: [
        {
          id: 3,
          title: 'Basic Concepts',
          content: `
            <h2>Understanding the Basics</h2>
            <p>Let's dive into the fundamental concepts that form the foundation of this subject.</p>

            <h3>Key Concepts</h3>
            <ul>
              <li><strong>Variables:</strong> Containers for storing data values</li>
              <li><strong>Data Types:</strong> Different kinds of data (numbers, strings, booleans)</li>
              <li><strong>Operators:</strong> Symbols that perform operations on values</li>
              <li><strong>Control Flow:</strong> Directing the flow of program execution</li>
            </ul>

            <h3>Why These Matter</h3>
            <p>These foundational concepts are essential for building more complex programs and solving real-world problems.</p>

            <div class="learn-page-example-box">
              <strong>📝 Example:</strong> Variables are like labeled boxes where you store information you want to use later.
            </div>
          `,
          codeExample: `// Variables and Data Types
let studentName = "${user?.firstName || 'John'}";  // String
let age = 25;                    // Number
let isEnrolled = true;           // Boolean

// Using variables
console.log(\`Name: \${studentName}\`);
console.log(\`Age: \${age}\`);
console.log(\`Enrolled: \${isEnrolled}\`);

// Operators
let score = 85;
let bonus = 10;
let totalScore = score + bonus;

console.log(\`Total Score: \${totalScore}\`);`,
          language: 'javascript'
        },
        {
          id: 4,
          title: 'Working with Data',
          content: `
            <h2>Data Manipulation</h2>
            <p>Learn how to work with different types of data effectively.</p>

            <h3>Arrays</h3>
            <p>Arrays are ordered lists of values, perfect for storing collections of data.</p>

            <h3>Objects</h3>
            <p>Objects are collections of key-value pairs, ideal for representing structured data.</p>

            <h3>Common Operations</h3>
            <ul>
              <li>Creating and accessing data structures</li>
              <li>Modifying values</li>
              <li>Iterating through collections</li>
              <li>Transforming data</li>
            </ul>

            <div class="learn-page-warning-box">
              <strong>⚠️ Important:</strong> Always validate your data before processing to avoid errors.
            </div>
          `,
          codeExample: `// Working with Arrays
let courses = ['JavaScript', 'Python', 'Java', 'SQL'];

// Array methods
console.log('Courses:', courses);
console.log('First course:', courses[0]);
console.log('Total courses:', courses.length);

// Working with Objects
let student = {
  name: '${user?.firstName || 'Student'}',
  email: '${user?.email || 'student@example.com'}',
  courses: courses,
  getInfo: function() {
    return \`\${this.name} - \${this.courses.length} courses\`;
  }
};

console.log(student.getInfo());

// Iterating
courses.forEach((course, index) => {
  console.log(\`\${index + 1}. \${course}\`);
});`,
          language: 'javascript'
        }
      ]
    },
    {
      id: 3,
      title: 'Advanced Topics',
      topics: [
        {
          id: 5,
          title: 'Functions and Scope',
          content: `
            <h2>Mastering Functions</h2>
            <p>Functions are reusable blocks of code that perform specific tasks.</p>

            <h3>Function Types</h3>
            <ul>
              <li><strong>Function Declarations:</strong> Named functions</li>
              <li><strong>Function Expressions:</strong> Functions assigned to variables</li>
              <li><strong>Arrow Functions:</strong> Concise function syntax</li>
              <li><strong>Higher-Order Functions:</strong> Functions that work with other functions</li>
            </ul>

            <h3>Scope</h3>
            <p>Scope determines the visibility and lifetime of variables in your code.</p>

            <div class="learn-page-success-box">
              <strong>✅ Best Practice:</strong> Use descriptive function names and keep functions focused on a single task.
            </div>
          `,
          codeExample: `// Function Declaration
function greetStudent(name) {
  return \`Hello, \${name}! Welcome to learning.\`;
}

// Function Expression
const calculateGrade = function(score) {
  if (score >= 90) return 'A';
  if (score >= 80) return 'B';
  if (score >= 70) return 'C';
  return 'F';
};

// Arrow Function
const doubleScore = (score) => score * 2;

// Higher-Order Function
const scores = [85, 92, 78, 95];
const doubled = scores.map(score => doubleScore(score));

console.log(greetStudent('${user?.firstName || 'Student'}'));
console.log('Grade:', calculateGrade(85));
console.log('Doubled:', doubled);

// Scope Example
let globalVar = 'I am global';

function scopeDemo() {
  let localVar = 'I am local';
  console.log(globalVar);  // Accessible
  console.log(localVar);   // Accessible
}

scopeDemo();
// console.log(localVar); // Error: not accessible`,
          language: 'javascript'
        },
        {
          id: 6,
          title: 'Asynchronous Programming',
          content: `
            <h2>Async Programming</h2>
            <p>Handle operations that take time without blocking your program's execution.</p>

            <h3>Key Concepts</h3>
            <ul>
              <li><strong>Callbacks:</strong> Functions passed as arguments</li>
              <li><strong>Promises:</strong> Objects representing eventual completion</li>
              <li><strong>Async/Await:</strong> Modern syntax for handling promises</li>
              <li><strong>Error Handling:</strong> Managing failures gracefully</li>
            </ul>

            <h3>Common Use Cases</h3>
            <ul>
              <li>Fetching data from APIs</li>
              <li>Reading/writing files</li>
              <li>Database operations</li>
              <li>Time-delayed operations</li>
            </ul>

            <div class="learn-page-info-box">
              <strong>📚 Remember:</strong> Async/await makes asynchronous code look and behave like synchronous code.
            </div>
          `,
          codeExample: `// Promise Example
function fetchCourseData(courseId) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const course = {
        id: courseId,
        title: '${course?.title || 'Course Title'}',
        status: 'active'
      };
      resolve(course);
    }, 1000);
  });
}

// Using Promises
fetchCourseData(101)
  .then(course => {
    console.log('Course loaded:', course.title);
    return course;
  })
  .catch(error => {
    console.error('Error:', error);
  });

// Async/Await (Modern Approach)
async function loadCourse() {
  try {
    console.log('Loading course...');
    const course = await fetchCourseData(101);
    console.log('Course ready:', course.title);
    return course;
  } catch (error) {
    console.error('Failed to load:', error);
  }
}

// Call async function
loadCourse();

// Multiple async operations
async function loadMultipleCourses() {
  const courses = await Promise.all([
    fetchCourseData(101),
    fetchCourseData(102),
    fetchCourseData(103)
  ]);
  console.log(\`Loaded \${courses.length} courses\`);
}`,
          language: 'javascript'
        }
      ]
    },
    {
      id: 4,
      title: 'Practical Applications',
      topics: [
        {
          id: 7,
          title: 'Building Real Projects',
          content: `
            <h2>Applying Your Knowledge</h2>
            <p>Let's build something practical using everything you've learned so far.</p>

            <h3>Project-Based Learning</h3>
            <p>The best way to solidify your understanding is by building real projects.</p>

            <h3>Project Ideas</h3>
            <ul>
              <li><strong>Todo List App:</strong> Practice state management</li>
              <li><strong>Weather Dashboard:</strong> Work with APIs</li>
              <li><strong>Portfolio Website:</strong> Showcase your skills</li>
              <li><strong>Blog Platform:</strong> Full-stack development</li>
            </ul>

            <h3>Development Workflow</h3>
            <ol>
              <li>Plan your project structure</li>
              <li>Break down into smaller tasks</li>
              <li>Implement features incrementally</li>
              <li>Test and debug regularly</li>
              <li>Refactor and optimize</li>
            </ol>

            <div class="learn-page-success-box">
              <strong>✅ Success Tip:</strong> Start small, make it work, then make it better!
            </div>
          `,
          codeExample: `// Simple Todo List Application
class TodoApp {
  constructor() {
    this.todos = [];
    this.nextId = 1;
  }

  addTodo(title) {
    const todo = {
      id: this.nextId++,
      title: title,
      completed: false,
      createdAt: new Date()
    };
    this.todos.push(todo);
    return todo;
  }

  toggleTodo(id) {
    const todo = this.todos.find(t => t.id === id);
    if (todo) {
      todo.completed = !todo.completed;
    }
    return todo;
  }

  deleteTodo(id) {
    this.todos = this.todos.filter(t => t.id !== id);
  }

  getStats() {
    const total = this.todos.length;
    const completed = this.todos.filter(t => t.completed).length;
    return { total, completed, pending: total - completed };
  }
}

// Usage
const app = new TodoApp();
app.addTodo('Complete ${course?.title || 'course'}');
app.addTodo('Build a project');
app.addTodo('Practice daily');

console.log('Todo List:', app.todos);
console.log('Stats:', app.getStats());`,
          language: 'javascript'
        },
        {
          id: 8,
          title: 'Best Practices',
          content: `
            <h2>Professional Coding Standards</h2>
            <p>Learn industry best practices to write clean, maintainable code.</p>

            <h3>Code Quality</h3>
            <ul>
              <li><strong>Readability:</strong> Write code others can understand</li>
              <li><strong>Maintainability:</strong> Make future changes easy</li>
              <li><strong>Performance:</strong> Optimize for speed when needed</li>
              <li><strong>Security:</strong> Protect against vulnerabilities</li>
            </ul>

            <h3>Key Principles</h3>
            <ul>
              <li>DRY (Don't Repeat Yourself)</li>
              <li>KISS (Keep It Simple, Stupid)</li>
              <li>SOLID principles</li>
              <li>Clean Code principles</li>
            </ul>

            <h3>Tools and Techniques</h3>
            <ul>
              <li>Version control (Git)</li>
              <li>Code linting and formatting</li>
              <li>Testing and debugging</li>
              <li>Documentation</li>
            </ul>

            <div class="learn-page-tip-box">
              <strong>💡 Remember:</strong> Code is read more often than it's written. Optimize for readability!
            </div>
          `,
          codeExample: `// Bad Practice (Avoid)
function d(x,y){return x+y;}
let a=d(5,3);

// Good Practice (Follow)
/**
 * Calculates the sum of two numbers
 * @param {number} firstNumber - The first number
 * @param {number} secondNumber - The second number
 * @returns {number} The sum of both numbers
 */
function calculateSum(firstNumber, secondNumber) {
  return firstNumber + secondNumber;
}

const totalScore = calculateSum(5, 3);

// Clean Code Example
class StudentProgress {
  constructor(studentName) {
    this.studentName = studentName;
    this.completedLessons = [];
    this.currentScore = 0;
  }

  completeLesson(lessonName, score) {
    this.completedLessons.push({
      name: lessonName,
      score: score,
      completedAt: new Date()
    });
    this.updateScore(score);
  }

  updateScore(newScore) {
    this.currentScore += newScore;
  }

  getProgress() {
    return {
      student: this.studentName,
      lessonsCompleted: this.completedLessons.length,
      totalScore: this.currentScore,
      averageScore: this.calculateAverage()
    };
  }

  calculateAverage() {
    if (this.completedLessons.length === 0) return 0;
    const total = this.completedLessons.reduce(
      (sum, lesson) => sum + lesson.score, 0
    );
    return Math.round(total / this.completedLessons.length);
  }
}

// Usage
const progress = new StudentProgress('${user?.firstName || 'Student'}');
progress.completeLesson('Introduction', 95);
progress.completeLesson('Fundamentals', 88);
console.log(progress.getProgress());`,
          language: 'javascript'
        }
      ]
    },
    {
      id: 5,
      title: 'Final Project',
      topics: [
        {
          id: 9,
          title: 'Capstone Project',
          content: `
            <h2>Your Final Challenge</h2>
            <p>Apply everything you've learned to build a comprehensive project.</p>

            <h3>Project Requirements</h3>
            <ul>
              <li>Implement all core concepts covered in the course</li>
              <li>Follow best practices and coding standards</li>
              <li>Include proper error handling</li>
              <li>Write clean, documented code</li>
              <li>Test your application thoroughly</li>
            </ul>

            <h3>Suggested Features</h3>
            <ul>
              <li>User authentication and authorization</li>
              <li>CRUD operations (Create, Read, Update, Delete)</li>
              <li>Data persistence</li>
              <li>Responsive user interface</li>
              <li>API integration</li>
            </ul>

            <h3>Submission Guidelines</h3>
            <ol>
              <li>Complete all project requirements</li>
              <li>Document your code and decisions</li>
              <li>Create a README with setup instructions</li>
              <li>Deploy your project (optional)</li>
            </ol>

            <div class="learn-page-success-box">
              <strong>🎉 Congratulations!</strong> You're ready to build something amazing!
            </div>
          `,
          codeExample: `// Capstone Project Structure Example
// This is a simplified structure for your final project

// 1. Project Setup
const project = {
  name: 'My Capstone Project',
  author: '${user?.firstName || 'Your Name'}',
  course: '${course?.title || 'Course Name'}',
  version: '1.0.0'
};

// 2. Core Application Class
class Application {
  constructor(config) {
    this.config = config;
    this.initialized = false;
    this.modules = [];
  }

  async initialize() {
    console.log('Initializing application...');
    // Setup code here
    this.initialized = true;
    console.log('Application ready!');
  }

  registerModule(module) {
    this.modules.push(module);
    console.log(\`Module registered: \${module.name}\`);
  }

  async start() {
    if (!this.initialized) {
      await this.initialize();
    }
    console.log('Application started!');
    this.modules.forEach(m => m.run());
  }
}

// 3. Example Module
class DataModule {
  constructor() {
    this.name = 'DataModule';
    this.data = [];
  }

  run() {
    console.log(\`\${this.name} is running\`);
  }

  async fetchData(endpoint) {
    // Simulated API call
    console.log(\`Fetching from: \${endpoint}\`);
    return { success: true, data: [] };
  }
}

// 4. Application Bootstrap
const app = new Application(project);
const dataModule = new DataModule();
app.registerModule(dataModule);

// Start the application
app.start().then(() => {
  console.log('Your capstone project is running!');
  console.log('Good luck with your implementation!');
});

// Remember to:
// - Break down into smaller components
// - Test each feature independently
// - Commit changes regularly
// - Ask for help when needed!`,
          language: 'javascript'
        },
        {
          id: 10,
          title: 'Course Completion',
          content: `
            <h2>🎓 Congratulations!</h2>
            <p>You've completed the course! Here's what you've achieved:</p>

            <h3>Skills Acquired</h3>
            <ul>
              <li>✅ Understanding of fundamental concepts</li>
              <li>✅ Practical coding experience</li>
              <li>✅ Problem-solving abilities</li>
              <li>✅ Best practices and patterns</li>
              <li>✅ Real-world project development</li>
            </ul>

            <h3>Next Steps</h3>
            <ol>
              <li><strong>Practice Regularly:</strong> Build more projects</li>
              <li><strong>Explore Advanced Topics:</strong> Deepen your knowledge</li>
              <li><strong>Join Communities:</strong> Connect with other developers</li>
              <li><strong>Contribute:</strong> Open source contributions</li>
              <li><strong>Keep Learning:</strong> Technology always evolves</li>
            </ol>

            <h3>Resources</h3>
            <ul>
              <li>Official documentation</li>
              <li>Community forums and discussions</li>
              <li>Advanced courses and tutorials</li>
              <li>GitHub repositories and examples</li>
            </ul>

            <div class="learn-page-certificate-box">
              <h4>🏆 Certificate of Completion</h4>
              <p>This certifies that <strong>${user?.firstName || 'Student'} ${user?.lastName || ''}</strong></p>
              <p>has successfully completed</p>
              <p><strong>${course?.title || 'This Course'}</strong></p>
              <p>on ${new Date().toLocaleDateString()}</p>
            </div>

            <div class="learn-page-success-box">
              <strong>🌟 Keep Going!</strong> Your learning journey doesn't end here. Stay curious and keep building!
            </div>
          `,
          codeExample: `// Your Learning Journey Continues...

// Reflect on what you've learned
const courseComplete = {
  student: '${user?.firstName || 'You'}',
  course: '${course?.title || 'Programming'}',
  modulesCompleted: 5,
  topicsCompleted: 10,
  projectsBuilt: 1,
  skillsAcquired: [
    'Problem Solving',
    'Code Organization',
    'Best Practices',
    'Project Development'
  ]
};

// Celebrate your achievement!
function celebrate(achievement) {
  console.log('🎉 Congratulations! 🎉');
  console.log(\`You completed: \${achievement.course}\`);
  console.log(\`Topics mastered: \${achievement.topicsCompleted}\`);
  console.log('Skills acquired:');
  achievement.skillsAcquired.forEach((skill, index) => {
    console.log(\`  \${index + 1}. \${skill}\`);
  });
  console.log('\\nKeep learning and building!');
}

celebrate(courseComplete);

// Set your next learning goals
const nextGoals = [
  'Build 3 portfolio projects',
  'Contribute to open source',
  'Learn advanced concepts',
  'Mentor other learners'
];

console.log('\\nYour next goals:');
nextGoals.forEach((goal, index) => {
  console.log(\`  \${index + 1}. \${goal}\`);
});

// The journey continues...
console.log('\\n"The expert in anything was once a beginner."');
console.log('Keep coding! 💻');`,
          language: 'javascript'
        }
      ]
    }
  ];

  // Helper functions to work with the new structure
  const getCurrentTopicName = () => {
    if (modules.length > 0 && modules[activeModule] && modules[activeModule].topics) {
      return modules[activeModule].topics[activeTopic];
    }
    return null;
  };

  const getTotalTopics = () => {
    return modules.reduce((sum, module) => sum + (module.topics?.length || 0), 0);
  };

  const progress = getTotalTopics() > 0 ? Math.round((completedTopics.length / getTotalTopics()) * 100) : 0;

  useEffect(() => {
    // Scroll to top when topic changes
    window.scrollTo(0, 0);
  }, [activeModule, activeTopic]);

  const handleTopicClick = (moduleIndex, topicIndex) => {
    setActiveModule(moduleIndex);
    setActiveTopic(topicIndex);
    // Ensure the clicked module is expanded
    if (!expandedModules.includes(moduleIndex)) {
      setExpandedModules([...expandedModules, moduleIndex]);
    }
  };

  const toggleModule = (moduleIndex) => {
    if (expandedModules.includes(moduleIndex)) {
      setExpandedModules(expandedModules.filter(idx => idx !== moduleIndex));
    } else {
      setExpandedModules([...expandedModules, moduleIndex]);
    }
  };

  const handleMarkComplete = () => {
    const topicName = getCurrentTopicName();
    if (topicName && !completedTopics.includes(topicName)) {
      setCompletedTopics([...completedTopics, topicName]);
    }
  };

  const handleNext = () => {
    if (modules.length === 0) return;
    
    const currentModule = modules[activeModule];
    if (activeTopic < currentModule.topics.length - 1) {
      setActiveTopic(activeTopic + 1);
    } else if (activeModule < modules.length - 1) {
      setActiveModule(activeModule + 1);
      setActiveTopic(0);
      if (!expandedModules.includes(activeModule + 1)) {
        setExpandedModules([...expandedModules, activeModule + 1]);
      }
    }
  };

  const handlePrevious = () => {
    if (modules.length === 0) return;
    
    if (activeTopic > 0) {
      setActiveTopic(activeTopic - 1);
    } else if (activeModule > 0) {
      const prevModule = modules[activeModule - 1];
      setActiveModule(activeModule - 1);
      setActiveTopic(prevModule.topics.length - 1);
      if (!expandedModules.includes(activeModule - 1)) {
        setExpandedModules([...expandedModules, activeModule - 1]);
      }
    }
  };

  const isTopicCompleted = (topicName) => completedTopics.includes(topicName);
  const isFirstTopic = activeModule === 0 && activeTopic === 0;
  const isLastTopic = modules.length > 0 && 
                       activeModule === modules.length - 1 && 
                       modules[activeModule] &&
                       activeTopic === modules[activeModule].topics.length - 1;

  if (loading) {
    return (
      <div className="learn-page-container">
        <div className="learn-page-loading">
          <div className="spinner"></div>
          <p>Loading course content...</p>
        </div>
      </div>
    );
  }

  if (!course || modules.length === 0) {
    return (
      <div className="learn-page-container">
        <div className="learn-page-error">
          <h2>Course Content Not Available</h2>
          <p>No modules found for this course. Please check back later!</p>
          <button onClick={onBack} className="learn-page-back-btn">Go Back</button>
        </div>
      </div>
    );
  }

  return (
    <div className="learn-page-container">
      <div className="learn-page-layout">
        {/* Sidebar */}
        <aside className={`learn-page-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <div className="learn-page-sidebar-content">
            <div className="learn-page-sidebar-header">
              <h2 className="learn-page-sidebar-title">Course Content</h2>
              <button 
                className="learn-page-sidebar-toggle-btn"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                title={sidebarCollapsed ? 'Show sidebar' : 'Hide sidebar'}
              >
                {sidebarCollapsed ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                )}
              </button>
            </div>
            <div className="learn-page-modules-list">
              {modules.map((module, moduleIndex) => (
                <div key={moduleIndex} className="learn-page-module-item">
                  <div 
                    className={`learn-page-module-header ${expandedModules.includes(moduleIndex) ? 'expanded' : ''}`}
                    onClick={() => toggleModule(moduleIndex)}
                  >
                    <span className="learn-page-module-number">{moduleIndex + 1}</span>
                    <h3 className="learn-page-module-title">{module.title}</h3>
                    <svg 
                      className="learn-page-module-arrow" 
                      width="20" 
                      height="20" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  {expandedModules.includes(moduleIndex) && (
                    <ul className="learn-page-topics-list">
                      {module.topics.map((topic, topicIndex) => (
                        <li
                          key={topicIndex}
                          className={`learn-page-topic-item ${
                            activeModule === moduleIndex && activeTopic === topicIndex ? 'active' : ''
                          } ${isTopicCompleted(topic) ? 'completed' : ''}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTopicClick(moduleIndex, topicIndex);
                          }}
                        >
                          <span className="learn-page-topic-title">{topic}</span>
                          <div className="learn-page-topic-status">
                            {isTopicCompleted(topic) && (
                              <svg className="topic-check-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="3">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </div>
        </aside>

        {/* Collapsed Sidebar Toggle Button */}
        {sidebarCollapsed && (
          <button 
            className="learn-page-sidebar-reopen-btn"
            onClick={() => setSidebarCollapsed(false)}
            title="Open sidebar"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}

        {/* Main Content */}
        <main className="learn-page-main">
          <div className="learn-page-content-wrapper">
            {/* Top Bar with Course Title and Back Button */}
            <div className="learn-page-top-bar">
              <div className="learn-page-course-info">
                <h1 className="learn-page-course-title">{course.title}</h1>
                <div className="learn-page-progress-indicator">
                  <div className="learn-page-progress-bar">
                    <div className="learn-page-progress-fill" style={{ width: `${progress}%` }}></div>
                  </div>
                  <span className="learn-page-progress-text">{progress}% Complete</span>
                </div>
              </div>
              <button onClick={onBack} className="learn-page-back-button">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                <span>Back to My Learning</span>
              </button>
            </div>

            {/* Breadcrumb */}
            <div className="learn-page-breadcrumb">
              <span>{modules[activeModule]?.title || 'Module'}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span>{getCurrentTopicName() || 'Topic'}</span>
            </div>

            {/* Topic Content */}
            <article className="learn-page-article" ref={contentRef}>
              <div 
                className="learn-page-content-display"
                dangerouslySetInnerHTML={{ __html: syllabusContent }}
              />
              <div style={{ height: '100px' }}></div>
            </article>

            {/* Navigation */}
            <nav className="learn-page-navigation">
              <button
                className="learn-page-nav-btn prev"
                onClick={handlePrevious}
                disabled={isFirstTopic}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Previous
              </button>
              <button
                className="learn-page-nav-btn next"
                onClick={handleNext}
                disabled={isLastTopic}
              >
                Next
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </nav>
          </div>
        </main>
      </div>
    </div>
  );
};

export default CourseLearnPage;
