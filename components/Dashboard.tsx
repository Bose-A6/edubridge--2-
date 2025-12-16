import React, { useState, useMemo } from 'react';
import { UserStats } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, RadialBarChart, RadialBar } from 'recharts';
import { Trophy, Target, Clock, TrendingUp, Filter, ChevronDown, PlayCircle } from 'lucide-react';

interface DashboardProps {
  stats: UserStats;
}

const Dashboard: React.FC<DashboardProps> = ({ stats }) => {
  const [selectedTopic, setSelectedTopic] = useState<string>('All');

  const topics = useMemo(() => ['All', ...stats.masteryByTopic.map(m => m.topic)], [stats.masteryByTopic]);

  const filteredActivity = useMemo(() => {
    return selectedTopic === 'All' 
      ? stats.recentActivity 
      : stats.recentActivity.filter(a => a.topic === selectedTopic);
  }, [selectedTopic, stats.recentActivity]);

  const currentMastery = useMemo(() => {
    if (selectedTopic === 'All') return stats.masteryByTopic;
    return stats.masteryByTopic.filter(m => m.topic === selectedTopic);
  }, [selectedTopic, stats.masteryByTopic]);

  // Dynamic KPI calculations based on selection
  const kpiData = useMemo(() => {
    // Basic calculation for study time: 15 mins per quiz, 10 mins per video
    const quizMinutes = stats.totalQuizzesTaken * 15;
    const videoMinutes = stats.videosWatched * 10;
    const totalMinutes = quizMinutes + videoMinutes;
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    const timeString = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

    if (selectedTopic === 'All') {
      const bestTopic = stats.masteryByTopic.length > 0 
        ? stats.masteryByTopic.reduce((prev, current) => (prev.level > current.level) ? prev : current).topic 
        : '-';

      return {
        count: stats.totalQuizzesTaken,
        avg: stats.averageScore,
        videos: stats.videosWatched,
        topTopic: bestTopic,
        studyTime: timeString
      };
    }
    
    // Calculate for specific topic based on available history
    const count = filteredActivity.length;
    // Filter out generic video activity from score calculation if needed, 
    // but assuming for now simple avg is okay or we check if it's a quiz
    const quizzesOnly = filteredActivity.filter(a => !a.quizName.startsWith('Watched:'));
    const totalScore = quizzesOnly.reduce((acc, curr) => acc + curr.score, 0);
    const avg = quizzesOnly.length > 0 ? Math.round(totalScore / quizzesOnly.length) : 0;
    
    // Approximation for topic study time
    const topicMinutes = count * 15; 
    
    return {
      count: count, 
      avg: avg,
      videos: '-', // Video stats by topic not fully tracked in mock
      topTopic: selectedTopic,
      studyTime: `${topicMinutes}m` 
    };
  }, [selectedTopic, filteredActivity, stats]);

  return (
    <div className="space-y-6 animate-fade-in pb-6">
      <div className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Learning Dashboard</h2>
          <span className="text-sm text-slate-500">Overview of your progress</span>
        </div>
        
        <div className="relative group w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Filter size={16} className="text-slate-500" />
          </div>
          <select
            value={selectedTopic}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="pl-10 pr-10 py-3 bg-white border border-slate-200 text-slate-700 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 block w-full appearance-none shadow-sm cursor-pointer hover:border-blue-300 transition-colors"
          >
            {topics.map(topic => (
              <option key={topic} value={topic}>{topic}</option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-500">
            <ChevronDown size={16} />
          </div>
        </div>
      </div>

      {/* KPI Cards - 2 Columns on Mobile */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start gap-2">
          <div className="p-2 bg-blue-100 text-blue-600 rounded-lg">
            <Trophy size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{kpiData.count}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">Quizzes</p>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start gap-2">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <PlayCircle size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{kpiData.videos}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">Videos</p>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start gap-2">
          <div className="p-2 bg-green-100 text-green-600 rounded-lg">
            <Target size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{kpiData.avg}%</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">Avg Score</p>
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-start gap-2">
          <div className="p-2 bg-orange-100 text-orange-600 rounded-lg">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-800">{kpiData.studyTime}</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wide font-medium">Time</p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="flex flex-col gap-6">
        {/* Mastery Chart */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            {selectedTopic === 'All' ? 'Topic Mastery' : 'Current Level'}
          </h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              {selectedTopic === 'All' ? (
                 stats.masteryByTopic.length > 0 ? (
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={stats.masteryByTopic}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="topic" tick={{ fill: '#64748b', fontSize: 10 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Mastery"
                      dataKey="level"
                      stroke="#6366f1"
                      fill="#818cf8"
                      fillOpacity={0.5}
                    />
                    <Tooltip 
                       contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                    />
                  </RadarChart>
                 ) : (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400">
                     <p className="text-sm">No data yet</p>
                  </div>
                 )
              ) : (
                <RadialBarChart 
                  innerRadius="60%" 
                  outerRadius="100%" 
                  data={[{ name: selectedTopic, level: currentMastery[0]?.level || 0, fill: '#6366f1' }]} 
                  startAngle={90} 
                  endAngle={-270}
                >
                   <RadialBar background dataKey="level" cornerRadius={30} />
                   <text x="50%" y="45%" textAnchor="middle" dominantBaseline="middle" className="text-4xl font-bold fill-slate-800">
                     {currentMastery[0]?.level || 0}%
                   </text>
                   <text x="50%" y="60%" textAnchor="middle" dominantBaseline="middle" className="text-xs fill-slate-500">
                     Mastery Level
                   </text>
                </RadialBarChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Bar Chart */}
        <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
             Performance Trend
          </h3>
          <div className="h-56">
            {filteredActivity.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredActivity}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="quizName" hide />
                  <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                  <Tooltip 
                    cursor={{ fill: '#f1f5f9' }}
                    contentStyle={{ backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}
                  />
                  <Bar dataKey="score" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <div className="p-4 bg-slate-50 rounded-full mb-2">
                   <Clock size={24} />
                 </div>
                 <p className="text-sm">No recent activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;