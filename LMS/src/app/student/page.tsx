import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export default async function StudentDashboard() {
  const session = await getSession();
  if (!session) return null;

  const enrollments = await prisma.enrollment.findMany({
    where: { studentId: session.userId },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          _count: { select: { assignments: true, quizzes: true, lectures: true } },
        },
      },
    },
  });

  const allCourses = await prisma.course.findMany({
    include: {
      instructor: { select: { name: true } },
      _count: { select: { assignments: true, quizzes: true, lectures: true } },
      enrollments: { where: { studentId: session.userId }, select: { id: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  const enrolledIds = new Set(enrollments.map((e) => e.courseId));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-primary-50/20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold gradient-text mb-2">My Courses</h1>
          <p className="text-slate-600">Browse and access your enrolled courses, or discover new learning opportunities</p>
        </div>

        {allCourses.length === 0 ? (
          <div className="card-premium p-16 text-center animate-scale-in">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
              <span className="text-4xl">📚</span>
            </div>
            <p className="text-slate-500 text-lg">No courses available yet</p>
            <p className="text-slate-400 text-sm mt-2">Instructors will add courses soon!</p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {allCourses.map((course, index) => {
              const isEnrolled = enrolledIds.has(course.id);
              return (
                <Link
                  key={course.id}
                  href={isEnrolled ? `/student/courses/${course.id}` : `/student/courses/${course.id}/enroll`}
                  className="group relative animate-slide-up"
                  style={{animationDelay: `${index * 0.05}s`}}
                >
                  <div className="card-hover p-6 h-full relative overflow-hidden">
                    {/* Background gradient effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 via-primary-50/0 to-primary-100/0 group-hover:from-primary-50/50 group-hover:via-primary-50/30 group-hover:to-primary-100/50 transition-all duration-500"></div>
                    
                    <div className="relative z-10">
                      {/* Course icon with gradient */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-primary-500/30 group-hover:shadow-xl group-hover:shadow-primary-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                          📖
                        </div>
                        {isEnrolled && (
                          <span className="px-3 py-1 text-xs font-bold text-emerald-700 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-full border border-emerald-300/50 shadow-sm">
                            ✓ Enrolled
                          </span>
                        )}
                      </div>
                      
                      <h2 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-primary-700 transition-colors">
                        {course.title}
                      </h2>
                      
                      <div className="flex items-center gap-2 mb-3">
                        <span className="w-6 h-6 rounded-full bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-xs">👨‍🏫</span>
                        <p className="text-sm text-slate-600 font-medium">{course.instructor.name}</p>
                      </div>
                      
                      {course.description && (
                        <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
                          {course.description}
                        </p>
                      )}
                      
                      {/* Course stats with icons */}
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 mb-4 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="text-primary-500">🎥</span>
                          <span className="font-medium">{course._count.lectures}</span>
                          <span>lectures</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-amber-500">📝</span>
                          <span className="font-medium">{course._count.assignments}</span>
                          <span>tasks</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-emerald-500">✅</span>
                          <span className="font-medium">{course._count.quizzes}</span>
                          <span>quizzes</span>
                        </div>
                      </div>
                      
                      {isEnrolled ? (
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 group-hover:gap-3 transition-all">
                          Continue Learning
                          <span className="text-lg">→</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-primary-500 to-primary-700 text-white text-sm font-bold shadow-lg shadow-primary-500/25 group-hover:shadow-xl group-hover:shadow-primary-500/35 transition-all">
                          Enroll Now
                          <span>→</span>
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
