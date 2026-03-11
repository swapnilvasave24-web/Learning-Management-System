import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const now = Date.now();
const day = 24 * 60 * 60 * 1000;

async function main() {
  const instructorPassword = await bcrypt.hash('instructor123', 10);
  const studentPassword = await bcrypt.hash('student123', 10);
  const adminPassword = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@lms.com' },
    update: {},
    create: {
      email: 'admin@lms.com',
      password: adminPassword,
      name: 'Demo Admin',
      role: 'ADMIN',
    },
  });

  const instructor = await prisma.user.upsert({
    where: { email: 'instructor@lms.com' },
    update: {},
    create: {
      email: 'instructor@lms.com',
      password: instructorPassword,
      name: 'Demo Instructor',
      role: 'INSTRUCTOR',
    },
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@lms.com' },
    update: {},
    create: {
      email: 'student@lms.com',
      password: studentPassword,
      name: 'Demo Student',
      role: 'STUDENT',
    },
  });

  // Delete existing seed-created data so re-running seed gives a clean set (optional: comment out to keep adding)
  await prisma.announcement.deleteMany({});
  await prisma.quizAttempt.deleteMany({});
  await prisma.quizQuestion.deleteMany({});
  await prisma.quiz.deleteMany({});
  await prisma.note.deleteMany({});
  await prisma.assignmentSubmission.deleteMany({});
  await prisma.assignment.deleteMany({});
  await prisma.lectureProgress.deleteMany({});
  await prisma.lecture.deleteMany({});
  await prisma.enrollment.deleteMany({});
  await prisma.course.deleteMany({});

  const coursesData = [
    {
      title: 'Introduction to Web Development',
      description: 'Learn HTML, CSS, and JavaScript fundamentals. Build your first website from scratch.',
      lectures: [
        { title: 'HTML Basics', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 0 },
        { title: 'CSS Styling', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 1 },
      ],
      assignments: [
        { title: 'Build a Simple Page', description: 'Create an HTML page with headings and paragraphs.', dueDays: 14, maxScore: 100 },
        { title: 'Style Your Page', description: 'Add CSS to your HTML page.', dueDays: 21, maxScore: 100 },
      ],
      notes: [{ title: 'HTML Cheat Sheet', fileUrl: '/notes/html-cheatsheet.pdf' }],
      quiz: {
        title: 'HTML & CSS Quiz',
        questions: [
          { question: 'What does HTML stand for?', optionA: 'Hyper Text Markup Language', optionB: 'High Tech Markup Language', optionC: 'Home Tool Markup Language', optionD: 'Hyperlink Text Markup Language', correctAnswer: 'A', points: 1 },
          { question: 'Which tag is used for the largest heading?', optionA: '<h6>', optionB: '<h1>', optionC: '<head>', optionD: '<header>', correctAnswer: 'B', points: 1 },
          { question: 'CSS is used for?', optionA: 'Structure', optionB: 'Styling', optionC: 'Logic', optionD: 'Database', correctAnswer: 'B', points: 1 },
        ],
      },
      announcements: [
        { title: 'Welcome', content: 'Welcome! Complete the first lecture and assignment by the due date.' },
      ],
    },
    {
      title: 'Python for Beginners',
      description: 'Master Python programming from zero. Variables, loops, functions, and your first projects.',
      lectures: [
        { title: 'Getting Started with Python', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 0 },
        { title: 'Variables and Data Types', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 1 },
        { title: 'Loops and Functions', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 2 },
      ],
      assignments: [
        { title: 'Hello World Program', description: 'Write a Python script that prints Hello World.', dueDays: 7, maxScore: 50 },
        { title: 'Calculator Project', description: 'Build a simple calculator using Python.', dueDays: 21, maxScore: 100 },
      ],
      notes: [{ title: 'Python Syntax Reference', fileUrl: '/notes/python-syntax.pdf' }],
      quiz: {
        title: 'Python Basics Quiz',
        questions: [
          { question: 'Which keyword defines a function in Python?', optionA: 'func', optionB: 'def', optionC: 'function', optionD: 'define', correctAnswer: 'B', points: 1 },
          { question: 'Python lists are?', optionA: 'Immutable', optionB: 'Mutable', optionC: 'Static', optionD: 'None', correctAnswer: 'B', points: 1 },
          { question: 'What is the output of 2 ** 3?', optionA: '6', optionB: '8', optionC: '9', optionD: '5', correctAnswer: 'B', points: 1 },
        ],
      },
      announcements: [
        { title: 'Course Start', content: 'Install Python and an editor. We will code from day one.' },
      ],
    },
    {
      title: 'Data Structures and Algorithms',
      description: 'Arrays, linked lists, trees, sorting, and searching. Essential for technical interviews.',
      lectures: [
        { title: 'Arrays and Big O', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 0 },
        { title: 'Linked Lists', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 1 },
        { title: 'Stacks and Queues', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 2 },
      ],
      assignments: [
        { title: 'Implement a Stack', description: 'Implement stack with push, pop, peek.', dueDays: 10, maxScore: 100 },
        { title: 'Binary Search', description: 'Implement binary search and analyze complexity.', dueDays: 17, maxScore: 100 },
      ],
      notes: [{ title: 'Big O Cheat Sheet', fileUrl: '/notes/bigo.pdf' }],
      quiz: {
        title: 'DSA Quiz 1',
        questions: [
          { question: 'Time complexity of linear search in an array?', optionA: 'O(log n)', optionB: 'O(n)', optionC: 'O(1)', optionD: 'O(n^2)', correctAnswer: 'B', points: 1 },
          { question: 'A stack follows which order?', optionA: 'FIFO', optionB: 'LIFO', optionC: 'Random', optionD: 'Sorted', correctAnswer: 'B', points: 1 },
        ],
      },
      announcements: [
        { title: 'Welcome to DSA', content: 'Practice on paper first. Then code. Due dates are strict.' },
      ],
    },
    {
      title: 'Introduction to React',
      description: 'Build modern UIs with React. Components, hooks, state, and routing.',
      lectures: [
        { title: 'React Overview', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 0 },
        { title: 'Components and Props', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 1 },
        { title: 'Hooks: useState and useEffect', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 2 },
      ],
      assignments: [
        { title: 'First Component', description: 'Create a React component that displays your name.', dueDays: 7, maxScore: 50 },
        { title: 'Todo List App', description: 'Build a small todo list with add/remove.', dueDays: 21, maxScore: 100 },
      ],
      notes: [{ title: 'React Hooks Reference', fileUrl: '/notes/react-hooks.pdf' }],
      quiz: {
        title: 'React Basics Quiz',
        questions: [
          { question: 'Which hook is for state in function components?', optionA: 'useEffect', optionB: 'useState', optionC: 'useContext', optionD: 'useProps', correctAnswer: 'B', points: 1 },
          { question: 'JSX is a mix of?', optionA: 'HTML and Python', optionB: 'JavaScript and XML-like syntax', optionC: 'Java and HTML', optionD: 'CSS and JS', correctAnswer: 'B', points: 1 },
        ],
      },
      announcements: [
        { title: 'Setup', content: 'Install Node.js and create a new Vite React project before Lecture 2.' },
      ],
    },
    {
      title: 'Database Fundamentals',
      description: 'SQL, tables, queries, and design. Learn to store and retrieve data properly.',
      lectures: [
        { title: 'What is a Database?', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 0 },
        { title: 'SQL: SELECT and WHERE', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 1 },
        { title: 'JOINs and Aggregation', url: 'https://www.youtube.com/playlist?list=PLr6-GrHUlVf_ZNmuQSXdS197Oyr1L9sPB', order: 2 },
      ],
      assignments: [
        { title: 'Write SELECT Queries', description: 'Write 5 SELECT queries on a sample table.', dueDays: 10, maxScore: 80 },
        { title: 'Design a Schema', description: 'Design a schema for a blog (users, posts, comments).', dueDays: 21, maxScore: 100 },
      ],
      notes: [{ title: 'SQL Quick Reference', fileUrl: '/notes/sql-ref.pdf' }],
      quiz: {
        title: 'SQL Quiz',
        questions: [
          { question: 'Which clause filters rows?', optionA: 'SELECT', optionB: 'WHERE', optionC: 'FROM', optionD: 'ORDER', correctAnswer: 'B', points: 1 },
          { question: 'INNER JOIN returns?', optionA: 'All rows from both tables', optionB: 'Only matching rows', optionC: 'Only left table', optionD: 'Only right table', correctAnswer: 'B', points: 1 },
        ],
      },
      announcements: [
        { title: 'Welcome', content: 'We will use SQLite for practice. Install DB Browser or use the command line.' },
      ],
    },
  ];

  for (const data of coursesData) {
    const course = await prisma.course.create({
      data: {
        title: data.title,
        description: data.description,
        instructorId: instructor.id,
      },
    });

    await prisma.enrollment.create({
      data: { studentId: student.id, courseId: course.id },
    });

    for (const lec of data.lectures) {
      await prisma.lecture.create({
        data: {
          courseId: course.id,
          title: lec.title,
          youtubePlaylistUrl: lec.url,
          order: lec.order,
        },
      });
    }

    for (const asn of data.assignments) {
      await prisma.assignment.create({
        data: {
          courseId: course.id,
          title: asn.title,
          description: asn.description,
          dueDate: new Date(now + asn.dueDays * day),
          maxScore: asn.maxScore,
        },
      });
    }

    for (const note of data.notes) {
      await prisma.note.create({
        data: {
          courseId: course.id,
          title: note.title,
          fileUrl: note.fileUrl,
        },
      });
    }

    await prisma.quiz.create({
      data: {
        courseId: course.id,
        title: data.quiz.title,
        questions: {
          create: data.quiz.questions.map((q) => ({
            question: q.question,
            optionA: q.optionA,
            optionB: q.optionB,
            optionC: q.optionC ?? null,
            optionD: q.optionD ?? null,
            correctAnswer: q.correctAnswer,
            points: q.points,
          })),
        },
      },
    });

    for (const ann of data.announcements) {
      await prisma.announcement.create({
        data: {
          courseId: course.id,
          title: ann.title,
          content: ann.content,
        },
      });
    }
  }

  console.log('Seed completed. Multiple courses created.');
  console.log('Demo accounts:');
  console.log('  Admin:      admin@lms.com / admin123');
  console.log('  Instructor: instructor@lms.com / instructor123');
  console.log('  Student:    student@lms.com / student123');
  console.log('Student is enrolled in all', coursesData.length, 'courses.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
