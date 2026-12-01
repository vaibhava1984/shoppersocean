"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import EntertainmentHub from "@/components/EntertainmentHub";
import DigitalDiscoveryHub from "@/components/DigitalDiscoveryHub";
import MysteryQuiz from "@/components/MysteryQuiz";
import PuzzleUniverse from "@/components/PuzzleUniverse";
import WorldExplorer from "@/components/WorldExplorer";
import WorldRecordsArena from "@/components/WorldRecordsArena";
import NativeTriviaQuiz from "@/components/NativeTriviaQuiz";
import RiddleCornerQuiz from "@/components/RiddleCornerQuiz";
import GameQuotaPopup from "@/components/GameQuotaPopup";
import GameQuotaNotice from "@/components/GameQuotaNotice";
import { formatFreeQuotaLabel } from "@/lib/game-quota-label";
import ConfusingWords from "@/components/ConfusingWords";
import OneWordSubstitute from "@/components/OneWordSubstitute";
import CorrectMyLanguage from "@/components/CorrectMyLanguage";

const zones = [
  { icon: "🎮", name: "Quiz World", tone: "from-violet-500 via-purple-600 to-indigo-800", note: "General Knowledge Quiz, Riddle Corner and Mystery Quiz", action: "games" },
  { icon: "🎓", name: "Learning Academy", tone: "from-emerald-500 via-teal-600 to-cyan-800", note: "Explore four learning sections", action: "learning" },
  { icon: "🎲", name: "Classic Games", tone: "from-orange-500 via-rose-600 to-pink-700", action: "classic-games" },
];

const entertainmentGroups = [
  "word-playground",
  "brain-logic",
  "riddle-corner",
];


type TicMark = "X" | "O" | null;
type TicMode = "computer" | "local";
type TicDifficulty = "easy" | "medium" | "hard";

function ticWinner(board: TicMark[]): TicMark {
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  for (const [a,b,c] of lines) if (board[a] && board[a] === board[b] && board[a] === board[c]) return board[a];
  return null;
}

function ticBestMove(board: TicMark[], difficulty: TicDifficulty): number {
  const empty = board.map((v,i) => v === null ? i : -1).filter(i => i >= 0);
  if (!empty.length) return -1;
  const winAt = (cells: TicMark[], mark: TicMark) => empty.find(i => { const next=[...cells]; next[i]=mark; return ticWinner(next) === mark; });
  if (difficulty === "easy") return empty[Math.floor(Math.random()*empty.length)];
  const winning = winAt(board, "O");
  if (winning !== undefined) return winning;
  const blocking = winAt(board, "X");
  if (blocking !== undefined) return blocking;
  if (difficulty === "medium") {
    if (board[4] === null) return 4;
    const corners = [0,2,6,8].filter(i => board[i] === null);
    if (corners.length) return corners[Math.floor(Math.random()*corners.length)];
    return empty[Math.floor(Math.random()*empty.length)];
  }
  const minimax = (cells: TicMark[], isMax: boolean, depth: number): number => {
    const winner = ticWinner(cells);
    if (winner === "O") return 10-depth;
    if (winner === "X") return depth-10;
    const slots = cells.map((v,i)=>v===null?i:-1).filter(i=>i>=0);
    if (!slots.length) return 0;
    let best = isMax ? -Infinity : Infinity;
    for (const i of slots) {
      const next=[...cells]; next[i]=isMax?"O":"X";
      const value=minimax(next,!isMax,depth+1);
      best=isMax?Math.max(best,value):Math.min(best,value);
    }
    return best;
  };
  let bestScore=-Infinity, best=empty[0];
  for (const i of empty) {
    const next=[...board]; next[i]="O";
    const score=minimax(next,false,0);
    if (score>bestScore) { bestScore=score; best=i; }
  }
  return best;
}

function ColourfulTicTacToe({ quotaText, onPlayed, onNewGame }: { quotaText: string; onPlayed: () => void; onNewGame: (finished: boolean) => Promise<boolean> }) {
  const [mode,setMode]=useState<TicMode>("computer");
  const [difficulty,setDifficulty]=useState<TicDifficulty>("medium");
  const [board,setBoard]=useState<TicMark[]>(Array(9).fill(null));
  const [turn,setTurn]=useState<TicMark>("X");
  const [scores,setScores]=useState({ player:0, opponent:0, draws:0 });
  const [thinking,setThinking]=useState(false);
  const audioContextRef=useRef<AudioContext|null>(null);
  const winner=ticWinner(board);
  const draw=!winner && board.every(Boolean);
  const finished=Boolean(winner || draw);
  const playMoveTone=()=>{
    try {
      const AudioContextClass=window.AudioContext||(window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
      if(!AudioContextClass)return;
      const context=audioContextRef.current??new AudioContextClass();
      audioContextRef.current=context;
      if(context.state==="suspended")void context.resume();
      const now=context.currentTime;
      const oscillator=context.createOscillator();
      const overtone=context.createOscillator();
      const gain=context.createGain();
      oscillator.type="sine"; overtone.type="triangle";
      oscillator.frequency.setValueAtTime(690,now);
      oscillator.frequency.exponentialRampToValueAtTime(930,now+0.075);
      overtone.frequency.setValueAtTime(1380,now);
      gain.gain.setValueAtTime(0.0001,now);
      gain.gain.exponentialRampToValueAtTime(0.13,now+0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001,now+0.18);
      oscillator.connect(gain); overtone.connect(gain); gain.connect(context.destination);
      oscillator.start(now); overtone.start(now);
      oscillator.stop(now+0.19); overtone.stop(now+0.19);
    } catch(error) { console.error("Tic Tac Toe touch sound unavailable:",error); }
  };
  const playResultTone=(kind:"win"|"lose")=>{
    try { const audio=new Audio(kind==="win"?"/correct.mp3":"/Lose.mp3"); audio.volume=0.85; void audio.play().catch(error=>console.error("Tic Tac Toe result tone unavailable:",error)); }
    catch(error) { console.error("Tic Tac Toe result tone unavailable:",error); }
  };
  const resetBoard=()=>{ setBoard(Array(9).fill(null)); setTurn("X"); setThinking(false); };

  useEffect(()=>{
    if (mode!=="computer" || turn!=="O" || finished) return;
    setThinking(true);
    const timer=window.setTimeout(()=>{
      if (ticWinner(board) || board.every(Boolean)) { setThinking(false); return; }
      const move=ticBestMove(board,difficulty);
      if (move<0) { setThinking(false); return; }
      const next=[...board]; next[move]="O";
      const result=ticWinner(next);
      if (result==="O") { setScores(score=>({...score,opponent:score.opponent+1})); playResultTone("lose"); }
      else if (!result && next.every(Boolean)) setScores(score=>({...score,draws:score.draws+1}));
      setBoard(next);
      setTurn("X"); setThinking(false);
    },850+Math.floor(Math.random()*551));
    return ()=>window.clearTimeout(timer);
  },[mode,turn,finished,difficulty,board]);

  const playCell=(index:number)=>{
    if (board[index] || finished || thinking || (mode==="computer" && turn!=="X")) return;
    onPlayed();
    playMoveTone();
    const next=[...board]; next[index]=turn;
    const result=ticWinner(next);
    if (result==="X") { setScores(score=>({...score,player:score.player+1})); playResultTone("win"); }
    else if (!result && next.every(Boolean)) setScores(score=>({...score,draws:score.draws+1}));
    setBoard(next);
    setTurn(turn==="X"?"O":"X");
  };
  const chooseMode=(next:TicMode)=>{setMode(next);resetBoard();};
  const status=winner ? (winner==="X"?"❌ X wins!":"⭕ O wins!") : draw ? "It's a draw!" : thinking ? "Computer is thinking…" : mode==="computer" ? (turn==="X"?"Your turn — play X":"Computer's turn — O") : (turn==="X"?"Player X's turn":"Player O's turn");

  return (
    <div className="mx-auto w-full max-w-[560px] overflow-hidden rounded-[28px] border-[5px] border-white bg-gradient-to-br from-[#fff9e8] via-[#fffdf6] to-[#ffedb8] p-3 shadow-[0_14px_40px_rgba(30,64,175,.24)] sm:p-5">
      <div className="text-center">
        <h2 className="text-[clamp(2rem,9vw,3.5rem)] font-black leading-none tracking-tight text-transparent" style={{backgroundImage:"linear-gradient(180deg,#ffdf36 5%,#ff8b00 48%,#f04428 100%)",WebkitBackgroundClip:"text",filter:"drop-shadow(0 3px 0 #1454bb)"}}>
          Tic Tac Toe
        </h2>
        <p className="mt-2 text-xs font-extrabold uppercase tracking-[.18em] text-blue-800">Play • Think • Win</p>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={()=>chooseMode("computer")} aria-pressed={mode==="computer"} className={`min-h-12 rounded-2xl border-2 px-2 py-3 text-sm font-black transition active:scale-[.98] ${mode==="computer"?"border-blue-500 bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-lg":"border-slate-200 bg-white text-slate-600"}`}>🤖 Vs Computer</button>
        <button type="button" onClick={()=>chooseMode("local")} aria-pressed={mode==="local"} className={`min-h-12 rounded-2xl border-2 px-2 py-3 text-sm font-black transition active:scale-[.98] ${mode==="local"?"border-blue-500 bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-lg":"border-slate-200 bg-white text-slate-600"}`}>👥 Local 2 Player</button>
      </div>
      {mode==="computer" && <div className="mt-3 grid grid-cols-3 rounded-full border-2 border-white bg-blue-50 p-1">
        {(["easy","medium","hard"] as TicDifficulty[]).map(level=><button key={level} type="button" onClick={()=>{setDifficulty(level);resetBoard();}} aria-pressed={difficulty===level} className={`min-h-10 rounded-full px-1 text-xs font-black capitalize transition ${difficulty===level?"bg-gradient-to-b from-sky-400 to-blue-600 text-white shadow-md":"text-slate-500"}`}>{level}</button>)}
      </div>}
      <div className="mt-3 grid grid-cols-2 gap-2 rounded-2xl border-2 border-amber-200 bg-gradient-to-r from-blue-50 to-orange-50 p-3">
        <div className="text-center"><div className="text-2xl font-black text-blue-600">✕ <span className="text-base text-slate-700"> {mode==="computer"?"You":"Player X"}</span></div><div className="text-2xl font-black text-blue-800">{scores.player}</div></div>
        <div className="border-l-2 border-amber-300 text-center"><div className="text-2xl font-black text-red-500">◯ <span className="text-base text-slate-700">{mode==="computer"?"Computer":"Player O"}</span></div><div className="text-2xl font-black text-red-700">{scores.opponent}</div></div>
      </div>
      <div role="status" aria-live="polite" className={`my-3 min-h-10 rounded-xl px-2 py-2 text-center text-sm font-black ${finished?"bg-amber-100 text-amber-800":"bg-blue-50 text-blue-800"}`}>{status}</div>
      <div className="mx-auto grid aspect-square w-full max-w-[430px] grid-cols-3 gap-[5px] rounded-[22px] bg-blue-700 p-[5px] shadow-[0_8px_0_#1749a4,0_14px_22px_rgba(30,64,175,.22)]">
        {board.map((mark,index)=><button data-tic-cell key={index} type="button" onClick={()=>playCell(index)} disabled={Boolean(mark)||finished||thinking||(mode==="computer"&&turn!=="X")} aria-label={`Cell ${index+1}${mark?", "+mark:" empty"}`} className="flex min-h-0 min-w-0 items-center justify-center rounded-[15px] bg-gradient-to-br from-white to-slate-100 text-[clamp(3rem,17vw,6rem)] font-black leading-none shadow-inner transition enabled:active:scale-95 enabled:hover:bg-white disabled:cursor-default">
          {mark==="X" ? <span className="tic-mark-x text-blue-600 drop-shadow-[0_3px_0_#9ccfff]">×</span> : mark==="O" ? <span className="tic-mark-o text-red-500 drop-shadow-[0_3px_0_#ffc1b7]">○</span> : <span className="opacity-0">·</span>}
        </button>)}
      </div>
      <div className="mt-4 flex items-center justify-center gap-3">
        <button type="button" onClick={async()=>{if (!(await onNewGame(finished))) return; resetBoard();}} className="min-h-14 w-full max-w-[300px] rounded-full border-4 border-green-300 bg-gradient-to-b from-lime-400 to-green-600 px-5 py-3 text-lg font-black text-white shadow-[0_5px_0_#16803a] transition hover:brightness-105 active:translate-y-1 active:shadow-none">↻ New Game</button>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600"><span>Draws: {scores.draws}</span><span className="rounded-full bg-white/80 px-3 py-1 text-center text-blue-800">{quotaText}</span></div>
    </div>
  );
}

function ShareActionButton({ url, title, message, label, compact = false, imageUrl }: { url: string; title: string; message: string; label: string; compact?: boolean; imageUrl?: string }) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const field = document.createElement("textarea");
      field.value = url;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const share = async () => {
    const shareText = `${message}\n${url}`;
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      if (imageUrl) {
        try {
          const response = await fetch(imageUrl);
          if (!response.ok) throw new Error("Share artwork unavailable");
          const blob = await response.blob();
          let imageBlob = blob;

          if (blob.type === "image/svg+xml" || imageUrl.toLowerCase().endsWith(".svg")) {
            const objectUrl = URL.createObjectURL(blob);
            try {
              const image = new Image();
              image.src = objectUrl;
              await new Promise<void>((resolve, reject) => {
                image.onload = () => resolve();
                image.onerror = () => reject(new Error("Share artwork could not be prepared"));
              });
              const canvas = document.createElement("canvas");
              canvas.width = 1200;
              canvas.height = 630;
              const context = canvas.getContext("2d");
              if (!context) throw new Error("Share artwork could not be prepared");
              context.drawImage(image, 0, 0, canvas.width, canvas.height);
              imageBlob = await new Promise<Blob>((resolve, reject) =>
                canvas.toBlob(file => file ? resolve(file) : reject(new Error("Share artwork export failed")), "image/png")
              );
            } finally {
              URL.revokeObjectURL(objectUrl);
            }
          }

          const file = new File([imageBlob], "shoppers-ocean-share.png", { type: "image/png" });
          if (navigator.canShare?.({ files: [file] })) {
            await navigator.share({ title, text: shareText, files: [file] });
            return;
          }
        } catch (error) {
          if (error instanceof Error && error.name === "AbortError") return;
          // If artwork cannot be shared by this browser, share the clickable link instead.
        }
      }

      await navigator.share({ title, text: message, url });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      await copyLink();
    }
  };

  return (
    <button
      type="button"
      onClick={(event) => { event.stopPropagation(); void share(); }}
      aria-label={`Share ${title}`}
      className={compact
        ? "inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm backdrop-blur transition hover:bg-white/25"
        : "inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-blue-700 bg-blue-600 px-5 py-2 text-sm font-black !text-white shadow-lg transition hover:bg-blue-700"}
      style={!compact ? { color: "#ffffff" } : undefined}
    >
      <span aria-hidden="true">↗</span><span>{copied ? "Link copied!" : label}</span>
    </button>
  );
}
function ShareGameButton({ gameId, gameTitle, compact = false }: { gameId: string; gameTitle: string; compact?: boolean }) {
  const url = `https://shoppersocean.com/games/${encodeURIComponent(gameId)}`;
  return <ShareActionButton url={url} title={gameTitle} message={`Play ${gameTitle} on Shoppers Ocean!`} label="Share game" compact={compact} />;
}
export default function HomeActivityZones({ userId, initialSection, standalone = false }: { userId: string | null; initialSection?: "games" | "learning" | "classic-games"; standalone?: boolean }) {
  const initialZoneIndex = initialSection ? zones.findIndex(zone => zone.action === initialSection) : null;
  const activeGameStorageKey = `shoppers-ocean-active-game:${initialSection ?? "home"}`;
  const [activeZone, setActiveZone] = useState<number | null>(initialZoneIndex !== null && initialZoneIndex >= 0 ? initialZoneIndex : null);
  const [musicPianoStarted, setMusicPianoStarted] = useState(false);
  const musicPianoStartedRef = useRef(false);
  const [musicQuota, setMusicQuota] = useState<{ remainingByType: Record<string, number>; isAdmin: boolean; isSubscribed: boolean; loading: boolean }>({ remainingByType: {}, isAdmin: false, isSubscribed: false, loading: true });
  const [musicQuotaPopup, setMusicQuotaPopup] = useState(false);
  const [englishTopicOpen, setEnglishTopicOpen] = useState(false);
  const [englishAcademyEntered, setEnglishAcademyEntered] = useState(false);
  const [confusingWordsOpen, setConfusingWordsOpen] = useState(false);
  const [oneWordSubstituteOpen, setOneWordSubstituteOpen] = useState(false);
  const [correctMyLanguageOpen, setCorrectMyLanguageOpen] = useState(false);
  const correctMyLanguageOpenRef = useRef(false);
  const oneWordSubstituteOpenRef = useRef(false);
  const confusingWordsOpenRef = useRef(false);
  const englishAcademyEnteredRef = useRef(false);
  const englishTopicOpenRef = useRef(false);
  const [classicGameStarted, setClassicGameStarted] = useState<"tic-tac-toe" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final" | null | false>(false);
  const classicGameStartedRef = useRef<"tic-tac-toe" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final" | null | false>(false);
  const classicGameInteractedRef = useRef(false);
  const classicGameSessionRef = useRef<{ gameType: "tic" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final"; sessionId: string; consumed: boolean } | null>(null);  const [classicQuota, setClassicQuota] = useState<{ remainingByType: Record<string, number>; isAdmin: boolean; isSubscribed: boolean; loading: boolean }>({ remainingByType: {}, isAdmin: false, isSubscribed: false, loading: true });
  const pendingClassicQuotaRef = useRef<Record<string, number>>({});
  const [classicQuotaPopup, setClassicQuotaPopup] = useState(false);
  const [classicQuotaNoticeFor, setClassicQuotaNoticeFor] = useState<"tic" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final" | null>(null);
  const [signInPopup, setSignInPopup] = useState(false);
  useEffect(() => {
    if (!signInPopup) return;
    const timer = window.setTimeout(() => setSignInPopup(false), 5000);
    return () => window.clearTimeout(timer);
  }, [signInPopup]);
  const [classicGameOpening, setClassicGameOpening] = useState(false);
  const chessFrameRef = useRef<HTMLIFrameElement | null>(null);
  const snakesFrameRef = useRef<HTMLIFrameElement | null>(null);
  const solitaireFrameRef = useRef<HTMLIFrameElement | null>(null);
  const archeryFrameRef = useRef<HTMLIFrameElement | null>(null);
  const carromFrameRef = useRef<HTMLIFrameElement | null>(null);
  const urbanRiderFrameRef = useRef<HTMLIFrameElement | null>(null);
  const [trivioRemaining, setTrivioRemaining] = useState(0);
  const [riddleRemaining, setRiddleRemaining] = useState(0);
  const [trivioQuotaLoading, setTrivioQuotaLoading] = useState(true);
  const activeZoneRef = useRef<number | null>(initialZoneIndex !== null && initialZoneIndex >= 0 ? initialZoneIndex : null);
  const activeQuizGameRef = useRef<string | null>(null);
  const activityTargetRef = useRef<HTMLDivElement | null>(null);
  const gameTargetRef = useRef<HTMLDivElement | null>(null);
  const consumeClassicAttempt = async (session: { gameType: "tic" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final"; sessionId: string; consumed: boolean }) => {
    if (session.consumed) return true;
    try {
      const response = await fetch("/api/game-access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sectionId: "classic-games", gameTypeId: session.gameType, challengeId: session.sessionId }) });
      const data = await response.json();
      if (!response.ok) {
        setClassicQuotaPopup(true);
        return false;
      }
      session.consumed = true;
      try { window.sessionStorage.setItem(activeGameStorageKey, JSON.stringify({ type: "classic", game: classicGameStartedRef.current, session, interacted: classicGameInteractedRef.current })); } catch {}
      const remaining = Number(data.remaining ?? 0);
      if (session.gameType === "chess") {
        // Keep the visible Chess meter unchanged until New Game or zone re-entry.
        pendingClassicQuotaRef.current.chess = remaining;
      } else {
        setClassicQuota(current => ({ ...current, remainingByType: { ...current.remainingByType, [session.gameType]: remaining } }));
      }
      // The final permitted attempt remains playable; the next attempt request opens the quota popup.
      // A successful POST has already consumed the attempt. Allow that final
      // permitted attempt to start even when the returned balance is now zero.
      // The next attempt request will be rejected by the API and show the popup.
      return true;
    } catch (error) { console.error("Classic game quota recording failed:", error); session.consumed = false; return false; }
  };
  const startNextClassicAttempt = (gameType: "tic" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final") => {
    classicGameSessionRef.current = { gameType, sessionId: "classic-game:" + gameType + ":" + Date.now() + ":" + Math.random().toString(36).slice(2), consumed: false };
    classicGameInteractedRef.current = false;
    const currentGame = classicGameStartedRef.current || (gameType === "tic" ? "tic-tac-toe" : gameType);
    try { window.sessionStorage.setItem(activeGameStorageKey, JSON.stringify({ type: "classic", game: currentGame, session: classicGameSessionRef.current, interacted: false })); } catch {}
  };
  const registerClassicInteraction = async () => {
    const session = classicGameSessionRef.current;
    if (!session) return false;
    if (session.consumed || classicGameInteractedRef.current) return true;
    classicGameInteractedRef.current = true;
    try { window.sessionStorage.setItem(activeGameStorageKey, JSON.stringify({ type: "classic", game: classicGameStartedRef.current, session, interacted: true })); } catch {}
    const allowed = await consumeClassicAttempt(session);
    if (!allowed && classicGameSessionRef.current === session) {
      classicGameInteractedRef.current = false;
      try { window.sessionStorage.setItem(activeGameStorageKey, JSON.stringify({ type: "classic", game: classicGameStartedRef.current, session, interacted: false })); } catch {}
    }
    return allowed;
  };
  useEffect(() => {
    const handleMobileBack = async () => {
      if (musicPianoStartedRef.current) {
        musicPianoStartedRef.current = false;
        setMusicPianoStarted(false);
        return;
      }
      if (classicGameStartedRef.current) {
        try { window.sessionStorage.removeItem(activeGameStorageKey); } catch {}
        const session = classicGameSessionRef.current;
        // The current game attempt was charged when the game was opened or restarted.
        classicGameStartedRef.current = false;
        classicGameSessionRef.current = null;
        classicGameInteractedRef.current = false;
        setClassicGameStarted(false);
        return;
      }
      if (activeQuizGameRef.current !== null) {
        try { window.sessionStorage.removeItem(activeGameStorageKey); } catch {}
        activeQuizGameRef.current = null;
        setActiveQuizGame(null);
        return;
      }
      if (correctMyLanguageOpenRef.current) {
        correctMyLanguageOpenRef.current = false;
        setCorrectMyLanguageOpen(false);
        return;
      }
      if (oneWordSubstituteOpenRef.current) {
        oneWordSubstituteOpenRef.current = false;
        setOneWordSubstituteOpen(false);
        return;
      }
      if (confusingWordsOpenRef.current) {
        confusingWordsOpenRef.current = false;
        setConfusingWordsOpen(false);
        return;
      }
      if (englishAcademyEnteredRef.current && englishTopicOpenRef.current) {
        // Let EnglishExpert handle question-page Back; otherwise return from the definition to the topic list.
        if (document.querySelector('[data-entertainment-hub] h4[style*="scroll-margin-top"]')) return;
        englishTopicOpenRef.current = false;
        setEnglishTopicOpen(false);
        return;
      }
      if (englishAcademyEnteredRef.current && !englishTopicOpenRef.current) {
        englishAcademyEnteredRef.current = false;
        setEnglishAcademyEntered(false);
        return;
      }
      if (activeZoneRef.current !== null) {
        activeZoneRef.current = null;
        setActiveZone(null);
        setEnglishTopicOpen(false);
        englishTopicOpenRef.current = false;
        setEnglishAcademyEntered(false);
        englishAcademyEnteredRef.current = false;
      }
    };
    window.addEventListener("popstate", handleMobileBack);
    return () => window.removeEventListener("popstate", handleMobileBack);
  }, []);
  const openZone = (index: number) => {
    if (activeZoneRef.current === null) window.history.pushState({ shoppersOceanZone: true }, "", window.location.href);
    setClassicQuotaNoticeFor(null);
    activeZoneRef.current = index;
    setActiveZone(index);
    setEnglishTopicOpen(false);
    englishTopicOpenRef.current = false;
    setEnglishAcademyEntered(false);
    englishAcademyEnteredRef.current = false;
    setConfusingWordsOpen(false);
    confusingWordsOpenRef.current = false;
    setOneWordSubstituteOpen(false);
    oneWordSubstituteOpenRef.current = false;
    setCorrectMyLanguageOpen(false);
    correctMyLanguageOpenRef.current = false;
    classicGameStartedRef.current = false;
    setClassicGameStarted(false);
    musicPianoStartedRef.current = false;
    setMusicPianoStarted(false);
    activeQuizGameRef.current = null;
    setActiveQuizGame(null);
  };
  const [activeQuizGame, setActiveQuizGame] = useState<string | null>(null);
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem(activeGameStorageKey);
      if (!raw) return;
      const saved = JSON.parse(raw) as {
        type?: string;
        game?: string;
        session?: { gameType: "tic" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final"; sessionId: string; consumed: boolean } | null;
        interacted?: boolean;
      };
      if (saved.type === "quiz" && ["word", "riddle", "mystery"].includes(saved.game ?? "") && (initialZoneIndex === 0 || initialZoneIndex === null)) {
        activeZoneRef.current = 0;
        activeQuizGameRef.current = saved.game!;
        setActiveZone(0);
        setActiveQuizGame(saved.game!);
      } else if (saved.type === "classic" && ["tic-tac-toe", "chess", "snakes-ladders", "ocean-solitaire", "archery3d", "ocean-carrom", "urban-rider-final"].includes(saved.game ?? "") && (initialZoneIndex === 2 || initialZoneIndex === null)) {
        const game = saved.game as "tic-tac-toe" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final";
        activeZoneRef.current = 2;
        setActiveZone(2);
        classicGameStartedRef.current = game;
        setClassicGameStarted(game);
        classicGameSessionRef.current = saved.session ?? null;
        classicGameInteractedRef.current = Boolean(saved.interacted);
      }
    } catch (error) {
      console.error("Could not restore the open game:", error);
    }
  }, []);
  useEffect(() => {
    if (activeZone !== 4 || musicPianoStarted) return;
    if (!userId) { setMusicQuota(current => ({ ...current, loading: false })); return; }
    let live = true;
    setMusicQuota(current => ({ ...current, loading: true }));
    fetch("/api/game-access", { cache: "no-store" })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Quota could not be verified."); return data; })
      .then(data => { if (live) setMusicQuota({ remainingByType: data.remainingByType ?? {}, isAdmin: Boolean(data.isAdmin), isSubscribed: Boolean(data.isSubscribed), loading: false }); })
      .catch(error => { console.error("Music Zone quota check failed:", error); if (live) setMusicQuota(current => ({ ...current, loading: false })); });
    return () => { live = false; };
  }, [activeZone, musicPianoStarted, userId]);
  useEffect(() => { if (!musicQuotaPopup) return; const timer = window.setTimeout(() => setMusicQuotaPopup(false), 5200); return () => window.clearTimeout(timer); }, [musicQuotaPopup]);

  const openMusicPiano = async () => {
    if (!userId) { setSignInPopup(true); return; }
    try {
      const quotaResponse = await fetch("/api/game-access", { cache: "no-store" });
      const quotaData = await quotaResponse.json();
      if (!quotaResponse.ok) throw new Error(quotaData.error || "Quota could not be verified.");
      setMusicQuota({ remainingByType: quotaData.remainingByType ?? {}, isAdmin: Boolean(quotaData.isAdmin), isSubscribed: Boolean(quotaData.isSubscribed), loading: false });
      if (Number(quotaData.remainingByType?.["virtual-piano"] ?? 0) <= 0) { setMusicQuotaPopup(true); return; }
      const response = await fetch("/api/game-access", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sectionId: "music-zone", gameTypeId: "virtual-piano", challengeId: "virtual-piano:" + Date.now() + ":" + Math.random().toString(36).slice(2) }) });
      const data = await response.json();
      if (!response.ok) { setMusicQuotaPopup(true); return; }
      setMusicQuota(current => ({ ...current, remainingByType: { ...current.remainingByType, "virtual-piano": Number(data.remaining ?? 0) } }));
      window.history.pushState({ shoppersOceanZone: true, shoppersOceanMusicPiano: true }, "", window.location.href);
      musicPianoStartedRef.current = true;
      setMusicPianoStarted(true);
    } catch (error) { console.error("Virtual Piano could not be opened:", error); }
  };
  const handledPianoShareLinkRef = useRef(false);
  useEffect(() => {
    if (handledPianoShareLinkRef.current || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("openMusicPiano") !== "1") return;
    handledPianoShareLinkRef.current = true;
    params.delete("openMusicPiano");
    const cleanUrl = window.location.pathname + (params.toString() ? "?" + params.toString() : "") + window.location.hash;
    // Create an in-app history entry so the zone's Back button returns to all zones
    // instead of leaving the site when this shared link is opened directly.
    window.history.pushState({ shoppersOceanZone: true, shoppersOceanSharedPiano: true }, "", cleanUrl);
    const musicZoneIndex = zones.findIndex(zone => zone.action === "music-zone");
    if (musicZoneIndex >= 0) {
      activeZoneRef.current = musicZoneIndex;
      setActiveZone(musicZoneIndex);
    }
    // A shared link opens the Music Zone landing page only. The user must
    // explicitly press the piano's Open button to start the instrument.
    if (!userId) setSignInPopup(true);
  }, [userId]);

  useEffect(() => {
    const open = Boolean(classicGameStarted || activeQuizGame);
    window.dispatchEvent(new CustomEvent("shoppers-ocean:game-visibility", { detail: { open } }));
    return () => { window.dispatchEvent(new CustomEvent("shoppers-ocean:game-visibility", { detail: { open: false } })); };
  }, [classicGameStarted, activeQuizGame]);
  const openGame = (gameId: string) => {
    if (!userId) { setSignInPopup(true); return; }
    window.history.pushState({ shoppersOceanZone: true, shoppersOceanGame: gameId }, "", window.location.href);
    try { window.sessionStorage.setItem(activeGameStorageKey, JSON.stringify({ type: "quiz", game: gameId })); } catch {}
    activeQuizGameRef.current = gameId;
    setActiveQuizGame(gameId);
  };
  const exitGame = () => { if (activeQuizGameRef.current !== null) window.history.back(); };
  const openClassicGame = async (game: "tic-tac-toe" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final") => {
    setClassicQuotaNoticeFor(null);
    if (!userId) { setSignInPopup(true); return; }
    const gameType: "tic" | "chess" | "snakes-ladders" | "ocean-solitaire" | "archery3d" | "ocean-carrom" | "urban-rider-final" = game === "chess" ? "chess" : game === "snakes-ladders" ? "snakes-ladders" : game === "ocean-solitaire" ? "ocean-solitaire" : game === "archery3d" ? "archery3d" : game === "ocean-carrom" ? "ocean-carrom" : game === "urban-rider-final" ? "urban-rider-final" : "tic";
    setClassicGameOpening(true);
    try {
      // Check the current balance before showing the game, but charge only when
      // the player actually interacts with the game (or starts a new deal/restart).
      const quotaResponse = await fetch("/api/game-access", { cache: "no-store" });
      const quotaData = await quotaResponse.json();
      if (!quotaResponse.ok) throw new Error(quotaData.error || "Quota could not be verified.");
      const remaining = Number(quotaData.remainingByType?.[gameType] ?? 0);
      setClassicQuota({ remainingByType: quotaData.remainingByType ?? {}, isAdmin: Boolean(quotaData.isAdmin), isSubscribed: Boolean(quotaData.isSubscribed), loading: false });
      if (remaining <= 0) {
        setClassicGameOpening(false);
        setClassicQuotaNoticeFor(gameType);
        return;
      }
      startNextClassicAttempt(gameType);
      window.history.pushState({ shoppersOceanZone: true, shoppersOceanClassicGame: game }, "", window.location.href);
      classicGameStartedRef.current = game;
      setClassicGameStarted(game);
      try { window.sessionStorage.setItem(activeGameStorageKey, JSON.stringify({ type: "classic", game, session: classicGameSessionRef.current, interacted: false })); } catch {}
      setClassicGameOpening(false);
    } catch (error) {
      setClassicGameOpening(false);
      console.error("Classic game quota check failed:", error);
      setClassicQuota(current => ({ ...current, loading: false }));
    }
  };
  const sharedGameHandledRef = useRef(false);
  useEffect(() => {
    const requestedGame = new URLSearchParams(window.location.search).get("game");
    const allowedGames = ["chess", "snakes-ladders", "ocean-solitaire", "tic-tac-toe", "archery3d", "ocean-carrom", "urban-rider-final"] as const;
    if (!requestedGame || !allowedGames.includes(requestedGame as typeof allowedGames[number])) return;
    activeZoneRef.current = 2;
    setActiveZone(2);
    if (!userId || sharedGameHandledRef.current) { if (!userId) setSignInPopup(true); return; }
    sharedGameHandledRef.current = true;
    void (async () => {
      await openClassicGame(requestedGame as typeof allowedGames[number]);
      const url = new URL(window.location.href); url.searchParams.delete("game");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    })();
  }, [userId]);
  useEffect(() => {
    if (classicGameStarted !== "urban-rider-final") return;
    const handleUrbanRiderMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== urbanRiderFrameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; requestId?: string };
      if (data?.type === "shoppers-ocean-urban-rider-exit") {
        try { window.sessionStorage.removeItem(activeGameStorageKey); } catch {}
        classicGameStartedRef.current = false;
        classicGameSessionRef.current = null;
        classicGameInteractedRef.current = false;
        setClassicGameStarted(false);
        return;
      }
      if (data?.type !== "shoppers-ocean-urban-rider-attempt" || typeof data.requestId !== "string") return;
      startNextClassicAttempt("urban-rider-final");
      const allowed = await registerClassicInteraction();
      urbanRiderFrameRef.current?.contentWindow?.postMessage(
        { type: "shoppers-ocean-urban-rider-attempt-result", requestId: data.requestId, allowed },
        window.location.origin
      );
    };
    window.addEventListener("message", handleUrbanRiderMessage);
    return () => window.removeEventListener("message", handleUrbanRiderMessage);
  }, [classicGameStarted]);
  useEffect(() => {
    if (classicGameStarted !== "ocean-carrom") return;
    const handleCarromMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== carromFrameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; requestId?: string; newGame?: boolean };
      if (data?.type !== "shoppers-ocean-carrom-attempt" || typeof data.requestId !== "string") return;
      if (data.newGame) startNextClassicAttempt("ocean-carrom");
      const allowed = await registerClassicInteraction();
      carromFrameRef.current?.contentWindow?.postMessage({ type: "shoppers-ocean-carrom-attempt-result", requestId: data.requestId, allowed }, window.location.origin);
    };
    window.addEventListener("message", handleCarromMessage);
    return () => window.removeEventListener("message", handleCarromMessage);
  }, [classicGameStarted]);
  useEffect(() => {
    if (classicGameStarted !== "ocean-solitaire") return;
    const handleSolitaireMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== solitaireFrameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; requestId?: string };
      if (data?.type !== "shoppers-ocean-solitaire-attempt" || typeof data.requestId !== "string") return;
      const allowed = await registerClassicInteraction();
      solitaireFrameRef.current?.contentWindow?.postMessage(
        { type: "shoppers-ocean-solitaire-attempt-result", requestId: data.requestId, allowed },
        window.location.origin
      );
    };
    window.addEventListener("message", handleSolitaireMessage);    return () => window.removeEventListener("message", handleSolitaireMessage);
  }, [classicGameStarted]);
  useEffect(() => {
    if (classicGameStarted !== "archery3d") return;
    const handleArcheryMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== archeryFrameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; requestId?: string };
      if (data?.type !== "shoppers-ocean-archery3d-attempt" || typeof data.requestId !== "string") return;
      // Each explicit Archery start/retry is a fresh quota attempt. Stage progression does not send this request.
      startNextClassicAttempt("archery3d");
      const allowed = await registerClassicInteraction();
      archeryFrameRef.current?.contentWindow?.postMessage(
        { type: "shoppers-ocean-archery3d-attempt-result", requestId: data.requestId, allowed },
        window.location.origin
      );
    };
    window.addEventListener("message", handleArcheryMessage);
    return () => window.removeEventListener("message", handleArcheryMessage);
  }, [classicGameStarted]);
  useEffect(() => {
    if (classicGameStarted !== "snakes-ladders") return;
    const handleSnakesMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== snakesFrameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; requestId?: string };
      if (data?.type !== "shoppers-ocean-snakes-attempt" || typeof data.requestId !== "string") return;
      const allowed = await registerClassicInteraction();
      snakesFrameRef.current?.contentWindow?.postMessage(
        { type: "shoppers-ocean-snakes-attempt-result", requestId: data.requestId, allowed },
        window.location.origin
      );
    };
    window.addEventListener("message", handleSnakesMessage);
    return () => window.removeEventListener("message", handleSnakesMessage);
  }, [classicGameStarted]);
  useEffect(() => {
    if (classicGameStarted !== "chess") return;
    const handleChessMessage = async (event: MessageEvent) => {
      if (event.origin !== window.location.origin || event.source !== chessFrameRef.current?.contentWindow) return;
      const data = event.data as { type?: string; requestId?: string };
      if (data?.type === "shoppers-ocean-chess-attempt" && typeof data.requestId === "string") {
        const allowed = await registerClassicInteraction();
        chessFrameRef.current?.contentWindow?.postMessage(
          { type: "shoppers-ocean-chess-attempt-result", requestId: data.requestId, allowed },
          window.location.origin
        );
      } else if (data?.type === "shoppers-ocean-chess-new-game" && typeof data.requestId === "string") {
        // Restarting is free. Reveal any balance already deducted by the
        // previous game's first move; charge the new game only on its first move.
        const pendingChessBalance = pendingClassicQuotaRef.current.chess;
        if (typeof pendingChessBalance === "number") {
          setClassicQuota(current => ({ ...current, remainingByType: { ...current.remainingByType, chess: pendingChessBalance } }));
          delete pendingClassicQuotaRef.current.chess;
        }
        chessFrameRef.current?.contentWindow?.postMessage(
          { type: "shoppers-ocean-chess-new-game-result", requestId: data.requestId, allowed: true },
          window.location.origin
        );
      }
    };
    window.addEventListener("message", handleChessMessage);
    return () => window.removeEventListener("message", handleChessMessage);
  }, [classicGameStarted]);
useEffect(() => {
    if (selected?.action !== "classic-games" || !userId) return;
    let live = true;
    setClassicQuota(current => ({ ...current, loading: true }));
    fetch("/api/game-access", { cache: "no-store" })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Quota could not be verified."); return data; })
      .then(data => { if (live) setClassicQuota({ remainingByType: data.remainingByType ?? {}, isAdmin: Boolean(data.isAdmin), isSubscribed: Boolean(data.isSubscribed), loading: false }); })
      .catch(error => { console.error("Classic Games quota meter failed:", error); if (live) setClassicQuota(current => ({ ...current, loading: false })); });
    return () => { live = false; };
  }, [activeZone, userId]);
  useEffect(() => {
    if (activeQuizGame !== "word" || !userId) return;
    let live = true;
    setTrivioQuotaLoading(true);
    fetch("/api/game-access", { cache: "no-store" })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data.error || "Quota unavailable"); return data; })
      .then(data => { if (live) { setTrivioRemaining(Number(data.remainingByType?.trivio ?? 0)); setRiddleRemaining(Number(data.isAdmin || data.isSubscribed ? data.remainingByType?.riddle ?? 0 : data.remainingBySection?.["riddle-corner"] ?? 0)); setClassicQuota(current => ({ ...current, isAdmin: Boolean(data.isAdmin), isSubscribed: Boolean(data.isSubscribed) })); } })
      .catch(error => console.error("Trivio quota check failed:", error))
      .finally(() => { if (live) setTrivioQuotaLoading(false); });
    return () => { live = false; };
  }, [activeQuizGame, userId]);
  const playZoneTap = () => { try { const audio = new Audio("/Tap.mp3"); audio.volume = 0.85; void audio.play().catch(() => {}); } catch {} };
  useEffect(() => { if (!classicQuotaPopup) return; const timer = window.setTimeout(() => setClassicQuotaPopup(false), 5200); return () => window.clearTimeout(timer); }, [classicQuotaPopup]);
  useEffect(() => { if (!signInPopup) return; const timer = window.setTimeout(() => setSignInPopup(false), 5000); return () => window.clearTimeout(timer); }, [signInPopup]);
  const selected = activeZone === null ? null : zones[activeZone];

  useEffect(() => {
    if (activeZone === null) return;
    const frame = window.requestAnimationFrame(() => {
      const target = activeQuizGame ? (gameTargetRef.current ?? activityTargetRef.current) : activityTargetRef.current;
      if (!target) return;
      const top = target.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [activeZone, activeQuizGame]);

  return (
    <>
    <section aria-label="Shoppers Ocean activity zones" onClickCapture={(event) => { const target = event.target as HTMLElement; const button = target.closest("button, a"); if (!button || target.closest("[data-answer-choice], [data-entertainment-hub], [data-tic-cell]")) return; playZoneTap(); }} className={`${standalone ? "relative min-h-[65vh] w-full overflow-visible" : activeZone !== null || activeQuizGame !== null || Boolean(classicGameStarted) || musicPianoStarted || classicGameOpening ? "fixed inset-0 z-[9999] h-[100dvh] w-full overflow-y-auto overscroll-contain" : "relative overflow-hidden border-y"} border-indigo-200 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 py-4 sm:py-6`}>
      {classicGameOpening && <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950 text-lg font-black text-white">Opening game…</div>}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-fuchsia-500/15 blur-3xl" />
      <style jsx global>{`@keyframes liveZoneZoom{0%{opacity:0;transform:scale(.55)}65%{opacity:1;transform:scale(1.035)}100%{opacity:1;transform:scale(1)}}\n@keyframes ticMarkPop{0%{opacity:0;transform:scale(.25) rotate(-24deg)}65%{opacity:1;transform:scale(1.18) rotate(5deg)}100%{opacity:1;transform:scale(1) rotate(0)}}\n.tic-mark-x,.tic-mark-o{display:inline-block;animation:ticMarkPop .34s cubic-bezier(.2,.8,.2,1) both;transform-origin:center;}
@media (orientation: landscape) and (max-height: 600px) {

}

[data-entertainment-hub] div.flex.items-start.gap-3.rounded-xl.border-violet-200 { display: block !important; width: 100%; }
[data-entertainment-hub] div.flex.items-start.gap-3.rounded-xl.border-violet-200 > span { display: inline-flex; max-width: 100%; }
[data-entertainment-hub] div.flex.items-start.gap-3.rounded-xl.border-violet-200 > p { display: block; width: 100%; margin-top: .6rem; white-space: normal; overflow-wrap: anywhere; line-height: 1.75; }
`}</style>
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {!selected ? (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 sm:mb-8">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.24em] text-cyan-300 sm:text-xs">Explore & Enjoy</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">Explore Our Worlds</h2>
                <p className="mt-2 max-w-xl text-xs leading-5 text-slate-300 sm:text-sm">Choose a zone and enjoy its activities.</p>
              </div>
              <span className="rounded-full border border-amber-300/50 bg-amber-300/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-100">6 activity zones</span>
            </div>
            <div className="grid grid-cols-1 gap-4">
              {zones.map((zone, index) => (
                <button
                  key={zone.name}
                  type="button"
                  disabled={!zone.action}
                  onClick={() => { if (zone.action === "books") { window.location.assign("/read-ebooks"); return; } if (zone.action) openZone(index); }}
                  aria-label={zone.action ? `Open ${zone.name}` : `${zone.name}, under construction`}
                  style={{ animation: "liveZoneZoom 5s cubic-bezier(.2,.8,.2,1) both", animationDelay: `${index * 180}ms` }}
                  className={`group relative min-h-[238px] overflow-hidden rounded-[1.65rem] border border-white/30 bg-gradient-to-br ${zone.tone} p-5 text-left shadow-[0_14px_35px_rgba(15,23,42,0.20)] transition-all duration-500 ${zone.action ? "hover:-translate-y-1 hover:scale-[1.02] hover:shadow-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-200" : "cursor-not-allowed opacity-90"}`}
                >
                  <span className="absolute -right-3 -top-4 text-8xl opacity-20 transition-transform duration-700 group-hover:rotate-12 group-hover:scale-110" aria-hidden="true">{zone.icon}</span>
                  <span className="relative flex items-start justify-between gap-1">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/30 bg-white/20 text-3xl shadow-lg backdrop-blur-sm" aria-hidden="true">{zone.icon}</span>
                    <span className="rounded-full border border-white/30 bg-black/15 px-2 py-1 text-[9px] font-black tracking-wide text-white">#{String(index + 1).padStart(2, "0")}</span>
                  </span>
                  <span className="relative mt-4 block text-2xl font-black tracking-tight text-white drop-shadow">{zone.name}</span>
                  {zone.note && <span className="relative mt-2 block max-w-[18rem] text-sm font-semibold leading-6 text-white/90">{zone.note}</span>}
                  {zone.action && <span className="relative mt-4 inline-flex rounded-full border border-white/30 bg-white/15 px-3.5 py-2 text-sm font-extrabold text-white shadow-sm backdrop-blur-sm">Open zone →</span>}
                </button>
              ))}
            </div>
            <p className="mt-5 text-center text-[10px] font-medium text-slate-400">Choose any zone to begin exploring.</p>
          </>
        ) : (
          <div ref={activityTargetRef} className={standalone ? "min-h-[55vh] w-full scroll-mt-24" : "min-h-[55vh] scroll-mt-24 rounded-3xl border border-white/20 bg-white p-4 shadow-2xl sm:p-7"} style={{ touchAction: "pan-x pan-y pinch-zoom", WebkitOverflowScrolling: "touch" }}>
            {!musicPianoStarted && !englishTopicOpen && !oneWordSubstituteOpen && (<div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col items-start gap-2"><button type="button" onClick={() => { if (classicGameStartedRef.current || activeQuizGameRef.current !== null) { window.history.back(); return; } if (standalone) { window.location.assign("/"); return; } if (activeZoneRef.current !== null || selected.action === "learning") window.history.back(); }} className="rounded-full border border-indigo-300 bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 px-5 py-2.5 text-sm font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:brightness-110">{classicGameStartedRef.current || activeQuizGame !== null ? "← Back" : standalone ? "← Back to Home" : englishAcademyEntered || selected.action === "learning" ? "← Back" : "← Back to all zones"}</button>{(classicGameStarted === "chess" || classicGameStarted === "snakes-ladders" || classicGameStarted === "ocean-solitaire" || classicGameStarted === "archery3d" || classicGameStarted === "ocean-carrom" || classicGameStarted === "urban-rider-final") && <p className="text-sm font-black text-indigo-800">{classicQuota.loading ? "Checking quota…" : formatFreeQuotaLabel(Number(classicQuota.remainingByType[classicGameStarted === "chess" ? "chess" : classicGameStarted === "snakes-ladders" ? "snakes-ladders" : classicGameStarted === "archery3d" ? "archery3d" : classicGameStarted === "ocean-carrom" ? "ocean-carrom" : classicGameStarted === "urban-rider-final" ? "urban-rider-final" : "ocean-solitaire"] ?? 0), classicQuota.isAdmin || classicQuota.isSubscribed, "game")}</p>}</div>
                {activeQuizGame === null && !classicGameStarted && selected.action !== "games" && <span className={`rounded-full bg-gradient-to-r ${selected.tone} px-4 py-2 text-sm font-black text-white shadow`}>{selected.icon} {selected.name}</span>}
            </div>            )}
            {selected.action === "games" && (
              <div>
                {!activeQuizGame ? (
                  <>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {[
                        {id:"word",icon:"🌍",title:"General Knowledge Quiz",note:"Discover facts about the world",tone:"from-cyan-600 to-blue-700"},
                        {id:"riddle",icon:"💡",title:"Riddle Corner",note:"Solve clever riddles and brain teasers",tone:"from-amber-500 to-orange-700"},
                        {id:"mystery",icon:"🔎",title:"Mystery Quiz",note:"Investigate clues and uncover answers",tone:"from-violet-600 to-indigo-800"},
                      ].map((game,index)=>(
                        <button key={game.id} type="button" onClick={()=>openGame(game.id)} className={"group relative min-h-40 overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br "+game.tone+" p-5 text-left text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"}>
                          <span className="absolute -right-3 -top-5 text-8xl opacity-20 transition group-hover:scale-110">{game.icon}</span>
                          <span className="relative text-3xl">{game.icon}</span>
                          <span className="relative mt-3 block text-base font-black leading-6">{String(index+1).padStart(2,"0")}. {game.title}</span>
                          <span className="relative mt-1 block text-xs leading-5 text-white/90">{game.note}</span>
                          <span className="relative mt-3 inline-flex rounded-full border border-white/40 bg-white/20 px-3 py-1.5 text-[10px] font-extrabold">Play now →</span>
                        </button>
                      ))}
                    </div>
                  </>
                ) : (
                  <div ref={gameTargetRef}>{activeQuizGame === "word" && <div className="mt-5"><NativeTriviaQuiz userId={userId} isPrivileged={classicQuota.isAdmin || classicQuota.isSubscribed} remaining={trivioRemaining} quotaLimit={classicQuota.isAdmin || classicQuota.isSubscribed ? 10 : 3} onRemainingChange={setTrivioRemaining} onExit={exitGame} /></div>}
                    {activeQuizGame === "riddle" && <RiddleCornerQuiz userId={userId} isPrivileged={classicQuota.isAdmin || classicQuota.isSubscribed} remaining={riddleRemaining} quotaLimit={classicQuota.isAdmin || classicQuota.isSubscribed ? 3 : 1} onRemainingChange={setRiddleRemaining} onExit={exitGame} />}
                    {activeQuizGame === "mystery" && <div className="mt-5"><MysteryQuiz userId={userId} onExit={exitGame} /></div>}
                  </div>
                )}
              </div>
            )}
            {selected.action === "classic-games" && (
              <div ref={activityTargetRef} className="flex w-full min-w-0 flex-col items-center justify-center gap-4">
                {classicGameStarted === null || classicGameStarted === false ? (
                  <div className="w-full min-w-0 px-1 py-3">
                    <div className="mx-auto mb-5 text-center"><p className="text-xs font-black uppercase tracking-[.22em] text-cyan-200">Choose your game</p><h3 className="mt-1 text-2xl font-black text-white sm:text-3xl">Classic Games</h3><p className="mt-1 text-sm text-white/70">Tap a game preview to play.</p></div>
                    <div className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
                      {(["chess","snakes-ladders","ocean-solitaire","tic-tac-toe","archery3d","ocean-carrom","urban-rider-final"] as const).map((id)=>{
                        const title=id==="chess"?"Ocean Chess":id==="snakes-ladders"?"Snake & Ladders":id==="ocean-solitaire"?"Ocean Solitaire":id==="archery3d"?"Archery 3D":id==="ocean-carrom"?"Ocean Carrom":id==="urban-rider-final"?"Urban Rider":"Tic Tac Toe";
                        const desc=id==="chess"?"The royal game":id==="snakes-ladders"?"Race to 100":id==="ocean-solitaire"?"Clear the cards":id==="archery3d"?"Aim, adjust for wind and hit the targets":id==="ocean-carrom"?"Aim, strike and pocket the coins":id==="urban-rider-final"?"Ride through the city, weave through traffic and perform stunts":"A quick strategy duel";
                        const tone=id==="chess"?"from-amber-500 to-orange-700":id==="snakes-ladders"?"from-emerald-500 to-cyan-600":id==="ocean-solitaire"?"from-blue-500 to-fuchsia-600":id==="archery3d"?"from-amber-500 to-rose-600":id==="ocean-carrom"?"from-cyan-400 to-amber-500":id==="urban-rider-final"?"from-sky-500 to-fuchsia-600":"from-pink-500 to-violet-600";
                        return <div key={id} className="min-w-0 text-center">
                          <button type="button" onClick={()=>void openClassicGame(id)} disabled={classicGameOpening} aria-label={"Open "+title} className="group relative block aspect-square w-full overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-800 p-3 shadow-xl transition hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-300 disabled:opacity-60 sm:rounded-3xl sm:p-4">
                            {id==="chess"&&<div className="mx-auto grid h-full max-w-[170px] grid-cols-5 grid-rows-5 overflow-hidden rounded-lg border-2 border-amber-300">{Array.from({length:25},(_,i)=><span key={i} className={((Math.floor(i/5)+i%5)%2===0?"bg-amber-100":"bg-amber-800")+" flex items-center justify-center text-lg sm:text-2xl"}>{[0,4,6,12,18,20,24].includes(i)?"♟":""}</span>)}</div>}
                            {id==="snakes-ladders"&&<div className="relative mx-auto grid h-full max-w-[170px] grid-cols-5 grid-rows-5 gap-0.5 overflow-hidden rounded-lg border-2 border-amber-300 bg-violet-950 p-1">{Array.from({length:25},(_,i)=><span key={i} className={"flex items-center justify-center rounded-sm text-[9px] font-black "+["bg-rose-400","bg-amber-300","bg-emerald-300","bg-sky-300","bg-violet-300"][i%5]}>{25-i}</span>)}<span className="pointer-events-none absolute left-[18%] top-[20%] rotate-[-35deg] text-3xl">🐍</span><span className="pointer-events-none absolute bottom-[18%] right-[18%] rotate-[35deg] text-3xl">🪜</span></div>}
                            {id==="ocean-solitaire"&&<div className="mx-auto h-full max-w-[170px] rounded-lg bg-emerald-800/80 p-2"><div className="grid grid-cols-4 gap-1">{["A♠","K♥","Q♣","J♦"].map((v,i)=><span key={i} className={"flex aspect-[.7/1] items-start justify-center rounded bg-white pt-1 text-[10px] font-black "+(i%2?"text-rose-600":"text-slate-900")}>{v}</span>)}</div><div className="mt-2 grid grid-cols-4 gap-1">{["7♣","4♦","9♠","2♥"].map((v,i)=><span key={i} className={"flex aspect-[.7/1] items-start justify-center rounded bg-white pt-1 text-[10px] font-black "+(i%2?"text-rose-600":"text-slate-900")}>{v}</span>)}</div></div>}
                            {id==="ocean-carrom"&&<div className="relative mx-auto flex h-full max-w-[170px] items-center justify-center overflow-hidden rounded-xl border-[7px] border-amber-800 bg-[#d8a45d] shadow-[inset_0_0_0_3px_#f6d79b,0_8px_18px_rgba(0,0,0,.35)]"><div className="absolute inset-3 rounded-lg border-2 border-amber-950/70"><span className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-950/50"/><span className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-700 shadow-md"/><span className="absolute left-1/2 top-1/4 h-4 w-4 -translate-x-1/2 rounded-full bg-slate-950 shadow"/><span className="absolute left-1/3 top-1/2 h-4 w-4 rounded-full bg-white shadow"/><span className="absolute right-1/3 top-1/2 h-4 w-4 rounded-full bg-slate-950 shadow"/><span className="absolute bottom-1/4 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-white shadow"/></div><span className="absolute left-1 top-1 text-lg">🟤</span><span className="absolute bottom-1 right-1 text-lg">🟤</span></div>}{id==="tic-tac-toe"&&<div className="mx-auto grid h-full max-w-[170px] grid-cols-3 gap-1 rounded-lg bg-white/10 p-2">{["✕","","○","","✕","","○","","✕"].map((v,i)=><span key={i} className="flex items-center justify-center rounded bg-white text-xl font-black text-indigo-700 sm:text-3xl">{v}</span>)}</div>}{id==="archery3d"&&<div className="relative mx-auto flex h-full max-w-[170px] items-center justify-center overflow-hidden rounded-xl border border-amber-200/60 bg-gradient-to-br from-sky-400 via-indigo-800 to-slate-950 shadow-inner"><span className="absolute left-3 top-3 text-3xl">🏹</span><span className="text-7xl drop-shadow-[0_8px_12px_rgba(0,0,0,.55)]">🎯</span><span className="absolute bottom-2 right-3 text-2xl">➶</span></div>}{id==="urban-rider-final"&&<div className="relative mx-auto flex h-full max-w-[170px] items-center justify-center overflow-hidden rounded-xl border border-cyan-200/60 bg-gradient-to-br from-sky-400 via-indigo-800 to-slate-950 shadow-inner"><span className="absolute inset-x-0 bottom-0 h-1/3 bg-slate-900/70" /><span className="absolute left-3 top-3 text-2xl">🌆</span><span className="text-7xl drop-shadow-[0_8px_12px_rgba(0,0,0,.6)]">🏍️</span><span className="absolute bottom-2 right-3 text-2xl">💨</span></div>}
                            <span className="absolute bottom-2 right-2 rounded-full bg-white/15 px-2 py-1 text-[10px] font-black text-white">PLAY ↗</span>
                          </button>
                          <div className="mt-2 flex justify-center"><ShareGameButton gameId={id} gameTitle={title} compact /></div>
                          <p className={"mt-2 bg-gradient-to-r text-sm font-black tracking-tight sm:text-base "+tone} style={{backgroundClip:"text",WebkitTextFillColor:"transparent"}}>{title}</p><p className="mt-0.5 text-[11px] text-white/65 sm:text-xs">{desc}</p><p className="mt-1 text-[10px] font-bold text-cyan-100">{classicQuota.loading ? "Checking quota…" : formatFreeQuotaLabel(Number(classicQuota.remainingByType[id==="tic-tac-toe"?"tic":id] ?? 0), classicQuota.isAdmin || classicQuota.isSubscribed, "game")}</p>
                        </div>;
                      })}
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex w-full items-center justify-between gap-3 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                      <span className="min-w-0 truncate text-sm font-black text-white">{classicGameStarted === "chess" ? "Ocean Chess" : classicGameStarted === "snakes-ladders" ? "Snake & Ladders" : classicGameStarted === "ocean-solitaire" ? "Ocean Solitaire" : classicGameStarted === "archery3d" ? "Archery 3D" : classicGameStarted === "ocean-carrom" ? "Ocean Carrom" : classicGameStarted === "urban-rider-final" ? "Urban Rider" : "Tic Tac Toe"}</span>
                      <ShareGameButton gameId={classicGameStarted} gameTitle={classicGameStarted === "chess" ? "Ocean Chess" : classicGameStarted === "snakes-ladders" ? "Snake & Ladders" : classicGameStarted === "ocean-solitaire" ? "Ocean Solitaire" : classicGameStarted === "archery3d" ? "Archery 3D" : classicGameStarted === "ocean-carrom" ? "Ocean Carrom" : classicGameStarted === "urban-rider-final" ? "Urban Rider" : "Tic Tac Toe"} />
                    </div>
                    {classicGameStarted === "chess" ? (
                  <div className="w-full min-w-0">
                    <iframe
                      ref={chessFrameRef}
                      title="Ocean Chess"
                      src="/ocean-chess.html"
                      allow="autoplay"
                      className="w-full rounded-2xl border-0 bg-[#e8f2f1]"
                      style={{ height: "min(900px, calc(100dvh - 170px))", minHeight: "620px", touchAction: "pan-x pan-y pinch-zoom" }}
                    />
                  </div>
                ) : classicGameStarted === "snakes-ladders" ? (
                  <div className="w-full min-w-0 overflow-hidden rounded-2xl bg-[#150c33]">
                    <iframe ref={snakesFrameRef} title="Snake &amp; Ladders" src="/snakes-and-ladders-game.html" allow="autoplay" className="block w-full border-0" style={{ height: "min(960px, calc(100dvh - 150px))", minHeight: "620px", touchAction: "pan-x pan-y pinch-zoom" }} />
                  </div>
                ) : classicGameStarted === "ocean-solitaire" ? (
                  <div className="w-full min-w-0 overflow-hidden rounded-2xl bg-[#06281c]">
                    <iframe ref={solitaireFrameRef} title="Ocean Solitaire" src="/solitaire-backup-undo-hint.html" allow="autoplay" className="block w-full border-0" style={{ height: "min(900px, calc(100dvh - 150px))", minHeight: "620px", touchAction: "pan-x pan-y pinch-zoom" }} />
                  </div>
                ) : classicGameStarted === "archery3d" ? (
                  <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-amber-200 bg-slate-950">
                    <iframe ref={archeryFrameRef} title="Archery 3D" src="/archery3d.html" allow="autoplay; fullscreen" allowFullScreen className="block w-full border-0" style={{ height: "min(900px, calc(100dvh - 150px))", minHeight: "620px", touchAction: "pan-x pan-y pinch-zoom" }} />
                  </div>
                ) : classicGameStarted === "urban-rider-final" ? (
                  <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-cyan-200 bg-slate-950">
                    <iframe ref={urbanRiderFrameRef} title="Urban Rider" src="/urban-rider-final.html" allow="autoplay; fullscreen" allowFullScreen className="block w-full border-0" style={{ height: "min(960px, calc(100dvh - 150px))", minHeight: "620px", touchAction: "pan-x pan-y pinch-zoom" }} />
                  </div>
                ) : classicGameStarted === "ocean-carrom" ? (
                  <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-amber-200 bg-[#173b45]">
                    <iframe ref={carromFrameRef} title="Ocean Carrom" src="/ocean-carrom.html" allow="autoplay" className="block w-full border-0" style={{ height: "min(900px, calc(100dvh - 150px))", minHeight: "620px", touchAction: "pan-x pan-y pinch-zoom" }} />
                  </div>
                ) : (
                  <ColourfulTicTacToe
                    quotaText={classicQuota.loading ? "Checking quota…" : formatFreeQuotaLabel(Number(classicQuota.remainingByType.tic ?? 0), classicQuota.isAdmin || classicQuota.isSubscribed, "game")}
                    onPlayed={() => { classicGameInteractedRef.current = true; }}
                    onNewGame={async () => { const session=classicGameSessionRef.current; if (!session || session.consumed || !classicGameInteractedRef.current) return true; return consumeClassicAttempt(session); }}
                  />
                    )}
                  </>
                )}
                {classicQuotaNoticeFor !== null && <div className="w-full max-w-2xl"><GameQuotaNotice isPrivileged={classicQuota.isAdmin || classicQuota.isSubscribed} /></div>}
              </div>
            )}
            {selected.action === "music-zone" && (
              musicPianoStarted ? (
                <>
                  <div id="music-piano-shell">
                    <iframe title="Virtual Piano" src="/virtual-piano.html" allow="autoplay; fullscreen; screen-orientation" allowFullScreen />
                  </div>
                </>
              ) : (
                <div className="mx-auto w-full max-w-sm">
                  <button type="button" onClick={() => void openMusicPiano()} className="group relative block aspect-square w-full overflow-hidden rounded-3xl border border-white/20 bg-gradient-to-br from-[#160d35] via-[#51217e] to-[#142d62] p-4 text-left shadow-2xl transition hover:-translate-y-1 hover:shadow-fuchsia-300/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-fuchsia-300">
                    <span className="absolute -right-5 -top-7 text-[9rem] leading-none text-white/10 transition group-hover:rotate-12 group-hover:scale-110" aria-hidden="true">♫</span>
                    <span className="relative flex h-full flex-col items-center justify-center">
                      <span className="mb-5 flex h-24 w-full max-w-[250px] items-end justify-center gap-[3px] rounded-xl border-4 border-slate-300 bg-slate-900 p-2 shadow-[0_12px_25px_rgba(0,0,0,.45)]">
                        {Array.from({length:14},(_,i)=><span key={i} className="relative h-full min-w-0 flex-1 rounded-b-sm border border-slate-400 bg-gradient-to-b from-white to-slate-200 shadow-inner"><span className="absolute -right-[3px] top-0 z-10 h-[58%] w-[58%] rounded-b-sm bg-gradient-to-b from-slate-700 to-black shadow-md" /></span>)}
                      </span>
                      <span className="text-2xl font-black tracking-tight text-white drop-shadow">Virtual Piano</span>
                      <span className="mt-2 text-sm font-semibold text-fuchsia-100">Explore instruments and make music 🎶</span>
                      <span className="mt-5 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-extrabold text-white shadow backdrop-blur-sm">{!userId ? "Sign in to play" : musicQuota.loading ? "Checking quota…" : formatFreeQuotaLabel(Number(musicQuota.remainingByType["virtual-piano"] ?? 0), musicQuota.isAdmin || musicQuota.isSubscribed, "game")}</span>
                      <span className="mt-3 text-[10px] font-bold uppercase tracking-[.18em] text-white/65">Open piano →</span>
                    </span>
                  </button>
                  <div className="mt-3 flex justify-center">
                    <ShareActionButton url="https://shoppersocean.com/?openMusicPiano=1" title="Virtual Piano" message="Explore the Virtual Piano on Shoppers Ocean. Open Music Zone and start playing!" label="Share Piano" />
                  </div>
                </div>
              )
            )}
            {selected.action === "learning" && (
              <div ref={activityTargetRef} className="w-full" onClickCapture={(event) => { const target = event.target as HTMLElement; const button = target.closest("button"); if (button?.textContent?.trim() === "← Back" && event.currentTarget.querySelector('h4[style*="scroll-margin-top"]')) { event.preventDefault(); event.stopPropagation(); window.history.back(); } }}>
                {correctMyLanguageOpen ? (
                  <CorrectMyLanguage userId={userId} />
                ) : oneWordSubstituteOpen ? (
                  <OneWordSubstitute userId={userId} />
                ) : confusingWordsOpen ? (
                  <ConfusingWords userId={userId} />
                ) : !englishAcademyEntered ? (
                  <div className="mx-auto w-full max-w-md space-y-3">
                    <button type="button" onClick={() => { window.history.pushState({ shoppersOceanLearning: true }, "", window.location.href); englishAcademyEnteredRef.current = true; setEnglishAcademyEntered(true); }} className="group w-full rounded-2xl border border-sky-300 bg-gradient-to-br from-sky-100 via-white to-violet-100 p-5 text-left shadow-md transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">
                      <span className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">📘</span><span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-slate-600">Open →</span></span>
                      <span className="mt-3 block text-lg font-black text-slate-900 group-hover:text-blue-700">English Master Quiz</span>
                    </button>
                    <button type="button" onClick={() => { if (!userId) { setSignInPopup(true); return; } window.history.pushState({ shoppersOceanLearning: true, shoppersOceanTool: "one-word-substitute" }, "", window.location.href); oneWordSubstituteOpenRef.current = true; setOneWordSubstituteOpen(true); }} className="group w-full rounded-2xl border border-sky-300 bg-gradient-to-br from-sky-50 via-white to-cyan-100 p-5 text-left shadow-md transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-200">
                      <span className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">📚</span><span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-sky-800">Open →</span></span>                      <span className="mt-3 block text-lg font-black text-slate-900 group-hover:text-sky-800">One Word Substitute</span>
                    </button>
                    <button type="button" onClick={() => { if (!userId) { setSignInPopup(true); return; } window.history.pushState({ shoppersOceanLearning: true, shoppersOceanTool: "confusing-words" }, "", window.location.href); confusingWordsOpenRef.current = true; setConfusingWordsOpen(true); }} className="group w-full rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-100 p-5 text-left shadow-md transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-200">
                      <span className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">📖</span><span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-amber-800">Open →</span></span>
                      <span className="mt-3 block text-lg font-black text-slate-900 group-hover:text-amber-800">Confusing Words</span>
                    </button>
                    <button type="button" onClick={() => { if (!userId) { setSignInPopup(true); return; } window.history.pushState({ shoppersOceanLearning: true, shoppersOceanTool: "correct-my-language" }, "", window.location.href); correctMyLanguageOpenRef.current = true; setCorrectMyLanguageOpen(true); }} className="group w-full rounded-2xl border border-violet-300 bg-gradient-to-br from-violet-50 via-white to-fuchsia-100 p-5 text-left shadow-md transition hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200">
                      <span className="flex items-center justify-between gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-2xl shadow-sm">✍️</span><span className="rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-violet-800">Open →</span></span>
                      <span className="mt-3 block text-lg font-black text-slate-900 group-hover:text-violet-800">Correct My Language</span>
                    </button>
                  </div>
                ) : (
                  <EntertainmentHub userId={userId} visibleGroupIds={["english-expert"]} initialGroupId="english-expert" autoStart embedded onTopicQuotaChange={(topic) => { englishTopicOpenRef.current = Boolean(topic); setEnglishTopicOpen(Boolean(topic)); }} />
                )}
              </div>
            )}
          </div>
        )}
      </div>

    </section>
    <GameQuotaPopup open={classicQuotaPopup} isSubscribed={classicQuota.isAdmin || classicQuota.isSubscribed} resetKey="classic-games" />
    <GameQuotaPopup open={musicQuotaPopup} isSubscribed={musicQuota.isAdmin || musicQuota.isSubscribed} resetKey="music-zone" />
    {signInPopup && <div className="fixed inset-0 z-[10060] flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm" role="alertdialog" aria-modal="true"><div className="w-full max-w-md overflow-hidden rounded-[1.75rem] border border-white/70 bg-white shadow-2xl"><div className="h-2 bg-gradient-to-r from-cyan-300 via-pink-500 to-violet-600"><div className="h-2 bg-gradient-to-r from-cyan-300 to-white/80" style={{animation:"popupCountdown 5s linear forwards"}} /></div><div className="bg-gradient-to-br from-indigo-700 via-violet-600 to-fuchsia-600 px-6 py-7 text-center text-white"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-3xl shadow-lg">🔐</div><h3 className="mt-4 text-xl font-black">Sign in or create an account</h3><p className="mt-2 text-sm leading-6 text-white/90">Sign in or create an account to enjoy this feature and explore more on Shoppers Ocean.</p><div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row"><Link href="/login" className="inline-flex min-h-11 items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-black text-indigo-700 shadow-lg">Sign in</Link><Link href="/login?type=signup" className="inline-flex min-h-11 items-center justify-center rounded-full border-2 border-white/80 bg-white/15 px-6 py-3 text-sm font-black text-white shadow-lg">Create account</Link></div></div></div></div>}
    </>
  );
}