
import React, { useState } from 'react';
import { AppState, Question, UserAnswer } from './types';
import { parseContentToQuiz } from './services/geminiService';
import WelcomeView from './components/WelcomeView';
import QuizView from './components/QuizView';
import ResultView from './components/ResultView';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(AppState.WELCOME);
  const [allQuestionsPool, setAllQuestionsPool] = useState<Question[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<UserAnswer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quizLimit, setQuizLimit] = useState<number>(0);

  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArr = [...array];
    for (let i = newArr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
    }
    return newArr;
  };

  const deepShuffle = (qs: Question[]): Question[] => {
    const shuffledQs = shuffleArray(qs);
    return shuffledQs.map(q => ({
      ...q,
      options: shuffleArray(q.options)
    }));
  };

  const handleStartQuiz = async (text: string, limit: number) => {
    if (!text.trim()) {
      setError("请输入文档内容");
      return;
    }
    
    setLoading(true);
    setError(null);
    setQuizLimit(limit);
    try {
      const parsedQuestions = await parseContentToQuiz(text);
      if (parsedQuestions.length === 0) {
        throw new Error("未能识别出任何题目，请确保文本中包含选择题或填空题。");
      }
      setAllQuestionsPool(parsedQuestions);
      
      let selected = deepShuffle(parsedQuestions);
      if (limit > 0 && limit < selected.length) {
        selected = selected.slice(0, limit);
      }
      
      setQuestions(selected);
      setAnswers([]);
      setState(AppState.QUIZ);
    } catch (err: any) {
      setError(err.message || "解析失败，可能是题目数量过多触发了系统限制。建议分两批导入。");
    } finally {
      setLoading(false);
    }
  };

  const handleReplay = () => {
    let selected = deepShuffle(allQuestionsPool);
    if (quizLimit > 0 && quizLimit < selected.length) {
      selected = selected.slice(0, quizLimit);
    }
    setQuestions(selected);
    setAnswers([]);
    setState(AppState.QUIZ);
  }

  const handleFinishQuiz = (finalAnswers: UserAnswer[]) => {
    setAnswers(finalAnswers);
    setState(AppState.RESULT);
  };

  const handleRestart = () => {
    setState(AppState.WELCOME);
    setAllQuestionsPool([]);
    setQuestions([]);
    setAnswers([]);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8">
      <div className="w-full max-w-2xl bg-white shadow-xl rounded-2xl overflow-hidden min-h-[600px] flex flex-col">
        {loading && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin" />
            <div className="text-center">
              <p className="text-slate-800 font-bold text-lg">正在深度解析 70+ 道题目</p>
              <p className="text-slate-500 text-sm mt-1">这可能需要 20-40 秒时间，请勿关闭窗口...</p>
              <div className="mt-6 flex justify-center gap-2">
                <div className="w-2 h-2 bg-indigo-200 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-indigo-600 rounded-full animate-bounce delay-150"></div>
              </div>
            </div>
          </div>
        )}

        {!loading && state === AppState.WELCOME && (
          <WelcomeView onStart={handleStartQuiz} error={error} />
        )}

        {!loading && state === AppState.QUIZ && (
          <QuizView questions={questions} onFinish={handleFinishQuiz} />
        )}

        {!loading && state === AppState.RESULT && (
          <ResultView 
            questions={questions} 
            answers={answers} 
            onRestart={handleRestart}
            onReplay={handleReplay}
          />
        )}
      </div>
      
      <footer className="mt-8 text-slate-400 text-sm">
        &copy; 2024 智能题库助手 - 高效练习工具
      </footer>
    </div>
  );
};

export default App;
