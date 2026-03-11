import Link from 'next/link';
import { prisma } from '@/lib/db';
import { getSession } from '@/lib/auth';

export default async function InstructorDashboard() {
  const session = await getSession();
  if (!session) return null;

  const courses = await prisma.course.findMany({
    where: session.role === 'ADMIN' ? {} : { instructorId: session.userId },
    include: {
      instructor: { select: { name: true } },
      _count: {
        select: { enrollments: true, assignments: true, quizzes: true, lectures: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-primary-50/20">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 animate-slide-up">
          <div>
            <h1 className="text-3xl font-bold gradient-text mb-2">{session.role === 'ADMIN' ? 'All Courses' : 'My Courses'}</h1>
            <p className="text-slate-600">
              {session.role === 'ADMIN' ? 'View and manage all courses in the system' : 'Create and manage your courses, content, and students'}
            </p>
          </div>
          {session.role === 'INSTRUCTOR' && (
            <Link href="/instructor/courses/new" className="btn-primary flex items-center gap-2">
              <span>+</span>
              Create Course
            </Link>
          )}
        </div>

        {courses.length === 0 ? (
          <div className="card-premium p-16 text-center animate-scale-in">
            <div className="w-20 h-20 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
              <span className="text-4xl">📚</span>
            </div>
            <p className="text-slate-500 text-lg font-medium mb-2">No courses yet</p>
            <p className="text-slate-400 text-sm max-w-md mx-auto">
              You have not created any courses yet. Create your first course to add lectures, assignments, and quizzes.
            </p>
            {session.role === 'INSTRUCTOR' && (
              <Link href="/instructor/courses/new" className="btn-primary inline-flex items-center gap-2 mt-6">
                <span>+</span>
                Create Your First Course
              </Link>
            )}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((course, index) => (
              <Link
                key={course.id}
                href={`/instructor/courses/${course.id}`}
                className="group relative animate-slide-up"
                style={{animationDelay: `${index * 0.05}s`}}
              >
                <div className="card-hover p-6 h-full relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 via-primary-50/0 to-primary-100/0 group-hover:from-primary-50/50 group-hover:via-primary-50/30 group-hover:to-primary-100/50 transition-all duration-500"></div>
                  
                  <div className="relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 text-white flex items-center justify-center font-bold text-xl shadow-lg shadow-primary-500/30 group-hover:shadow-xl group-hover:shadow-primary-500/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 mb-4">
                      📚
                    </div>
                    
                    <h2 className="font-bold text-lg text-slate-900 mb-2 group-hover:text-primary-700 transition-colors">
                      {course.title}
                    </h2>
                    
                    {session.role === 'ADMIN' && (
                      <div className="flex items-center gap-2 mb-2">
                        <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-xs">👨‍🏫</span>
                        <p className="text-sm text-slate-600 font-medium">{course.instructor.name}</p>
                      </div>
                    )}
                    
                    {course.description && (
                      <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>
                    )}
                    
                    <div className="grid grid-cols-2 gap-3 text-xs text-slate-500 mb-4 pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        <span className="text-primary-500">👥</span>
                        <span className="font-medium">{course._count.enrollments}</span>
                        <span>students</span>
                      </div>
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
                    
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-primary-600 group-hover:gap-3 transition-all">
                      Manage Course
                      <span className="text-lg">→</span>
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
