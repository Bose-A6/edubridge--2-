import React, { useState } from 'react';
import { QuizQuestion } from '../types';
import { geminiService } from '../services/geminiService';
import { CheckCircle, XCircle, ArrowRight, RefreshCcw, HelpCircle, Sparkles, Loader2, BrainCircuit, AlertCircle } from 'lucide-react';

interface QuizProps {
  onUpdateContext: (question: QuizQuestion, selected?: number | null) => void;
  onOpenAssistant: () => void;
  onQuizComplete: (result: { topic: string; score: number; totalQuestions: number }) => void;
}

const Quiz: React.FC<QuizProps> = ({ onUpdateContext, onOpenAssistant, onQuizComplete }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  
  // Generation state
  const [isGenerating, setIsGenerating] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [generatedTopic, setGeneratedTopic] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentQuestion = questions[currentQuestionIndex];

  // Update context whenever question changes
  React.useEffect(() => {
    if (currentQuestion) {
      onUpdateContext(currentQuestion, null);
    }
  }, [currentQuestion, onUpdateContext]);

  const handleGenerateQuiz = async () => {
    if (!customTopic.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const newQuestions = await geminiService.generateQuiz(customTopic);
      if (newQuestions && newQuestions.length > 0) {
        setQuestions(newQuestions);
        setGeneratedTopic(customTopic);
        // Reset quiz state
        setCurrentQuestionIndex(0);
        setSelectedOption(null);
        setIsSubmitted(false);
        setScore(0);
        setShowSummary(false);
      } else {
        throw new Error("Received empty quiz data");
      }
    } catch (e) {
      console.error(e);
      setError("Failed to generate quiz. Please check your connection and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (isSubmitted) return;
    setSelectedOption(index);
    onUpdateContext(currentQuestion, index);
  };

  const handleSubmit = () => {
    if (selectedOption === null) return;
    setIsSubmitted(true);
    const correct = selectedOption === currentQuestion.correctAnswer;
    if (correct) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
    } else {
      setShowSummary(true);
      onQuizComplete({
        topic: generatedTopic || 'General Knowledge',
        score: score + (selectedOption === currentQuestion.correctAnswer ? 0 : 0), 
        totalQuestions: questions.length
      });
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setSelectedOption(null);
    setIsSubmitted(false);
    setScore(0);
    setShowSummary(false);
  };

  const resetToHome = () => {
    setQuestions([]);
    setCustomTopic('');
    setGeneratedTopic(null);
    setShowSummary(false);
    setScore(0);
    setCurrentQuestionIndex(0);
    setError(null);
  };

  // 1. SUMMARY VIEW
  if (showSummary) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center animate-fade-in">
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100 max-w-md w-full">
          <div className="mb-6">
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrophyIcon className="text-blue-600 w-12 h-12" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Quiz Completed!</h2>
            <p className="text-slate-500 mt-2">Results for <span className="font-semibold text-blue-600">{generatedTopic}</span> have been saved.</p>
          </div>
          
          <div className="text-4xl font-bold text-slate-900 mb-2">{score} / {questions.length}</div>
          <p className="text-slate-500 mb-8">Final Score</p>
          
          <div className="space-y-3">
             <button 
              onClick={handleRestart}
              className="w-full py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <RefreshCcw size={18} />
              Retry Same Quiz
            </button>
            <button 
               onClick={resetToHome}
               className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
            >
              Generate New Topic
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. START SCREEN (Empty State / Input)
  if (questions.length === 0) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-6 animate-fade-in max-w-2xl mx-auto text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg mb-8 transform rotate-3">
          <BrainCircuit className="text-white w-10 h-10" />
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
          What do you want to learn today?
        </h1>
        <p className="text-slate-500 mb-8 text-lg">
          Enter any topic—from Quantum Physics to Ancient History—and our AI will generate a personalized quiz for you instantly.
        </p>

        <div className="w-full relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Sparkles className="text-purple-500 h-5 w-5" />
          </div>
          <input
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateQuiz()}
            placeholder="e.g. Photosynthesis, European Capitals, Python Basics..."
            className="w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-xl shadow-sm focus:ring-4 focus:ring-blue-100 focus:border-blue-500 outline-none text-lg transition-all"
            disabled={isGenerating}
            autoFocus
          />
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-100 text-red-600 rounded-lg flex items-center gap-2 text-sm justify-center animate-fade-in">
            <AlertCircle size={16} />
            {error}
          </div>
        )}

        <button
          onClick={handleGenerateQuiz}
          disabled={!customTopic.trim() || isGenerating}
          className="mt-6 px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2 text-lg"
        >
          {isGenerating ? (
            <>
              <Loader2 className="animate-spin" /> Generating Quiz...
            </>
          ) : (
            <>
              Generate Quiz <ArrowRight size={20} />
            </>
          )}
        </button>
        
        {isGenerating && (
           <p className="mt-4 text-sm text-slate-400 animate-pulse">Consulting the AI knowledge base...</p>
        )}
      </div>
    );
  }

  // 3. ACTIVE QUIZ VIEW
  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto h-full flex flex-col">
      {/* Header / Progress */}
      <div className="mb-8">
        <div className="flex justify-between items-end mb-4">
           <div>
             <h2 className="text-xl font-bold text-slate-800">{generatedTopic} Quiz</h2>
             <span className="text-sm text-slate-500">Question {currentQuestionIndex + 1} of {questions.length}</span>
           </div>
           <button onClick={resetToHome} className="text-sm text-slate-400 hover:text-slate-600 underline">
             Quit
           </button>
        </div>
        <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-blue-600 transition-all duration-300 ease-out"
            style={{ width: `${((currentQuestionIndex + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-10 flex-grow flex flex-col animate-fade-in relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-500"></div>
        
        <h3 className="text-xl md:text-2xl font-bold text-slate-800 mb-8 leading-relaxed">
          {currentQuestion.question}
        </h3>

        <div className="space-y-3 flex-grow">
          {currentQuestion.options.map((option, index) => {
            let cardClass = "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group ";
            
            if (isSubmitted) {
              if (index === currentQuestion.correctAnswer) {
                cardClass += "border-green-500 bg-green-50 text-green-800";
              } else if (index === selectedOption) {
                cardClass += "border-red-500 bg-red-50 text-red-800";
              } else {
                cardClass += "border-slate-100 opacity-50";
              }
            } else {
              if (index === selectedOption) {
                cardClass += "border-blue-500 bg-blue-50 text-blue-800";
              } else {
                cardClass += "border-slate-100 hover:border-blue-200 hover:bg-slate-50 text-slate-700";
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleOptionSelect(index)}
                disabled={isSubmitted}
                className={cardClass}
              >
                <span className="font-medium">{option}</span>
                {isSubmitted && index === currentQuestion.correctAnswer && (
                  <CheckCircle className="text-green-600" size={20} />
                )}
                {isSubmitted && index === selectedOption && index !== currentQuestion.correctAnswer && (
                  <XCircle className="text-red-600" size={20} />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-8 pt-6 border-t border-slate-100 flex items-center justify-between">
           <button 
             onClick={onOpenAssistant}
             className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors"
           >
             <HelpCircle size={18} />
             Ask AI for Help
           </button>

          {!isSubmitted ? (
            <button
              onClick={handleSubmit}
              disabled={selectedOption === null}
              className={`px-6 py-3 rounded-lg font-semibold text-white transition-all ${
                selectedOption !== null 
                  ? 'bg-blue-600 hover:bg-blue-700 shadow-md transform hover:-translate-y-0.5' 
                  : 'bg-slate-300 cursor-not-allowed'
              }`}
            >
              Submit Answer
            </button>
          ) : (
             <div className="flex items-center gap-4">
               {selectedOption !== currentQuestion.correctAnswer && (
                 <span className="text-sm text-slate-500 italic hidden md:block">
                   {currentQuestion.explanation}
                 </span>
               )}
              <button
                onClick={handleNext}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md flex items-center gap-2 transition-all transform hover:-translate-y-0.5"
              >
                {currentQuestionIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
                <ArrowRight size={18} />
              </button>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Simple Icon component for the summary view
const TrophyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2h-4c0 1.25-.89 2.25-2 2.25S10 3.25 10 2H6c-1.1 0-2 1.12-2 2v5.33c0 2.94 2.13 5.37 5 5.86V15c0 1.1.9 2 2 2s2-.9 2-2v-1.81c2.87-.49 5-2.92 5-5.86V4c0-.88-.9-2-2-2Z"/></svg>
)

export default Quiz;