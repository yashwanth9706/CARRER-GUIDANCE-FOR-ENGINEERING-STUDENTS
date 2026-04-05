import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { GlassCard } from '../components/GlassCard';
import { CareerPath, SkillProgress } from '../types';
import { BookOpen, TrendingUp, Award, ChevronRight, PlusCircle, Target } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '../lib/utils';

import { Skeleton } from '../components/Skeleton';

export default function Dashboard() {
  const { profile } = useAuth();
  const [careerPaths, setCareerPaths] = useState<CareerPath[]>([]);
  const [skills, setSkills] = useState<SkillProgress[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!profile?.uid) return;

      const pathsPath = 'career_paths';
      const skillsPath = `users/${profile.uid}/skill_progress`;

      try {
        // Fetch career paths
        const pathsSnap = await getDocs(query(collection(db, pathsPath), limit(3)));
        const paths = pathsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as CareerPath));
        setCareerPaths(paths);

        // Mock data if empty for demo
        if (paths.length === 0) {
          setCareerPaths([
            { id: '1', title: 'AI Engineer', description: 'Build intelligent systems and models.', skillsRequired: ['Python', 'ML', 'Math'], roadmap: [] },
            { id: '2', title: 'Full Stack Dev', description: 'Build end-to-end web applications.', skillsRequired: ['React', 'Node', 'SQL'], roadmap: [] }
          ]);
        }

        // Fetch real skills from Firestore
        const skillsSnap = await getDocs(collection(db, skillsPath));
        const userSkills = skillsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as SkillProgress));
        setSkills(userSkills);

      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    if (profile) fetchData();
  }, [profile]);

  if (loading) {
    return (
      <div className="p-6 space-y-8 max-w-5xl mx-auto">
        <div className="space-y-2">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between">
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Skeleton className="h-48 rounded-3xl" />
              <Skeleton className="h-48 rounded-3xl" />
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-64 rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 pb-32 space-y-8 max-w-5xl mx-auto">
      <header className="space-y-2 mb-10 mt-6 md:mt-2">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl font-extrabold text-stone-900 tracking-tight"
        >
          Hi {profile?.name.split(' ')[0] || 'There'} 👋
        </motion.h1>
        <p className="text-lg text-stone-500 font-medium tracking-wide">
          Ready to level up your engineering career today?
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Career Suggestions */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <BookOpen size={20} className="text-amber-600" />
              Career Suggestions
            </h2>
            <Link to="/career-paths" className="text-sm font-semibold text-amber-600 hover:text-amber-700 hover:underline">View all</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {careerPaths.map((path) => (
              <Link key={path.id} to={`/roadmap?path=${path.id}`}>
                <GlassCard className="p-5 h-full flex flex-col justify-between group cursor-pointer">
                  <div>
                    <h3 className="text-lg font-bold text-stone-900 group-hover:text-amber-700 transition-colors">{path.title}</h3>
                    <p className="text-sm text-stone-500 mt-1 line-clamp-2">{path.description}</p>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {path.skillsRequired.slice(0, 3).map(skill => (
                      <span key={skill} className="text-[10px] px-2.5 py-1 bg-stone-100 text-stone-700 font-semibold rounded-full border border-stone-200">{skill}</span>
                    ))}
                  </div>
                </GlassCard>
              </Link>
            ))}
          </div>
        </div>

        {/* Skill Progress */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp size={20} className="text-purple-600" />
              Skill Progress
            </h2>
            <Link to="/roadmap" className="p-1.5 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors">
              <PlusCircle size={20} />
            </Link>
          </div>
          <GlassCard className="space-y-6">
            {skills.length > 0 ? (
              <>
                {skills.map((skill) => (
                  <div key={skill.id} className="space-y-2">
                    <div className="flex justify-between text-sm font-semibold text-stone-700">
                      <span>{skill.skillName}</span>
                      <span className="text-stone-500">{skill.progress}%</span>
                    </div>
                    <div className="h-2.5 bg-stone-200 rounded-full overflow-hidden border border-stone-300">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.progress}%` }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className={cn(
                          "h-full rounded-full",
                          skill.progress === 100 ? "bg-green-500" : "bg-gradient-to-r from-amber-500 to-orange-500"
                        )}
                      />
                    </div>
                  </div>
                ))}
                <Link to="/roadmap" className="w-full py-2 text-sm font-semibold text-slate-500 hover:text-blue-600 transition-colors flex items-center justify-center gap-1">
                  View Roadmap <ChevronRight size={16} />
                </Link>
              </>
            ) : (
              <div className="py-8 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 border border-slate-200 shadow-sm">
                  <Target size={28} />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-700">No skills tracked yet</p>
                  <p className="text-xs text-slate-500 font-medium">Start a roadmap to track your progress</p>
                </div>
                <Link to="/career-paths" className="inline-block glass-button text-sm py-2 px-5 mt-2">
                  Find a Career Path
                </Link>
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Recommended Courses */}
      <section className="space-y-4 pt-4">
        <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
          <Award size={20} className="text-pink-600" />
          Recommended Courses
        </h2>
        <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
          {[
            { title: 'Advanced Algorithms', platform: 'Coursera', color: 'from-blue-500/20' },
            { title: 'Cloud Architecture', platform: 'Udemy', color: 'from-purple-500/20' },
            { title: 'AI Ethics', platform: 'edX', color: 'from-pink-500/20' }
          ].map((course, i) => (
            <GlassCard key={i} className={cn("min-w-[260px] p-6 border-l-4 border-l-amber-500", course.color.replace('/20', '/10'))}>
              <h4 className="font-bold text-lg text-stone-900">{course.title}</h4>
              <p className="text-sm text-stone-500 mt-1 font-medium">{course.platform}</p>
              <button className="mt-5 text-sm font-bold text-amber-700 hover:text-white transition-colors hover:bg-amber-600 bg-amber-100 px-4 py-2 rounded-full border border-amber-200">
                Start Learning
              </button>
            </GlassCard>
          ))}
        </div>
      </section>
    </div>
  );
}
