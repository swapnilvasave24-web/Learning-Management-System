# 🎓 LMS – Learning Management System

A modern, feature-rich Learning Management System with **Student**, **Instructor**, and **Admin** roles, secure authentication, and an **AI Academic Mentor** for personalized learning insights and early risk detection.

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-brightgreen)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8)](https://tailwindcss.com/)

> A comprehensive learning platform with beautiful UI, role-based access control, AI-powered mentoring, and advanced analytics.

## Quick start (copy-paste)

```bash
cd /path/to/LMS
npm install
cp .env.example .env
npx prisma generate
npx prisma db push
npx prisma db seed
npm run dev
```

Then open **http://localhost:3000**. If you see a yellow “Database not set up” banner, run the three `prisma` commands above.

**Demo logins after seed:** Admin `admin@lms.com` / `admin123` · Instructor `instructor@lms.com` / `instructor123` · Student `student@lms.com` / `student123`

**After seed:** The demo student is enrolled in **5 different courses**: Web Development, Python for Beginners, Data Structures and Algorithms, Introduction to React, and Database Fundamentals. Each course has its own lectures, assignments, notes, quizzes, and announcements.

---

## ✨ Features

### 🎨 **Modern UI/UX**
- Beautiful gradient-based design with smooth animations
- Glassmorphism effects and modern card layouts
- Responsive design optimized for all devices
- Staggered animations for enhanced user experience
- Custom scrollbars and hover effects
- Dark-to-light gradient backgrounds with floating elements

### 👤 **Role-Based Access Control**

#### **Students**
- Browse and enroll in available courses
- Access course content:
  - 🎥 **Lectures**: Embedded YouTube playlists with progress tracking
  - 📝 **Assignments**: Upload submissions with deadline enforcement
  - 📄 **Notes**: Download course materials
  - ✅ **Quizzes**: Interactive multiple-choice assessments
  - 📊 **Progress Dashboard**: Visual analytics with charts
  - 📢 **Announcements**: Stay updated with course news
- **AI Mentor**: Get personalized learning insights and improvement tips
- **AI Doubt Corner**: Ask questions and get AI-powered answers

#### **Instructors**
- Create and manage unlimited courses
- Add rich course content:
  - Upload YouTube playlists as lectures
  - Create assignments with deadlines and file attachments
  - Upload course notes (PDF, DOC, etc.)
  - Design quizzes with multiple-choice questions
  - Post announcements to students
- Monitor student performance:
  - View submissions and grade assignments
  - Track quiz scores and analytics
  - Access progress reports
- **Risk Alerts**: Receive notifications for at-risk students

#### **Admins**
- Complete system oversight with analytics dashboard
- User management (create, edit, delete users)
- Course management (view and delete courses)
- System-wide risk alert monitoring
- Access to all instructor features

### 🤖 **AI Academic Mentor**
- **Intelligent Analysis**: Evaluates lecture completion, assignment submissions, and quiz performance
- **Risk Assessment**: Identifies students at risk of falling behind
- **Personalized Tips**: Provides actionable improvement suggestions
- **Automated Alerts**: Notifies instructors about struggling students
- **Progress Tracking**: Monitors learning patterns and engagement
- **Course-Specific Insights**: Detailed analysis per course or across all courses

### 🔒 **Security Features**
- JWT-based authentication with httpOnly cookies
- Bcrypt password hashing
- Role-based authorization middleware
- Secure file upload handling
- Protected API routes

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Database**: [Prisma ORM](https://www.prisma.io/) + SQLite (easily switchable to PostgreSQL/MySQL)
- **Authentication**: JWT with httpOnly cookies + bcrypt
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom design system
- **Fonts**: Outfit + JetBrains Mono (Google Fonts)
- **Charts**: [Recharts](https://recharts.org/) for analytics visualization
- **AI**: Groq API integration for AI Doubt Corner
- **File Uploads**: Local filesystem (configurable)

## 📦 Installation & Setup

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git (for version control)

### Step-by-Step Installation

### Step-by-Step Installation

1. **Clone the repository**

   ```bash
   git clone <your-repository-url>
   cd LMS
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment setup**

   Copy `.env.example` to `.env`:

   ```bash
   cp .env.example .env
   ```

   Update the `.env` file with your configuration:

   ```env
   DATABASE_URL="file:./dev.db"
   JWT_SECRET="your-super-secret-jwt-key-change-in-production-min-32-chars"
   UPLOAD_DIR="./uploads"
   
   # Optional: AI Doubt Corner (requires Groq API key)
   GROQ_API_KEY="your-groq-api-key-here"
   GROQ_MODEL="llama-3.3-70b-versatile"
   ```

4. **Database setup**

   Generate Prisma client:
   ```bash
   npx prisma generate
   ```

   Push schema to database:
   ```bash
   npx prisma db push
   ```

   Seed database with demo data:
   ```bash
   npx prisma db seed
   ```

5. **Start development server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) in your browser.

### Quick Setup (One Command)

```bash
npm install && cp .env.example .env && npx prisma generate && npx prisma db push && npx prisma db seed && npm run dev
```

## 🔑 Demo Accounts

After running the seed script, you can log in with these accounts:

| Role | Email | Password |
|------|-------|----------|
| 👨‍💼 **Admin** | admin@lms.com | admin123 |
| 👨‍🏫 **Instructor** | instructor@lms.com | instructor123 |
| 👨‍🎓 **Student** | student@lms.com | student123 |

**Note**: The demo student is automatically enrolled in 5 courses with sample content including lectures, assignments, quizzes, and announcements.

## Project Structure

- `src/app/` – Next.js App Router (landing, student/instructor routes, API)
- `src/components/` – React components (auth, student course content, instructor management, AI mentor)
- `src/lib/` – `db.ts`, `auth.ts`, `ai-mentor.ts` (analysis and risk alerts)
- `prisma/schema.prisma` – Data models (User, Course, Lecture, Assignment, Note, Quiz, Announcement, Enrollment, submissions, quiz attempts, lecture progress, AIMentorLog, RiskAlert)

## Assignment Deadlines

Assignments have a `dueDate`. After the due date, students cannot upload submissions; the UI shows “Submission is closed after the due date.” The API rejects uploads for past-due assignments.

## AI Academic Mentor

- **Student**: “AI Mentor” in the nav opens a page where they can run analysis (all courses or one course) and see tips, risk level, and summary.
- **Instructor**: “Risk Alerts” lists alerts generated when the AI identifies medium/high risk (e.g. missed deadlines, low quiz scores, low lecture completion). Alerts can be marked as read.

Risk is computed from lecture completion %, assignment submission and missed deadlines, and quiz average. Tips are generated from the same data (e.g. “Complete remaining lectures”, “You missed 2 assignment deadlines”).

## Future Expansion

- Swap SQLite for PostgreSQL via `DATABASE_URL`.
- Add file storage (e.g. S3) for assignment and note uploads.
- Extend AI mentor with an external LLM API for richer tips.
- Add more roles or course-level permissions.

