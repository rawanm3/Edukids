const router = require('express').Router();
const courseController = require('../controller/courseController');
const { verifyToken, isAdmin } = require('../middleware/auth.middleware');

// 1. Get all courses (The course list/search page)
router.get('/', courseController.getAllCourses);
// Get single lesson (Player)
router.get(
  '/:courseId/lesson/:lessonId',
  verifyToken,
  courseController.getLesson
);

// 2. Get Course Details (The page in your photo - Syllabus with locked lessons)
router.get('/:id', courseController.getCourseById);

// 3. Enroll in a course (The "Start Course" or "Buy" button)
router.post('/enroll/:id', verifyToken, courseController.enrollCourse);

// 4. Get Private Content (The Course Player - Only for enrolled students)
router.get('/content/:id', verifyToken, courseController.getCourseContent);

// 5. Create Course (Admin only)
router.post('/', verifyToken, isAdmin, courseController.createCourse);

module.exports = router;