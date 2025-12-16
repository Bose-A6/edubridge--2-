import React from 'react';
import { UserStats, AppView } from '../types';
import { BookOpen, PlaySquare, Bot, ArrowRight, Activity, Sparkles } from 'lucide-react';

interface HomeProps {
  stats: UserStats;
  onNavigate: (view: AppView) => void;
}

const Home: React.FC<HomeProps> = ({ stats, onNavigate }) => {
  return (
    <div className="space-y-6 animate-fade-in pb-4">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-blue-600 to-indigo-800 rounded-3xl p-6 md:p-12 text-white shadow-xl overflow-hidden relative">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-3 bg-white/10 w-fit px-3 py-1 rounded-full backdrop-blur-sm border border-white/20">
            <Sparkles size={14} className="text-yellow-300" />
            <span className="text-xs font-medium tracking-wide">GEMINI POWERED</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold mb-3 leading-tight">Master Any Subject</h1>
          <p className="text-blue-100 text-sm md:text-lg mb-6 leading-relaxed opacity-90">Personalized quizzes, interactive lessons, and your own AI tutor.</p>
          <button
            onClick={() => onNavigate('quiz')}
            className="w-full md:w-auto bg-white text-blue-700 px-6 py-3.5 rounded-xl font-bold hover:bg-blue-50 transition-colors shadow-lg flex items-center justify-center gap-2 active:scale-95 duration-200"
          >
            Start Learning <ArrowRight size={18} />
          </button>
        </div>
        {/* Decorative background elements */}
        <div className="absolute right-0 top-0 w-48 h-48 bg-white/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
        <div className="absolute bottom-0 right-10 w-32 h-32 bg-purple-500/30 rounded-full blur-2xl pointer-events-none"></div>
      </div>

      {/* Stats Section - Horizontal Scroll on very small screens */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 text-slate-700 font-bold">
            <Activity size={20} className="text-blue-500" />
            <h3>Your Activity</h3>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center justify-center text-center">
            <div className="text-xl font-bold text-slate-800">{stats.totalQuizzesTaken}</div>
            <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider mt-1">Quizzes</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center justify-center text-center">
             <div className="text-xl font-bold text-slate-800">{stats.averageScore}%</div>
             <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider mt-1">Score</div>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex flex-col items-center justify-center text-center">
             <div className="text-xl font-bold text-slate-800">{stats.videosWatched}</div>
             <div className="text-slate-500 text-[10px] font-medium uppercase tracking-wider mt-1">Videos</div>
          </div>
        </div>
      </div>

      {/* Quick Access Cards */}
      <div className="grid grid-cols-1 gap-4">
        <div
          onClick={() => onNavigate('quiz')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 active:bg-slate-50 transition-colors"
        >
          <div className="w-14 h-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 shrink-0">
            <BookOpen size={26} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-800">Practice Quizzes</h3>
            <p className="text-slate-500 text-sm">Test your knowledge.</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
             <ArrowRight size={16} />
          </div>
        </div>

        <div
          onClick={() => onNavigate('videos')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 active:bg-slate-50 transition-colors"
        >
          <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600 shrink-0">
            <PlaySquare size={26} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-800">Video Library</h3>
            <p className="text-slate-500 text-sm">Visual explanations.</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
             <ArrowRight size={16} />
          </div>
        </div>

        <div
          onClick={() => onNavigate('assistant')}
          className="bg-white p-5 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 active:bg-slate-50 transition-colors"
        >
          <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center text-purple-600 shrink-0">
            <Bot size={26} />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-bold text-slate-800">AI Assistant</h3>
            <p className="text-slate-500 text-sm">Ask your personal tutor.</p>
          </div>
          <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
             <ArrowRight size={16} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;