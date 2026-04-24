import { useEffect, useState, useRef } from "react";
import { Bug, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface BugT { id: number; x: number; y: number; }

export const BugHuntGame = () => {
  const [time, setTime] = useState(30);
  const [score, setScore] = useState(0);
  const [running, setRunning] = useState(false);
  const [bugs, setBugs] = useState<BugT[]>([]);
  const [best, setBest] = useState(() => Number(localStorage.getItem("bugHuntBest") || 0));
  const idRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    if (time <= 0) {
      setRunning(false);
      setBugs([]);
      if (score > best) {
        setBest(score);
        localStorage.setItem("bugHuntBest", String(score));
      }
      return;
    }
    const t = setTimeout(() => setTime((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [running, time, score, best]);

  useEffect(() => {
    if (!running) return;
    const spawn = setInterval(() => {
      setBugs((prev) => {
        if (prev.length >= 4) return prev;
        return [
          ...prev,
          { id: idRef.current++, x: Math.random() * 85 + 5, y: Math.random() * 75 + 10 },
        ];
      });
    }, 700);
    return () => clearInterval(spawn);
  }, [running]);

  const start = () => {
    setScore(0); setTime(30); setBugs([]); setRunning(true);
  };
  const squash = (id: number) => {
    setBugs((prev) => prev.filter((b) => b.id !== id));
    setScore((s) => s + 1);
  };

  return (
    <Card className="bg-card-gradient border-border overflow-hidden">
      <div className="p-6 flex items-center justify-between border-b border-border">
        <div>
          <h3 className="font-bold text-xl flex items-center gap-2"><Bug className="size-5 text-primary" /> Debug the Bug</h3>
          <p className="text-sm text-muted-foreground">Squash as many bugs as you can in 30 seconds.</p>
        </div>
        <div className="flex items-center gap-6 text-sm">
          <div><span className="text-muted-foreground">Time:</span> <span className="font-bold text-primary">{time}s</span></div>
          <div><span className="text-muted-foreground">Score:</span> <span className="font-bold">{score}</span></div>
          <div className="hidden sm:block"><Trophy className="inline size-4 text-accent mr-1" /> Best: <span className="font-bold">{best}</span></div>
        </div>
      </div>
      <div className="relative h-[340px] bg-background/50 overflow-hidden select-none">
        {!running && (
          <div className="absolute inset-0 grid place-items-center z-10 bg-background/70 backdrop-blur-sm">
            <div className="text-center">
              <p className="mb-4 text-muted-foreground">{score > 0 ? `You squashed ${score} bugs!` : "Ready, debugger?"}</p>
              <Button size="lg" onClick={start} className="bg-gradient-to-r from-primary to-primary-glow text-primary-foreground">
                {score > 0 ? "Play Again" : "Start Game"}
              </Button>
            </div>
          </div>
        )}
        {bugs.map((b) => (
          <button
            key={b.id}
            onClick={() => squash(b.id)}
            className="absolute size-12 grid place-items-center rounded-full bg-destructive/20 hover:bg-destructive/40 transition-all animate-pulse-glow hover:scale-110"
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            aria-label="Bug"
          >
            <Bug className="size-7 text-destructive" />
          </button>
        ))}
      </div>
    </Card>
  );
};
