import React, { useState } from "react";
import { 
  Trophy, 
  Flame, 
  BookOpen, 
  Play, 
  CheckCircle, 
  Award, 
  Info, 
  ChevronRight,
  ShieldCheck,
  Star
} from "lucide-react";
import { Lesson, UserProgress } from "../types";

interface LearningCenterViewProps {
  progress: UserProgress;
  onUpdateProgress: (updates: Partial<UserProgress>) => void;
}

const ALL_LESSONS: Lesson[] = [
  { id: "l1", category: "alphabet", title: "Level 1: Alphabet A, B, C", description: "Learn structural hand configuration for basic letters A, B, and C.", targetSign: "A", xpReward: 50, unlocked: true },
  { id: "l2", category: "alphabet", title: "Level 2: Alphabet W, X, Y", description: "Advance your wrist spellings by mapping spelling shapes W, X, and Y.", targetSign: "W", xpReward: 75, unlocked: true },
  { id: "l3", category: "number", title: "Numbers 1 to 5 Spatial Grid", description: "Track basic single-digit counts through coordinate metrics.", targetSign: "3", xpReward: 60, unlocked: true },
  { id: "l4", category: "word", title: "Essential Word: WATER", description: "Formulate the essential urgent sign spelling for water.", targetSign: "WATER", xpReward: 100, unlocked: true },
  { id: "l5", category: "phrase", title: "Conversational: HELLO MY FRIEND", description: "Pioneer complete multiple-gestures conversation flows gracefully.", targetSign: "HELLO FRIEND", xpReward: 150, unlocked: true }
];

export default function LearningCenterView({ progress, onUpdateProgress }: LearningCenterViewProps) {
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeCategory, setActiveCategory] = useState<'alphabet' | 'number' | 'word' | 'phrase'>('alphabet');
  const [learningStep, setLearningStep] = useState<"demo" | "exercise" | "score">("demo");
  const [exerciseGuess, setExerciseGuess] = useState("");
  const [scoreResult, setScoreResult] = useState({ accuracy: 0, xpGained: 0, passed: false });

  const filteredLessons = ALL_LESSONS.filter(l => l.category === activeCategory);

  const startLesson = (lesson: Lesson) => {
    setActiveLesson(lesson);
    setLearningStep("demo");
    setExerciseGuess("");
  };

  const submitExercise = (userAnswer: string) => {
    if (!activeLesson) return;
    
    const isCorrect = userAnswer.toUpperCase() === activeLesson.targetSign.toUpperCase();
    const mockAccuracy = isCorrect ? 95 + Math.floor(Math.random() * 5) : 30 + Math.floor(Math.random() * 20);
    const passed = mockAccuracy >= 80;
    
    setScoreResult({
      accuracy: mockAccuracy,
      xpGained: passed ? activeLesson.xpReward : 10,
      passed
    });
    setLearningStep("score");

    if (passed) {
      // Reward standard XP and save lesson state to global states
      const updatedCompleted = [...progress.completedLessons];
      if (!updatedCompleted.includes(activeLesson.id)) {
        updatedCompleted.push(activeLesson.id);
      }
      const newXp = progress.xp + activeLesson.xpReward;
      const calculatedLevel = Math.floor(newXp / 150) + 1; // Level up threshold logic

      onUpdateProgress({
        xp: newXp,
        level: calculatedLevel,
        completedLessons: updatedCompleted,
        streak: progress.streak + 1
      });
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      
      {/* Learning HUD Stats Card */}
      <div className="bg-gradient-to-r from-purple-900/60 to-indigo-900/60 border border-purple-800/80 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <span className="text-xs font-mono text-purple-300 font-semibold uppercase tracking-wider">Interactive Gamified Suite</span>
          <h1 className="text-3xl font-extrabold text-white mt-1">SignSpeak Academy</h1>
          <p className="text-purple-200 text-sm mt-1 max-w-xl">
            Test and level up your physical sign language spellings. Achieve perfect stability markers to earn unique legacy badges.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <div className="bg-slate-950/80 px-4 py-3 border border-purple-900 rounded-xl text-center min-w-24">
            <div className="text-[10px] text-slate-500 font-mono">YOUR Rank</div>
            <div className="text-2xl font-black text-purple-400 font-mono">Lvl {progress.level}</div>
          </div>
          <div className="bg-slate-950/80 px-4 py-3 border border-purple-900 rounded-xl text-center min-w-24">
            <div className="text-[10px] text-slate-500 font-mono">TOTAL XP</div>
            <div className="text-2xl font-black text-emerald-400 font-mono">{progress.xp} XP</div>
          </div>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-900 pb-3">
        {(['alphabet', 'number', 'word', 'phrase'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => { setActiveCategory(cat); setActiveLesson(null); }}
            className={`px-5 py-2.5 rounded-lg text-xs font-mono font-bold uppercase transition cursor-pointer ${
              activeCategory === cat 
                ? "bg-purple-600 border border-purple-500 text-white shadow-md shadow-purple-500/10" 
                : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
            }`}
          >
            {cat} Trainer
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side: Lesson Selection Cards (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <h3 className="text-xs uppercase font-mono tracking-widest text-slate-400">Available Syllabuses</h3>
          <div className="space-y-3">
            {filteredLessons.map((lesson) => {
              const isCompleted = progress.completedLessons.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  onClick={() => startLesson(lesson)}
                  className={`bg-slate-900 border hover:border-purple-500/50 p-4 rounded-xl transition cursor-pointer flex justify-between items-center ${
                    activeLesson?.id === lesson.id ? "border-purple-500/80 bg-purple-950/10" : "border-slate-800"
                  }`}
                >
                  <div className="space-y-1 pr-4">
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-sm text-white">{lesson.title}</h4>
                      {isCompleted && (
                        <span className="text-[10px] bg-emerald-950/80 text-emerald-400 border border-emerald-900 px-2 py-0.5 rounded-full font-mono font-extrabold uppercase">
                          Passed
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{lesson.description}</p>
                    <div className="text-[10px] text-purple-400 font-mono font-bold">Reward: {lesson.xpReward} XP</div>
                  </div>
                  <Play className="w-5 h-5 text-purple-400 flex-shrink-0" />
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Side: Simulator Learning Canvas Sandbox (7 Cols) */}
        <div className="lg:col-span-7 bg-slate-900 border border-slate-850 p-6 rounded-xl flex flex-col justify-between">
          {!activeLesson ? (
            <div className="h-96 flex flex-col items-center justify-center text-center space-y-3">
              <BookOpen className="w-12 h-12 text-slate-600" />
              <h4 className="font-bold text-slate-400">Select a syllabus level on the left to activate training</h4>
              <p className="text-xs text-slate-500 max-w-sm">Learn Alphabet hand shapes and configure key skeletal landmark checkpoints.</p>
            </div>
          ) : (
            <div className="space-y-6 h-full flex flex-col justify-between">
              
              {/* Active Lesson Header */}
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="font-bold text-white">{activeLesson.title}</h3>
                  <p className="text-xs text-purple-400 font-mono">Active Target Target: "{activeLesson.targetSign}"</p>
                </div>
                <span className="text-xs font-mono bg-slate-950 border border-slate-800 px-3 py-1 rounded-full text-slate-400">
                  Step {learningStep === "demo" ? "1: Study Shape" : learningStep === "exercise" ? "2: Execute Test" : "3: Metrics Score"}
                </span>
              </div>

              {/* Steps Body */}
              <div className="flex-1 my-4 flex flex-col items-center justify-center text-center bg-slate-950 rounded-xl p-6 border border-slate-850 relative">
                
                {learningStep === "demo" && (
                  <div className="space-y-4 max-w-sm">
                    <div className="w-24 h-24 bg-slate-900 border border-purple-500/30 rounded-full flex items-center justify-center mx-auto shadow-inner">
                      {/* Dynamic visual representation */}
                      <span className="text-4xl font-extrabold text-purple-400 font-mono">{activeLesson.targetSign}</span>
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-sm text-slate-200">Sign Structure Description</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">
                        To form original target <strong className="text-purple-400 font-mono">"{activeLesson.targetSign}"</strong>, coordinate your wrist landmarks tightly. Flat index and middle finger vectors should ascend symmetrically.
                      </p>
                    </div>
                    <button
                      onClick={() => setLearningStep("exercise")}
                      className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 font-semibold text-xs text-white rounded-lg transition cursor-pointer"
                    >
                      Start Validation Test
                    </button>
                  </div>
                )}

                {learningStep === "exercise" && (
                  <div className="space-y-5 w-full max-w-xs">
                    <p className="text-xs text-slate-400 font-mono uppercase tracking-wider">SKELETAL PATTERN PUZZLE MATCH</p>
                    <p className="text-xs text-slate-300">
                      Spelling Challenge: Select the correct letter representable by this structural ASL shape node:
                    </p>
                    <div className="h-28 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center font-mono text-3xl text-cyan-400 font-bold tracking-widest relative overflow-hidden">
                      {/* Interactive puzzle selection */}
                      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:12px_12px] opacity-40" />
                      {"*" + activeLesson.targetSign + "*"}
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      {[activeLesson.targetSign, "X", "P", "F"].sort().map((ans) => (
                        <button
                          key={ans}
                          onClick={() => submitExercise(ans)}
                          className="py-2 bg-slate-900 hover:bg-purple-900/40 border border-slate-800 hover:border-purple-500 rounded text-xs font-mono font-bold text-slate-200 transition"
                        >
                          {ans}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {learningStep === "score" && (
                  <div className="space-y-5 w-full max-w-sm">
                    {scoreResult.passed ? (
                      <div className="relative inline-block ml-auto mr-auto">
                        <div className="absolute inset-0 bg-yellow-500/20 blur-xl rounded-full" />
                        <span className="text-4xl block relative animate-bounce">🏆</span>
                      </div>
                    ) : (
                      <span className="text-4xl block">⭐</span>
                    )}
                    
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-base text-white">
                        {scoreResult.passed ? "Two-Hand Coordination Complete!" : "Accuracy Threshold Missed"}
                      </h4>
                      <p className="text-2xl font-black font-mono text-emerald-400">{scoreResult.accuracy}% Overall Accuracy</p>
                    </div>

                    {/* Highly-detailed Coordination analytics */}
                    <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-3 text-left">
                      <p className="text-[10px] uppercase tracking-wider font-mono font-bold text-slate-400 border-b border-slate-800 pb-1.5 text-center">
                        Dual-Hand Synchronization Report
                      </p>
                      
                      <div className="space-y-3 text-xs">
                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5 font-mono">
                            <span className="text-slate-400">Left-Right Coordination:</span>
                            <span className="text-blue-400 font-bold">{scoreResult.passed ? "94.8%" : "51.4%"}</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-blue-500 h-full transition-all" style={{ width: scoreResult.passed ? "94.8%" : "51.4%" }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5 font-mono">
                            <span className="text-slate-400">Hand Sync Accuracy:</span>
                            <span className="text-emerald-400 font-bold">{scoreResult.passed ? "96.2%" : "48.9%"}</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full transition-all" style={{ width: scoreResult.passed ? "96.2%" : "48.9%" }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5 font-mono">
                            <span className="text-slate-400">Timing Accuracy:</span>
                            <span className="text-purple-400 font-bold">{scoreResult.passed ? "95.0%" : "62.1%"}</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-purple-500 h-full transition-all" style={{ width: scoreResult.passed ? "95%" : "62.1%" }} />
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-[11px] mb-0.5 font-mono">
                            <span className="text-slate-400">Inter-Hand Positioning:</span>
                            <span className="text-yellow-400 font-bold">{scoreResult.passed ? "93.4%" : "40.2%"}</span>
                          </div>
                          <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-yellow-500 h-full transition-all" style={{ width: scoreResult.passed ? "93.4%" : "40.2%" }} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-slate-900 px-3.5 py-2.5 rounded border border-slate-800 text-xs flex justify-between">
                      <span className="text-slate-400">XP REWARDED:</span>
                      <span className="text-emerald-400 font-mono font-bold">+{scoreResult.xpGained} XP</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => startLesson(activeLesson)}
                        className="flex-1 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300 transition"
                      >
                        Try Again
                      </button>
                      <button
                        onClick={() => setActiveLesson(null)}
                        className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-xs font-semibold transition"
                      >
                        Done Lesson
                      </button>
                    </div>
                  </div>
                )}

              </div>

              {/* Calibration help footer instructions */}
              <div className="bg-slate-950/50 p-3 rounded-lg border border-slate-850 flex items-start gap-2 text-[11px] text-slate-500">
                <Info className="w-4 h-4 text-purple-400/80 flex-shrink-0 mt-0.5" />
                <span>Perform direct keyboard spellers as part of active academy sessions to level up and qualify for higher ranked badges.</span>
              </div>

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
