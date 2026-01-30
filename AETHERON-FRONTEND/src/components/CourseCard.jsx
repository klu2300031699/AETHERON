import './CourseCard.css';

const CourseCard = ({ icon, title, color, onClick }) => {
  return (
    <div className={`course-card ${color}`} onClick={onClick} style={{ cursor: 'pointer' }}>
      <div className="course-icon">
        {icon}
      </div>
      <h3 className="course-title">{title}</h3>
      <div className="course-arrow">→</div>
    </div>
  );
};

export default CourseCard;
