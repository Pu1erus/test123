import { useState, useEffect, useCallback, useRef } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Settings,
  X,
  Coffee,
  Brain,
  Timer,
  Trophy,
  Flame,
  CheckCircle,
} from "lucide-react";

// Types
type Mode = "focus" | "shortBreak" | "longBreak";

interface Settings {
  focus: number;
  shortBreak: number;
  longBreak: number;
  longBreakInterval: number;
}

interface DayStats {
  date: string;
  completedSessions: number;
  totalFocusMinutes: number;
}

// Constants
const DEFAULT_SETTINGS: Settings = {
  focus: 25,
  shortBreak: 5,
  longBreak: 15,
  longBreakInterval: 4,
};

const MODE_CONFIG = {
  focus: {
    label: "专注",
    icon: Brain,
    color: "focus",
    bgGradient: "from-red-50 to-orange-50",
    ringColor: "#e74c3c",
    btnBg: "bg-red-500 hover:bg-red-600",
    tabActive: "bg-red-500 text-white",
    tabInactive: "text-red-700 hover:bg-red-100",
  },
  shortBreak: {
    label: "短休息",
    icon: Coffee,
    color: "short-break",
    bgGradient: "from-green-50 to-emerald-50",
    ringColor: "#27ae60",
    btnBg: "bg-green-500 hover:bg-green-600",
    tabActive: "bg-green-500 text-white",
    tabInactive: "text-green-700 hover:bg-green-100",
  },
  longBreak: {
    label: "长休息",
    icon: Coffee,
    color: "long-break",
    bgGradient: "from-blue-50 to-sky-50",
    ringColor: "#2980b9",
    btnBg: "bg-blue-500 hover:bg-blue-600",
    tabActive: "bg-blue-500 text-white",
    tabInactive: "text-blue-700 hover:bg-blue-100",
  },
};

// Utility functions
function getTodayKey(): string {
  return new Date().toISOString().split("T")[0];
}

function loadSettings(): Settings {
  try {
    const saved = localStorage.getItem("pomodoro-settings");
    if (saved) return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
  } catch {}
  return { ...DEFAULT_SETTINGS };
}

function saveSettings(settings: Settings) {
  localStorage.setItem("pomodoro-settings", JSON.stringify(settings));
}

function loadStats(): DayStats {
  try {
    const saved = localStorage.getItem("pomodoro-stats");
    if (saved) {
      const stats: DayStats = JSON.parse(saved);
      if (stats.date === getTodayKey()) return stats;
    }
  } catch {}
  return { date: getTodayKey(), completedSessions: 0, totalFocusMinutes: 0 };
}

function saveStats(stats: DayStats) {
  localStorage.setItem("pomodoro-stats", JSON.stringify(stats));
}

// Timer Circle Component
function TimerCircle({
  progress,
  timeLeft,
  mode,
  isRunning,
}: {
  progress: number;
  timeLeft: number;
  mode: Mode;
  isRunning: boolean;
}) {
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const config = MODE_CONFIG[mode];

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="280" height="280" className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="8"
        />
        {/* Progress circle */}
        <circle
          cx="140"
          cy="140"
          r={radius}
          fill="none"
          stroke={config.ringColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="timer-ring"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span
          className={`text-6xl font-bold tracking-tight text-gray-800 ${isRunning ? "" : "animate-pulse-soft"}`}
        >
          {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </span>
        <span className="text-sm text-gray-500 mt-2 font-medium">
          {config.label}
        </span>
      </div>
    </div>
  );
}

// Settings Modal
function SettingsModal({
  settings,
  onSave,
  onClose,
}: {
  settings: Settings;
  onSave: (s: Settings) => void;
  onClose: () => void;
}) {
  const [local, setLocal] = useState<Settings>({ ...settings });

  const handleSave = () => {
    onSave(local);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <Settings className="w-5 h-5" />
            设置
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              🍅 专注时长（分钟）
            </label>
            <input
              type="number"
              min={1}
              max={120}
              value={local.focus}
              onChange={(e) =>
                setLocal({ ...local, focus: Number(e.target.value) || 1 })
              }
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-red-300 focus:border-red-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              ☕ 短休息时长（分钟）
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={local.shortBreak}
              onChange={(e) =>
                setLocal({
                  ...local,
                  shortBreak: Number(e.target.value) || 1,
                })
              }
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-300 focus:border-green-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              🌴 长休息时长（分钟）
            </label>
            <input
              type="number"
              min={1}
              max={60}
              value={local.longBreak}
              onChange={(e) =>
                setLocal({
                  ...local,
                  longBreak: Number(e.target.value) || 1,
                })
              }
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-300 focus:border-blue-400 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-2">
              🔄 长休息间隔（轮次）
            </label>
            <input
              type="number"
              min={2}
              max={10}
              value={local.longBreakInterval}
              onChange={(e) =>
                setLocal({
                  ...local,
                  longBreakInterval: Number(e.target.value) || 2,
                })
              }
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-300 focus:border-purple-400 outline-none transition-all"
            />
          </div>
        </div>

        <div className="flex gap-3 mt-8">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors font-medium"
          >
            取消
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2.5 bg-gray-800 text-white rounded-xl hover:bg-gray-900 transition-colors font-medium"
          >
            保存
          </button>
        </div>
      </div>
    </div>
  );
}

// Stats Panel
function StatsPanel({ stats }: { stats: DayStats }) {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 shadow-sm border border-gray-100">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4 flex items-center gap-2">
        <Trophy className="w-4 h-4 text-amber-500" />
        今日统计
      </h3>
      <div className="grid grid-cols-3 gap-4">
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Flame className="w-5 h-5 text-orange-500" />
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {stats.completedSessions}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">完成番茄</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <Timer className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {stats.totalFocusMinutes}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">专注分钟</div>
        </div>
        <div className="text-center">
          <div className="flex items-center justify-center mb-1">
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-gray-800">
            {Math.round(stats.totalFocusMinutes / 25 * 10) / 10 || 0}
          </div>
          <div className="text-xs text-gray-500 mt-0.5">小时</div>
        </div>
      </div>
    </div>
  );
}

// Main App
export default function App() {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [stats, setStats] = useState<DayStats>(loadStats);
  const [mode, setMode] = useState<Mode>("focus");
  const [timeLeft, setTimeLeft] = useState(settings.focus * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [completedPomodoros, setCompletedPomodoros] = useState(0);
  const intervalRef = useRef<number | null>(null);
  const modeRef = useRef(mode);
  const settingsRef = useRef(settings);
  const statsRef = useRef(stats);
  const completedRef = useRef(completedPomodoros);

  // Keep refs in sync
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { statsRef.current = stats; }, [stats]);
  useEffect(() => { completedRef.current = completedPomodoros; }, [completedPomodoros]);

  const totalDuration = settings[mode] * 60;
  const progress = totalDuration > 0 ? (totalDuration - timeLeft) / totalDuration : 0;
  const config = MODE_CONFIG[mode];

  const switchMode = (newMode: Mode) => {
    setMode(newMode);
    setTimeLeft(settingsRef.current[newMode] * 60);
    setIsRunning(false);
  };

  const handleTimerComplete = useCallback(() => {
    setIsRunning(false);
    const currentMode = modeRef.current;
    const currentSettings = settingsRef.current;
    const currentStats = statsRef.current;
    const currentCompleted = completedRef.current;

    if (currentMode === "focus") {
      const newCompleted = currentCompleted + 1;
      setCompletedPomodoros(newCompleted);
      completedRef.current = newCompleted;

      // Update stats
      const newStats: DayStats = {
        date: getTodayKey(),
        completedSessions: currentStats.completedSessions + 1,
        totalFocusMinutes: currentStats.totalFocusMinutes + currentSettings.focus,
      };
      setStats(newStats);
      statsRef.current = newStats;
      saveStats(newStats);

      // Auto switch to break
      if (newCompleted % currentSettings.longBreakInterval === 0) {
        setMode("longBreak");
        setTimeLeft(currentSettings.longBreak * 60);
      } else {
        setMode("shortBreak");
        setTimeLeft(currentSettings.shortBreak * 60);
      }
    } else {
      // After break, switch back to focus
      setMode("focus");
      setTimeLeft(currentSettings.focus * 60);
    }

    // Play notification sound
    try {
      const audioCtx = new AudioContext();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      oscillator.frequency.value = 800;
      oscillator.type = "sine";
      gainNode.gain.value = 0.3;
      oscillator.start();
      setTimeout(() => {
        oscillator.stop();
        audioCtx.close();
      }, 300);
    } catch {}
  }, []);

  // Timer logic
  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = window.setInterval(() => {
        setTimeLeft((t) => t - 1);
      }, 1000);
    } else if (timeLeft === 0 && isRunning) {
      handleTimerComplete();
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, timeLeft, handleTimerComplete]);

  const handleStart = () => setIsRunning(true);
  const handlePause = () => setIsRunning(false);

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(settings[mode] * 60);
  };

  const handleSettingsSave = (newSettings: Settings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
    setTimeLeft(newSettings[mode] * 60);
    setIsRunning(false);
  };

  // Update document title
  useEffect(() => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    document.title = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")} - ${config.label} | 番茄专注`;
    return () => {
      document.title = "番茄专注";
    };
  }, [timeLeft, config.label]);

  return (
    <div
      className={`min-h-screen bg-gradient-to-br ${config.bgGradient} transition-all duration-700`}
    >
      <div className="max-w-md mx-auto px-4 py-8 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            🍅 番茄专注
          </h1>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2.5 bg-white/80 backdrop-blur-sm rounded-xl shadow-sm hover:shadow-md transition-all border border-gray-100"
          >
            <Settings className="w-5 h-5 text-gray-600" />
          </button>
        </header>

        {/* Mode Tabs */}
        <div className="flex gap-2 bg-white/60 backdrop-blur-sm rounded-2xl p-1.5 mb-8 shadow-sm border border-gray-100">
          {(Object.keys(MODE_CONFIG) as Mode[]).map((m) => {
            const mc = MODE_CONFIG[m];
            const Icon = mc.icon;
            return (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${
                  mode === m ? mc.tabActive + " shadow-sm" : mc.tabInactive
                }`}
              >
                <Icon className="w-4 h-4" />
                {mc.label}
              </button>
            );
          })}
        </div>

        {/* Timer */}
        <div className="flex-1 flex flex-col items-center justify-center -mt-4">
          <TimerCircle
            progress={progress}
            timeLeft={timeLeft}
            mode={mode}
            isRunning={isRunning}
          />

          {/* Controls */}
          <div className="flex items-center gap-4 mt-8">
            <button
              onClick={handleReset}
              className="p-3.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm hover:shadow-md transition-all border border-gray-100 group"
              title="重置"
            >
              <RotateCcw className="w-5 h-5 text-gray-500 group-hover:text-gray-700 transition-colors" />
            </button>

            <button
              onClick={isRunning ? handlePause : handleStart}
              className={`p-5 ${config.btnBg} text-white rounded-full shadow-lg hover:shadow-xl transition-all transform hover:scale-105 active:scale-95`}
              title={isRunning ? "暂停" : "开始"}
            >
              {isRunning ? (
                <Pause className="w-7 h-7" />
              ) : (
                <Play className="w-7 h-7 ml-0.5" />
              )}
            </button>

            <div className="p-3.5 bg-white/80 backdrop-blur-sm rounded-full shadow-sm border border-gray-100">
              <span className="text-sm font-medium text-gray-500">
                #{completedPomodoros + 1}
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8">
          <StatsPanel stats={stats} />
        </div>

        {/* Pomodoro indicators */}
        <div className="flex justify-center gap-2 mt-6 mb-4">
          {Array.from({ length: settings.longBreakInterval }).map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full transition-all ${
                i < completedPomodoros % settings.longBreakInterval
                  ? "bg-red-400 scale-110"
                  : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Settings Modal */}
      {showSettings && (
        <SettingsModal
          settings={settings}
          onSave={handleSettingsSave}
          onClose={() => setShowSettings(false)}
        />
      )}
    </div>
  );
}
