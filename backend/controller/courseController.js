const Course = require('../models/Course');
const User = require('../models/User');

// // 1. عرض كل الكورسات
// exports.getAllCourses = async (req, res) => {
//   try {
//     const courses = await Course.find().select('-content'); 
//     res.json(courses);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// 2. عرض كورس معين
// exports.getCourseById = async (req, res) => {
//   try {
//     const course = await Course.findById(req.params.id).select('-content'); 
//     res.json(course);
//   } catch (err) {
//     res.status(500).json({ message: err.message });
//   }
// };

// 3. إضافة كورس (Admin)
exports.createCourse = async (req, res) => {
  const newCourse = new Course(req.body);
  try {
    const savedCourse = await newCourse.save();
    res.status(201).json(savedCourse);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};
// 1. Get Course Details (Public view - shows syllabus but hides private videos)
exports.getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    // We clone the course object to modify what we send to the UI
    const courseData = course.toObject();

    // Hide video URLs for lessons that are NOT previews
    courseData.sections.forEach(section => {
      section.lessons.forEach(lesson => {
        if (!lesson.isPreview) {
          lesson.videoUrl = null; // Hide the URL
        }
      });
    });

    res.json(courseData);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 2. Get Full Content (Private view - for enrolled students)
exports.getCourseContent = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        const isEnrolled = user.enrolledCourses.includes(req.params.id);
        const isAdmin = user.role === 'admin';

        if (isEnrolled || isAdmin) {
            const course = await Course.findById(req.params.id);
            res.json(course); // Sends everything including all videoUrls
        } else {
            res.status(403).json({ message: 'Please enroll to view content' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// 4. التسجيل في الكورس
exports.enrollCourse = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if(user.enrolledCourses.includes(req.params.id)){
        return res.status(400).json({message: "أنت مسجل بالفعل في هذا الكورس"});
    }
    user.enrolledCourses.push(req.params.id);
    await user.save();
    res.json({ message: 'تم التسجيل في الكورس بنجاح' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// 5. عرض المحتوى الكامل
exports.getCourseContent = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);
        if (user.enrolledCourses.includes(req.params.id) || user.role === 'admin') {
            const course = await Course.findById(req.params.id);
            res.json(course);
        } else {
            res.status(403).json({ message: 'يجب عليك شراء الكورس أولاً' });
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
// 1. عرض كل الكورسات مع خاصية الفلترة
exports.getAllCourses = async (req, res) => {
  try {
    const { search, maxPrice, isFree } = req.query;
    let query = {};

    if (search) query.title = { $regex: search, $options: 'i' };
    if (isFree === 'true') query.price = 0;
    else if (maxPrice) query.price = { $lte: Number(maxPrice) };

    // Don't send lesson content to the "All Courses" list to keep it fast
    const courses = await Course.find(query).select('-sections -description'); 
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/courses/:courseId/lesson/:lessonId
exports.getLesson = async (req, res) => {
  const { courseId, lessonId } = req.params;
  const user = await User.findById(req.user._id);

  const isEnrolled = user.enrolledCourses.includes(courseId);
  if (!isEnrolled && user.role !== 'admin') {
    return res.status(403).json({ message: 'Not enrolled' });
  }

  const course = await Course.findById(courseId);
  let foundLesson = null;

  course.sections.forEach(section => {
    section.lessons.forEach(lesson => {
      if (lesson._id.toString() === lessonId) {
        foundLesson = lesson;
      }
    });
  });

  if (!foundLesson) {
    return res.status(404).json({ message: 'Lesson not found' });
  }

  res.json(foundLesson);
};
