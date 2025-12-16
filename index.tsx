import React, { useState, ReactNode, ErrorInfo } from 'react';
import { createRoot } from 'react-dom/client';
import Home from './components/Home';
import Quiz from './components/Quiz';
import Videos from './components/Videos';
import Dashboard from './components/Dashboard';
import AIAssistant from './components/AIAssistant';
import { MOCK_STATS } from './constants';
import { AIContext, AppView, QuizQuestion, UserStats, VideoItem } from './types';
import { LayoutDashboard, BookOpen, GraduationCap, PlaySquare, Home as HomeIcon, Bot, AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

// Error Boundary Component
class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-red-100 max-w-lg w-full text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <AlertTriangle className="text-red-600 w-8 h-8" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">Something went wrong</h1>
            <p className="text-slate-500 mb-6">We encountered an error while loading the application.</p>
            
            <div className="bg-slate-900 text-slate-200 p-4 rounded-lg text-left text-xs font-mono overflow-auto max-h-48 mb-6">
               {this.state.error?.toString() || "Unknown Error"}
            </div>

            <button 
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const App = () => {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [userStats, setUserStats] = useState<UserStats>(MOCK_STATS);
  
  const [context, setContext] = useState<AIContext>({
    currentView: 'home',
    stats: MOCK_STATS
  });

  // Handler for Quiz completion - Live Dashboard Update
  const handleQuizComplete = (result: { topic: string; score: number; totalQuestions: number }) => {
    const percentage = Math.round((result.score / result.totalQuestions) * 100);
    const newActivity = {
      date: new Date().toISOString().split('T')[0],
      quizName: `${result.topic} Quiz`,
      topic: result.topic,
      score: percentage
    };

    setUserStats(prev => {
      const newTotal = prev.totalQuizzesTaken + 1;
      // Recalculate weighted average roughly
      const currentTotalScore = prev.averageScore * prev.totalQuizzesTaken;
      const newAvg = Math.round((currentTotalScore + percentage) / newTotal);

      // Update mastery
      const newMastery = prev.masteryByTopic.map(m => {
        if (m.topic === result.topic) {
          return { ...m, level: Math.round((m.level + percentage) / 2) };
        }
        return m;
      });
      
      // If topic not in mastery list, add it
      if (!newMastery.find(m => m.topic === result.topic)) {
        newMastery.push({ topic: result.topic, level: percentage });
      }

      const newStats = {
        ...prev,
        totalQuizzesTaken: newTotal,
        averageScore: newAvg,
        masteryByTopic: newMastery,
        recentActivity: [newActivity, ...prev.recentActivity]
      };

      // Update AI context with new stats
      setContext(prevCtx => ({ ...prevCtx, stats: newStats }));
      
      return newStats;
    });
  };

  // Handler for Video Watched
  const handleVideoWatch = (video: VideoItem) => {
    setUserStats(prev => {
       const newActivity = {
         date: new Date().toISOString().split('T')[0],
         quizName: `Watched: ${video.title}`,
         topic: video.topic || 'General', 
         score: 100 // Mark as 100 for completed view
       };

       const newStats = {
         ...prev,
         videosWatched: prev.videosWatched + 1,
         recentActivity: [newActivity, ...prev.recentActivity]
       };
       setContext(prevCtx => ({ ...prevCtx, stats: newStats }));
       return newStats;
    });
  };

  // Handler for Quiz context updates
  const handleQuizContextUpdate = (question: QuizQuestion, selected?: number | null) => {
     setContext(prev => ({
       ...prev,
       currentView: 'quiz',
       quizState: {
         currentQuestion: question,
         selectedAnswer: selected,
         isCorrect: selected !== null && selected !== undefined ? selected === question.correctAnswer : undefined
       }
     }));
  };

  // Switch view handler
  const handleViewChange = (view: AppView) => {
    setCurrentView(view);
    
    // Close floating assistant if navigating to dedicated assistant page
    if (view === 'assistant') {
      setIsAssistantOpen(false);
    }

    setContext(prev => ({
       ...prev, 
       currentView: view,
       // Reset quiz state when leaving quiz
       quizState: view === 'quiz' ? prev.quizState : undefined,
       stats: userStats 
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24">
       {/* Mobile Top Header - Minimal */}
       <header className="bg-white/80 backdrop-blur-md border-b border-slate-200 sticky top-0 z-30 px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
             <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-sm">
               <GraduationCap size={20} />
             </div>
             <span className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-700">
               EduBridge
             </span>
          </div>
          <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-500 text-xs font-bold border border-white shadow-sm">
             US
          </div>
       </header>

       {/* Main Content */}
       <main className="max-w-md mx-auto sm:max-w-7xl px-4 sm:px-6 py-6">
         {currentView === 'home' && (
           <Home stats={userStats} onNavigate={handleViewChange} />
         )}
         {currentView === 'dashboard' && (
           <Dashboard stats={userStats} />
         )}
         {currentView === 'quiz' && (
           <Quiz 
             onUpdateContext={handleQuizContextUpdate}
             onOpenAssistant={() => setIsAssistantOpen(true)}
             onQuizComplete={handleQuizComplete}
           />
         )}
         {currentView === 'videos' && (
            <Videos onWatch={handleVideoWatch} />
         )}
         {currentView === 'assistant' && (
            <AIAssistant context={context} mode="page" />
         )}
       </main>

       {/* Mobile Bottom Navigation */}
       <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-slate-200 z-40 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
         <div className="flex justify-around items-center h-16">
            <button
              onClick={() => handleViewChange('home')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === 'home' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <HomeIcon size={currentView === 'home' ? 24 : 22} strokeWidth={currentView === 'home' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Home</span>
            </button>

            <button
              onClick={() => handleViewChange('dashboard')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === 'dashboard' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <LayoutDashboard size={currentView === 'dashboard' ? 24 : 22} strokeWidth={currentView === 'dashboard' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Stats</span>
            </button>

            <button
              onClick={() => handleViewChange('quiz')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === 'quiz' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <div className={`p-2 rounded-full ${currentView === 'quiz' ? 'bg-blue-100' : ''}`}>
                 <BookOpen size={currentView === 'quiz' ? 24 : 22} className={currentView === 'quiz' ? 'fill-blue-600 text-blue-600' : ''} />
              </div>
            </button>

            <button
              onClick={() => handleViewChange('videos')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === 'videos' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <PlaySquare size={currentView === 'videos' ? 24 : 22} strokeWidth={currentView === 'videos' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">Videos</span>
            </button>

            <button
              onClick={() => handleViewChange('assistant')}
              className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
                currentView === 'assistant' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Bot size={currentView === 'assistant' ? 24 : 22} strokeWidth={currentView === 'assistant' ? 2.5 : 2} />
              <span className="text-[10px] font-medium">AI Chat</span>
            </button>
         </div>
       </nav>

       {/* AI Assistant Floating Widget - Adjusted position for Bottom Nav */}
       {currentView !== 'assistant' && (
         <AIAssistant 
           context={context}
           isOpen={isAssistantOpen}
           onOpen={() => setIsAssistantOpen(true)}
           onClose={() => setIsAssistantOpen(false)}
           mode="widget"
         />
       )}
    </div>
  );
};

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}