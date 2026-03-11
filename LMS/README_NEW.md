# 🎓 LMS – Learning Management System

A modern, feature-rich Learning Management System with **Student**, **Instructor**, and **Admin** roles, secure authentication, and an **AI Academic Mentor** for personalized learning insights and early risk detection.

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-brightgreen)](https://www.prisma.io/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.0-38bdf8)](https://tailwindcss.com/)

> A comprehensive learning platform with beautiful UI, role-based access control, AI-powered mentoring, and advanced analytics.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#️-tech-stack)
- [Installation & Setup](#-installation--setup)
- [Demo Accounts](#-demo-accounts)
- [Project Structure](#-project-structure)
- [Key Features Explained](#-key-features-explained)
- [Available Scripts](#-available-scripts)
- [Database Schema](#️-database-schema)
- [Deployment](#-deployment)
- [Configuration](#-configuration)
- [UI/UX Highlights](#-uiux-highlights)
- [Contributing](#-contributing)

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

---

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

---

## 📦 Installation & Setup

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Git (for version control)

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

---

## 🔑 Demo Accounts

After running the seed script, you can log in with these accounts:

| Role | Email | Password |
|------|-------|----------|
| 👨‍💼 **Admin** | admin@lms.com | admin123 |
| 👨‍🏫 **Instructor** | instructor@lms.com | instructor123 |
| 👨‍🎓 **Student** | student@lms.com | student123 |

**Note**: The demo student is automatically enrolled in 5 courses with sample content including lectures, assignments, quizzes, and announcements.

---

## 📁 Project Structure

```
LMS/
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts               # Database seeding script
├── src/
│   ├── app/                  # Next.js App Router
│   │   ├── admin/           # Admin dashboard & pages
│   │   ├── instructor/      # Instructor dashboard & pages
│   │   ├── student/         # Student dashboard & pages
│   │   ├── api/             # API routes
│   │   │   ├── admin/       # Admin API endpoints
│   │   │   ├── auth/        # Authentication endpoints
│   │   │   ├── instructor/  # Instructor API endpoints
│   │   │   └── student/     # Student API endpoints
│   │   ├── globals.css      # Global styles & design system
│   │   ├── layout.tsx       # Root layout
│   │   └── page.tsx         # Landing page
│   ├── components/           # React components
│   │   ├── admin/           # Admin-specific components
│   │   ├── instructor/      # Instructor components
│   │   ├── student/         # Student components
│   │   ├── AdminNav.tsx     # Admin navigation
│   │   ├── InstructorNav.tsx # Instructor navigation
│   │   ├── StudentNav.tsx   # Student navigation
│   │   ├── LoginForm.tsx    # Login form
│   │   ├── RegisterForm.tsx # Registration form
│   │   └── LandingPage.tsx  # Landing page component
│   └── lib/
│       ├── auth.ts          # Authentication logic
│       ├── db.ts            # Prisma client
│       └── ai-mentor.ts     # AI mentor analysis
├── uploads/                  # File upload directory
├── .env.example             # Environment variables template
├── next.config.js           # Next.js configuration
├── tailwind.config.ts       # Tailwind CSS configuration
├── tsconfig.json            # TypeScript configuration
└── package.json             # Dependencies
```

---

## 🎯 Key Features Explained

### Assignment Deadline Enforcement
- Assignments have a `dueDate` field
- Students **cannot** upload submissions after the deadline
- UI displays "Submission is closed after the due date"
- API validates and rejects late submissions

### AI Academic Mentor Analysis
The AI mentor evaluates three key metrics:

1. **Lecture Completion** (40% weight)
   - Tracks completed vs. total lectures
   - Encourages consistent learning

2. **Assignment Performance** (40% weight)
   - Monitors submission status
   - Detects missed deadlines
   - Tracks scores

3. **Quiz Performance** (20% weight)
   - Calculates average quiz scores
   - Identifies knowledge gaps

**Risk Levels**:
- 🟢 **Low**: Score > 70%
- 🟡 **Medium**: Score 40-70%
- 🔴 **High**: Score < 40%

**How it works**:
- **Students**: Access "AI Mentor" to run analysis on all courses or specific courses
- **Instructors**: Receive "Risk Alerts" for students identified as medium/high risk
- **Automated Tips**: System generates personalized improvement suggestions

### Progress Dashboard
Students can visualize their learning journey with:
- Lecture completion pie chart
- Assignment submission status
- Quiz performance metrics
- Overall progress indicators

---

## 📝 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npx prisma studio    # Open Prisma Studio (Database GUI)
npx prisma generate  # Generate Prisma Client
npx prisma db push   # Push schema changes to database
npx prisma db seed   # Seed database with demo data
```

---

## 🗄️ Database Schema

The system uses the following main models:

- **User**: Students, Instructors, Admins
- **Course**: Course information and metadata
- **Lecture**: YouTube playlist embeds with progress tracking
- **Assignment**: Tasks with deadlines and file uploads
- **Note**: Course materials (PDFs, documents)
- **Quiz**: Multiple-choice assessments
- **QuizQuestion**: Individual quiz questions
- **Announcement**: Course updates and news
- **Enrollment**: Student-course relationships
- **AssignmentSubmission**: Student assignment uploads
- **QuizAttempt**: Quiz completion records
- **LectureProgress**: Lecture completion tracking
- **AIMentorLog**: AI interaction history
- **RiskAlert**: At-risk student notifications

---

## 🚀 Deployment

### Production Build

```bash
npm run build
npm run start
```

### Environment Variables for Production

Update your `.env` file:

```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"  # For PostgreSQL
JWT_SECRET="your-production-secret-min-32-characters-long"
UPLOAD_DIR="./uploads"
GROQ_API_KEY="your-production-groq-api-key"
```

### Deployment Platforms

This project can be deployed on:
- **Vercel** (Recommended for Next.js)
- **Netlify**
- **Railway**
- **Heroku**
- **AWS / GCP / Azure**

---

## 🔧 Configuration

### Switching to PostgreSQL

1. Update `DATABASE_URL` in `.env`:
   ```env
   DATABASE_URL="postgresql://user:password@host:5432/dbname"
   ```

2. Update `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```

3. Run migrations:
   ```bash
   npx prisma migrate dev
   ```

### Custom Upload Directory

Change the `UPLOAD_DIR` in `.env` to any writable directory:
```env
UPLOAD_DIR="/path/to/uploads"
```

---

## 🎨 UI/UX Highlights

- **Modern Design**: Gradient-based color scheme with primary blue tones
- **Smooth Animations**: Scale, fade, slide, and rotate transitions
- **Glassmorphism**: Backdrop blur effects for modern aesthetics
- **Responsive**: Fully responsive design for mobile, tablet, and desktop
- **Custom Components**: Reusable button, card, and form components
- **Typography**: Beautiful font pairing with Outfit and JetBrains Mono
- **Visual Feedback**: Loading states, hover effects, and success indicators

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 👥 Authors

- Your Name - Initial work

---

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- Prisma team for the excellent ORM
- Tailwind CSS for the utility-first CSS framework
- All contributors and testers

---

## 📞 Support

For support, email your-email@example.com or open an issue in the repository.

---

<div align="center">

**Made with ❤️ using Next.js, TypeScript, and Tailwind CSS**

[⭐ Star this repository](#) | [🐛 Report Bug](#) | [✨ Request Feature](#)

</div>
