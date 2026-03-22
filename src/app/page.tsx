"use client";
import { useState, useRef, useEffect, useCallback } from "react";
import { v4 as uuidv4 } from "uuid";

/* ══════════════════════════════════════════ TEAM THEMES */
const TEAM_THEMES: Record<string, any> = {
  neutral: { name:"Default",               abbr:"–",    primary:"#253080", secondary:"#E8A020", accent:"#2C3E9E", navLight:"#253080", navDark:"#16191F", bgLight:"#F0F2F5", bgDark:"#0F1117" },
  mi:      { name:"Mumbai Indians",         abbr:"MI",   primary:"#004BA0", secondary:"#D4AF37", accent:"#0062CC", navLight:"#003D85", navDark:"#001F44", bgLight:"#EEF4FF", bgDark:"#050D1A" },
  csk:     { name:"Chennai Super Kings",    abbr:"CSK",  primary:"#C9A800", secondary:"#0E4C96", accent:"#E8C200", navLight:"#A88800", navDark:"#2A2000", bgLight:"#FFFBE6", bgDark:"#1A1500" },
  rcb:     { name:"Royal Challengers",      abbr:"RCB",  primary:"#CC0000", secondary:"#C9A800", accent:"#E81010", navLight:"#AA0000", navDark:"#1A0000", bgLight:"#FFF0F0", bgDark:"#150000" },
  kkr:     { name:"Kolkata Knight Riders",  abbr:"KKR",  primary:"#3A225D", secondary:"#F5A623", accent:"#4E2E80", navLight:"#2D1848", navDark:"#0D0618", bgLight:"#F5F0FF", bgDark:"#0A0515" },
  srh:     { name:"Sunrisers Hyderabad",    abbr:"SRH",  primary:"#E85B00", secondary:"#1A1A1A", accent:"#FF6B10", navLight:"#C24C00", navDark:"#1A0A00", bgLight:"#FFF5EE", bgDark:"#150800" },
  rr:      { name:"Rajasthan Royals",       abbr:"RR",   primary:"#CC1477", secondary:"#254AA5", accent:"#E8208A", navLight:"#AA0F62", navDark:"#1A0018", bgLight:"#FFF0F8", bgDark:"#150010" },
  dc:      { name:"Delhi Capitals",         abbr:"DC",   primary:"#0066A4", secondary:"#EF1C25", accent:"#0080CC", navLight:"#004D7A", navDark:"#001828", bgLight:"#EEF7FF", bgDark:"#030D18" },
};

/* ══════════════════════════════════════════ QUIZ DATA */
const QUIZ: { q: string; options: string[]; answer: number; fact: string }[] = [
  { q:"Which team has won the most IPL titles?", options:["CSK","MI","KKR","RCB"], answer:1, fact:"Mumbai Indians have won 5 IPL titles — 2013, 2015, 2017, 2019, and 2020." },
  { q:"Who holds the record for most runs in IPL history?", options:["Rohit Sharma","David Warner","Virat Kohli","Shikhar Dhawan"], answer:2, fact:"Virat Kohli has scored over 8000 IPL runs, the most by any batter in tournament history." },
  { q:"Which IPL final ended in a Super Over?", options:["2018","2019","2020","2021"], answer:1, fact:"The 2019 final between MI and CSK ended in a Super Over — Mumbai won off the last ball." },
  { q:"Who took the first hat-trick in IPL history?", options:["Lasith Malinga","Amit Mishra","Andrew Flintoff","Yusuf Pathan"], answer:0, fact:"Lasith Malinga took the first IPL hat-trick playing for Mumbai Indians in 2011." },
  { q:"Which player has the most wickets in IPL history?", options:["Amit Mishra","Lasith Malinga","Dwayne Bravo","Yuzvendra Chahal"], answer:3, fact:"Yuzvendra Chahal is the all-time leading wicket taker in IPL history with over 200 wickets." },
  { q:"CSK returned from a two-season ban in which year?", options:["2017","2018","2019","2016"], answer:1, fact:"CSK were suspended for 2016 and 2017, returned in 2018 — and won the title that very year." },
  { q:"Which stadium has the largest capacity used in IPL?", options:["Wankhede","Eden Gardens","Narendra Modi Stadium","Chinnaswamy"], answer:2, fact:"The Narendra Modi Stadium in Ahmedabad holds over 132,000 people, the world's largest cricket stadium." },
  { q:"Who was the first Orange Cap winner in IPL?", options:["Sachin Tendulkar","Shaun Marsh","Matthew Hayden","Virender Sehwag"], answer:1, fact:"Shaun Marsh won the first Orange Cap in IPL 2008 with 616 runs for Kings XI Punjab." },
  { q:"Which team did MS Dhoni lead to the 2023 IPL title?", options:["MI","RCB","CSK","GT"], answer:2, fact:"CSK won the 2023 IPL title, with Dhoni famously finishing the game with a six in the final over." },
  { q:"Who hit the most sixes in a single IPL season?", options:["Chris Gayle","AB de Villiers","Rohit Sharma","Kieron Pollard"], answer:0, fact:"Chris Gayle holds the record for most sixes in a single IPL season with 59 sixes in 2012." },
];

const CHIPS = [
  { label:"Back that with stats",       prompt:"Back up what you just said with actual statistics and numbers." },
  { label:"Review that decision",       prompt:"Let us review that call more carefully. Was it actually the right decision?" },
  { label:"Best alternative?",          prompt:"What would have been a better alternative in that situation?" },
  { label:"Compare historically",       prompt:"How does this compare to similar moments or players from earlier IPL seasons?" },
  { label:"Other side of the argument", prompt:"Now make the case for the other side. What is the strongest counter-argument?" },
  { label:"Impact on the season",       prompt:"What was the broader impact of this on the rest of the season or the franchise?" },
];

const STARTERS = [
  { icon:"🏆", label:"Who has won the most IPL titles?" },
  { icon:"🏏", label:"Tell me about Virat Kohli's IPL career" },
  { icon:"📊", label:"What are the highest team totals in IPL?" },
  { icon:"⚡", label:"Most memorable IPL final ever?" },
];

const RATINGS = [
  { label:"0", score:0, title:"Dot ball — not helpful",  color:"#9CA3AF" },
  { label:"1", score:1, title:"Single — decent",         color:"#60A5FA" },
  { label:"4", score:4, title:"Four — good take",        color:"#34D399" },
  { label:"6", score:6, title:"Six — outstanding!",      color:"#F59E0B" },
];

/* ══════════════════════════════════════════ STYLES */
const S = `
  @keyframes bounce { 0%,80%,100%{transform:translateY(0);opacity:.4} 40%{transform:translateY(-5px);opacity:1} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
  @keyframes chipIn { from{opacity:0;transform:translateY(5px)} to{opacity:1;transform:translateY(0)} }
  @keyframes sendPop { 0%{transform:scale(1)} 40%{transform:scale(.88)} 100%{transform:scale(1)} }
  @keyframes glow { 0%,100%{filter:drop-shadow(0 0 6px rgba(212,175,55,.4))} 50%{filter:drop-shadow(0 0 18px rgba(212,175,55,.9))} }
  @keyframes micPulse { 0%,100%{box-shadow:0 0 0 0 rgba(239,68,68,.5)} 50%{box-shadow:0 0 0 8px rgba(239,68,68,0)} }
  @keyframes quizIn { from{opacity:0;transform:translateX(16px)} to{opacity:1;transform:translateX(0)} }
  @keyframes correctPop { 0%{transform:scale(1)} 50%{transform:scale(1.03)} 100%{transform:scale(1)} }
  .sc:hover{opacity:.8} .rc:hover{transform:scale(1.18)!important}
  ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:rgba(128,128,128,.25);border-radius:4px}
`;

/* ══════════════════════════════════════════ ICONS */
const Icon = {
  Trophy: ({c="#D4AF37",s=18}:{c?:string,s?:number}) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none"><path d="M8 21h8M12 17v4M7 4H4a1 1 0 00-1 1v3a4 4 0 004 4h1M17 4h3a1 1 0 011 1v3a4 4 0 01-4 4h-1" stroke={c} strokeWidth="1.8" strokeLinecap="round"/><path d="M7 4h10v7a5 5 0 01-10 0V4z" stroke={c} strokeWidth="1.8"/></svg>,
  Moon:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  Sun:    () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2"/><path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  Send:   () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M22 2L11 13M22 2L15 22L11 13M22 2L2 9L11 13" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  Mic:    ({a}:{a:boolean}) => <svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="9" y="2" width="6" height="11" rx="3" stroke={a?"#EF4444":"currentColor"} strokeWidth="2"/><path d="M5 10a7 7 0 0014 0" stroke={a?"#EF4444":"currentColor"} strokeWidth="2" strokeLinecap="round"/><line x1="12" y1="17" x2="12" y2="21" stroke={a?"#EF4444":"currentColor"} strokeWidth="2" strokeLinecap="round"/><line x1="9" y1="21" x2="15" y2="21" stroke={a?"#EF4444":"currentColor"} strokeWidth="2" strokeLinecap="round"/></svg>,
  Chat:   () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>,
  Quiz:   () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="17" r="1" fill="currentColor"/></svg>,
};

/* ══════════════════════════════════════════ QUIZ */
function QuizSection({ T, theme }: { T: any; theme: any }) {
  const [cur,      setCur]      = useState(0);
  const [sel,      setSel]      = useState<number|null>(null);
  const [score,    setScore]    = useState(0);
  const [answered, setAnswered] = useState(false);
  const [done,     setDone]     = useState(false);

  const q = QUIZ[cur];

  const pick = (i: number) => {
    if (answered) return;
    setSel(i); setAnswered(true);
    if (i === q.answer) setScore(s => s + 1);
  };
  const next = () => {
    if (cur + 1 >= QUIZ.length) { setDone(true); return; }
    setCur(c => c + 1); setSel(null); setAnswered(false);
  };
  const restart = () => { setCur(0); setSel(null); setScore(0); setDone(false); setAnswered(false); };

  if (done) {
    const pct = Math.round((score / QUIZ.length) * 100);
    const msg = score >= 9 ? "Absolute legend. You know IPL better than most commentators."
              : score >= 7 ? "Solid cricket brain. A few gaps but you clearly follow the game."
              : score >= 5 ? "Decent showing. Time to revisit some classic IPL moments."
              : "Rough session. Go watch some IPL replays and come back.";
    return (
      <div style={{ maxWidth:560, margin:"0 auto", padding:"32px 16px", animation:"fadeUp .4s ease-out", textAlign:"center" }}>
        <div style={{ fontSize:52, marginBottom:12 }}>{score>=9?"🏆":score>=7?"🥈":score>=5?"🥉":"📚"}</div>
        <h2 style={{ fontSize:22, fontWeight:700, color:T.text, marginBottom:6 }}>{score} / {QUIZ.length}</h2>
        <p style={{ fontSize:13, color:T.sub, marginBottom:16 }}>{pct}% — {msg}</p>
        <div style={{ height:8, borderRadius:8, background:T.border, marginBottom:24, overflow:"hidden" }}>
          <div style={{ height:"100%", width:pct+"%", borderRadius:8, background:"linear-gradient(90deg,"+theme.primary+","+theme.accent+")", transition:"width 1s ease" }}/>
        </div>
        <button onClick={restart} style={{ padding:"10px 28px", borderRadius:10, background:theme.primary, color:"#fff", border:"none", fontSize:14, fontWeight:600, cursor:"pointer" }}>
          Play again
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth:560, margin:"0 auto", padding:"20px 16px", animation:"quizIn .3s ease-out" }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
        <span style={{ fontSize:12, color:T.sub, fontWeight:600 }}>Question {cur+1} of {QUIZ.length}</span>
        <span style={{ fontSize:12, color:T.sub }}>Score: {score}</span>
      </div>
      <div style={{ height:4, borderRadius:4, background:T.border, marginBottom:20, overflow:"hidden" }}>
        <div style={{ height:"100%", width:(cur/QUIZ.length*100)+"%", borderRadius:4, background:"linear-gradient(90deg,"+theme.primary+","+theme.accent+")", transition:"width .4s" }}/>
      </div>
      <div style={{ background:T.card, border:"1.5px solid "+T.border, borderRadius:14, padding:"20px 20px 22px", boxShadow:"0 2px 12px rgba(0,0,0,.08)", marginBottom:12 }}>
        <p style={{ fontSize:15, fontWeight:600, color:T.text, lineHeight:1.55, marginBottom:18 }}>{q.q}</p>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {q.options.map((opt, i) => {
            const isRight = i === q.answer, isPicked = i === sel;
            let bg = T.card, border = T.border, color = T.text;
            if (answered) {
              if (isRight)       { bg="#D1FAE5"; border="#34D399"; color="#065F46"; }
              else if (isPicked) { bg="#FEE2E2"; border="#F87171"; color="#991B1B"; }
            }
            return (
              <button key={i} onClick={() => pick(i)} style={{
                padding:"10px 14px", borderRadius:9, border:"1.5px solid "+border,
                background:bg, color, fontSize:14, fontFamily:"inherit", fontWeight:500,
                cursor:answered?"default":"pointer", textAlign:"left",
                transition:"all .18s", display:"flex", justifyContent:"space-between", alignItems:"center",
                animation: answered && isRight ? "correctPop .4s ease-out" : "none",
              }}>
                <span>{opt}</span>
                {answered && isRight  && <span>✓</span>}
                {answered && isPicked && !isRight && <span>✗</span>}
              </button>
            );
          })}
        </div>
        {answered && (
          <div style={{ marginTop:14, padding:"10px 14px", borderRadius:9, background:theme.primary+"14", border:"1px solid "+theme.primary+"30", animation:"fadeUp .3s ease-out" }}>
            <p style={{ fontSize:13, color:T.text, lineHeight:1.5 }}>
              <strong style={{ color:theme.primary }}>Did you know: </strong>{q.fact}
            </p>
          </div>
        )}
      </div>
      {answered && (
        <button onClick={next} style={{
          display:"block", marginLeft:"auto", padding:"9px 26px", borderRadius:9,
          background:theme.primary, color:"#fff", border:"none",
          fontSize:13, fontWeight:600, cursor:"pointer", animation:"fadeUp .25s ease-out",
        }}>
          {cur+1 >= QUIZ.length ? "See results" : "Next question"}
        </button>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════ MAIN */
export default function IPLGuru() {
  const [dark,       setDark]       = useState(false);
  const [teamKey,    setTeamKey]    = useState("neutral");
  const [tab,        setTab]        = useState<"chat"|"quiz">("chat");
  const [showPicker, setShowPicker] = useState(false);
  const [messages,   setMessages]   = useState<{role:string;content:string}[]>([]);
  const [input,      setInput]      = useState("");
  const [loading,    setLoading]    = useState(false);
  const [sendAnim,   setSendAnim]   = useState(false);
  const [listening,  setListening]  = useState(false);
  const [ratings,    setRatings]    = useState<Record<number,number|null>>({});
  const [sessionId,  setSessionId]  = useState("");
  const [hydrated,   setHydrated]   = useState(false);

  const bottomRef = useRef<HTMLDivElement>(null);
  const recRef    = useRef<any>(null);
  const theme     = TEAM_THEMES[teamKey];

  /* ── Load session from DB on mount ── */
  useEffect(() => {
    let sid = "";
    try { sid = localStorage.getItem("ipl_session") || ""; } catch {}
    if (!sid) {
      sid = uuidv4();
      try { localStorage.setItem("ipl_session", sid); } catch {}
    }
    setSessionId(sid);

    fetch("/api/session?session_id=" + sid)
      .then(r => r.json())
      .then(d => {
        if (d.messages?.length) setMessages(d.messages);
        if (d.team) setTeamKey(d.team);
      })
      .catch(() => {})
      .finally(() => setHydrated(true));
  }, []);

  /* ── Save to DB whenever messages or team changes ── */
  const saveSession = useCallback((msgs: any[], team: string) => {
    if (!sessionId) return;
    fetch("/api/session", {
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body: JSON.stringify({ session_id: sessionId, messages: msgs, team }),
    }).catch(() => {});
  }, [sessionId]);

  useEffect(() => {
    if (hydrated && sessionId) saveSession(messages, teamKey);
  }, [messages, teamKey, hydrated, sessionId, saveSession]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior:"smooth" }); }, [messages, loading]);

  /* ── Theme tokens ── */
  const T = {
    bg:     dark ? theme.bgDark    : theme.bgLight,
    nav:    dark ? theme.navDark   : theme.navLight,
    border: dark ? "#2A2D35"       : "rgba(0,0,0,0.1)",
    inBg:   dark ? "#1E2128"       : "rgba(255,255,255,0.85)",
    inBdr:  dark ? "#2E3140"       : "rgba(0,0,0,0.12)",
    card:   dark ? "#1A1D26"       : "rgba(255,255,255,0.75)",
    mBot:   dark ? "#1E2230"       : "#ffffff",
    mBdr:   dark ? "#2A3050"       : "rgba(0,0,0,0.07)",
    mUser:  "linear-gradient(135deg,"+theme.primary+","+theme.accent+")",
    text:   dark ? "#F1F5F9"       : "#1F2937",
    sub:    dark ? "#94A3B8"       : "#6B7280",
    chip:   dark ? "#1E2128"       : theme.primary+"10",
    cBdr:   dark ? "#3A3D50"       : theme.primary+"40",
    cTxt:   dark ? "#C0A050"       : theme.primary,
    micBg:  dark ? "#1E2230"       : "rgba(255,255,255,0.7)",
    micC:   dark ? "#94A3B8"       : "#6B7280",
    drsBg:  dark ? "#1A1530"       : "#F5F0FF",
    drsBdr: dark ? "#3A3050"       : "#DDD0F0",
    drsTxt: dark ? "#A080D0"       : "#7040B0",
    rBdr:   dark ? "#2A2D3A"       : "rgba(0,0,0,0.1)",
  };

  /* ── API call ── */
  const callAPI = async (msgs: {role:string;content:string}[]) => {
    setLoading(true); setSendAnim(true);
    setTimeout(() => setSendAnim(false), 380);
    try {
      const res  = await fetch("/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ messages: msgs }),
      });
      const data = await res.json();
      setMessages([...msgs, { role:"assistant", content: data.reply }]);
    } catch {
      setMessages([...msgs, { role:"assistant", content:"Could not reach the server. Try again." }]);
    } finally { setLoading(false); }
  };

  const send = (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput("");
    const nm = [...messages, { role:"user", content:msg }];
    setMessages(nm);
    callAPI(nm);
  };

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert("Voice input requires Chrome."); return; }
    if (listening) { recRef.current?.stop(); setListening(false); return; }
    const rec = new SR();
    rec.lang="en-IN"; rec.interimResults=false;
    rec.onstart  = () => setListening(true);
    rec.onend    = () => setListening(false);
    rec.onerror  = () => setListening(false);
    rec.onresult = (e: any) => setInput(e.results[0][0].transcript);
    rec.start(); recRef.current = rec;
  };

  const rate = (i: number, score: number) =>
    setRatings(p => ({ ...p, [i]: p[i] === score ? null : score }));

  const drs = (content: string) => {
    const p = "I am raising a DRS challenge. Re-examine: \""+content.slice(0,120)+"...\" — where could your argument be wrong? Be honest and steel-man the opposition.";
    const nm = [...messages, { role:"user", content:p }];
    setMessages(nm); callAPI(nm);
  };

  const clear = () => { setMessages([]); setRatings({}); };

  /* ── Trophy + chai illustration ── */
  const Illustration = () => (
    <svg width="190" height="112" viewBox="0 0 190 112" fill="none" style={{ animation:"glow 3s ease-in-out infinite" }}>
      <defs>
        <linearGradient id="tg2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={theme.secondary}/><stop offset="100%" stopColor={theme.primary}/>
        </linearGradient>
      </defs>
      <rect x="10" y="64" width="32" height="24" rx="5" fill={theme.primary} opacity=".7"/>
      <rect x="8"  y="62" width="36" height="7"  rx="3" fill={theme.secondary} opacity=".8"/>
      <path d="M42 70 Q52 70 52 76 Q52 82 42 82" stroke={theme.secondary} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M18 57 Q20 51 18 45" stroke={T.sub} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".4"/>
      <path d="M28 55 Q30 49 28 43" stroke={T.sub} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".4"/>
      <path d="M78 86 L112 86" stroke="url(#tg2)" strokeWidth="3.5" strokeLinecap="round"/>
      <rect x="86" y="75" width="18" height="13" rx="2" fill="url(#tg2)"/>
      <path d="M73 22 L117 22 L111 56 Q95 68 79 56 Z" fill="url(#tg2)"/>
      <path d="M73 22 Q64 22 64 31 Q64 47 79 54" stroke="url(#tg2)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M117 22 Q126 22 126 31 Q126 47 111 54" stroke="url(#tg2)" strokeWidth="3" fill="none" strokeLinecap="round"/>
      <path d="M95 31 L97 38 L104 38 L98 42 L100 49 L95 45 L90 49 L92 42 L86 38 L93 38 Z" fill="white" opacity=".5"/>
      <rect x="148" y="64" width="32" height="24" rx="5" fill={theme.primary} opacity=".7"/>
      <rect x="146" y="62" width="36" height="7"  rx="3" fill={theme.secondary} opacity=".8"/>
      <path d="M148 70 Q138 70 138 76 Q138 82 148 82" stroke={theme.secondary} strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      <path d="M156 57 Q158 51 156 45" stroke={T.sub} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".4"/>
      <path d="M166 55 Q168 49 166 43" stroke={T.sub} strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".4"/>
      <line x1="0" y1="90" x2="190" y2="90" stroke={T.border} strokeWidth="1.5"/>
    </svg>
  );

  return (
    <div style={{ height:"100vh", display:"flex", flexDirection:"column", background:T.bg, color:T.text, transition:"background .3s,color .25s", position:"relative" }}>
      <style>{S}</style>

      {/* ══ NAVBAR ══ */}
      <div style={{ height:56, background:T.nav, borderBottom:"1px solid rgba(0,0,0,.15)", display:"flex", alignItems:"center", padding:"0 14px", gap:10, flexShrink:0, zIndex:20, boxShadow:"0 1px 8px rgba(0,0,0,.18)", transition:"background .3s" }}>
        <div style={{ width:34, height:34, borderRadius:9, background:"linear-gradient(135deg,"+theme.primary+","+theme.accent+")", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 2px 8px "+theme.primary+"66", flexShrink:0 }}>
          <Icon.Trophy c={theme.secondary} s={16}/>
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:14, fontWeight:700, letterSpacing:-.3, color:"rgba(255,255,255,.95)" }}>
            IPL Guru {teamKey!=="neutral" && <span style={{ fontSize:10, opacity:.7, fontWeight:500 }}>· {theme.name}</span>}
          </div>
          <div style={{ fontSize:10, color:"rgba(255,255,255,.6)" }}>Indian Premier League Expert</div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:3, background:"rgba(0,0,0,.2)", borderRadius:8, padding:3 }}>
          {([["chat","Chat",<Icon.Chat/>],["quiz","Quiz",<Icon.Quiz/>]] as any[]).map(([k,l,ic])=>(
            <button key={k} onClick={()=>setTab(k)} className="sc" style={{
              display:"flex", alignItems:"center", gap:4, padding:"5px 11px", borderRadius:6, border:"none",
              background:tab===k?"rgba(255,255,255,.95)":"transparent",
              color:tab===k?theme.primary:"rgba(255,255,255,.75)",
              fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"inherit", transition:"all .18s",
              boxShadow:tab===k?"0 1px 4px rgba(0,0,0,.15)":"none",
            }}>{ic}{l}</button>
          ))}
        </div>

        {/* Team picker button */}
        <button onClick={()=>setShowPicker(p=>!p)} style={{
          padding:"5px 11px", borderRadius:8, border:"1.5px solid rgba(255,255,255,.25)",
          background:showPicker?"rgba(255,255,255,.2)":"transparent",
          color:"rgba(255,255,255,.9)", fontSize:11, fontWeight:700,
          cursor:"pointer", fontFamily:"inherit", letterSpacing:.4, transition:"all .18s",
        }}>
          {teamKey==="neutral" ? "Pick team" : theme.abbr}
        </button>

        {messages.length>0 && tab==="chat" && (
          <button onClick={clear} className="sc" style={{ padding:"4px 10px", borderRadius:7, border:"1px solid rgba(255,255,255,.2)", background:"transparent", color:"rgba(255,255,255,.7)", fontSize:11, cursor:"pointer", fontFamily:"inherit" }}>
            Clear
          </button>
        )}

        <button onClick={()=>setDark(d=>!d)} style={{ width:32, height:32, borderRadius:8, border:"1px solid rgba(255,255,255,.2)", background:"rgba(255,255,255,.1)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"pointer", color:"rgba(255,255,255,.85)", flexShrink:0 }}>
          {dark?<Icon.Sun/>:<Icon.Moon/>}
        </button>
      </div>

      {/* ══ TEAM PICKER DROPDOWN ══ */}
      {showPicker && (
        <div style={{ position:"absolute", top:60, right:14, zIndex:50, background:dark?"#1E2230":"#fff", border:"1px solid "+T.border, borderRadius:14, padding:14, boxShadow:"0 8px 32px rgba(0,0,0,"+(dark?.5:.18)+")", animation:"fadeUp .2s ease-out", minWidth:280 }} onClick={e=>e.stopPropagation()}>
          <div style={{ fontSize:11, fontWeight:700, color:T.sub, letterSpacing:.8, textTransform:"uppercase", marginBottom:10 }}>Pick your team</div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:8 }}>
            {Object.entries(TEAM_THEMES).map(([key,t])=>(
              <button key={key} onClick={()=>{setTeamKey(key);setShowPicker(false);}} style={{
                padding:"7px 14px", borderRadius:40,
                border:teamKey===key?"2px solid "+t.primary:"1.5px solid "+T.border,
                background:teamKey===key?t.primary:T.card,
                color:teamKey===key?(t.name==="Chennai Super Kings"?"#000":"#fff"):T.text,
                fontSize:12, fontWeight:700, cursor:"pointer", fontFamily:"inherit",
                transition:"all .15s", boxShadow:teamKey===key?"0 2px 8px "+t.primary+"55":"none",
              }}>
                {key==="neutral"?"Default":t.abbr}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ══ BODY ══ */}
      <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }} onClick={()=>showPicker&&setShowPicker(false)}>

        {/* QUIZ TAB */}
        {tab==="quiz" && (
          <div style={{ flex:1, overflowY:"auto" }}>
            <div style={{ textAlign:"center", padding:"22px 16px 6px" }}>
              <h3 style={{ fontSize:18, fontWeight:700, color:T.text, marginBottom:4 }}>IPL Quiz</h3>
              <p style={{ fontSize:13, color:T.sub }}>10 questions. How well do you know the IPL?</p>
            </div>
            <QuizSection T={T} theme={theme}/>
          </div>
        )}

        {/* CHAT TAB */}
        {tab==="chat" && (
          <>
            <div style={{ flex:1, overflowY:"auto", padding:"20px 16px 0" }}>
              <div style={{ maxWidth:660, margin:"0 auto", display:"flex", flexDirection:"column" }}>

                {/* Empty state */}
                {messages.length===0 && (
                  <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:"58vh", gap:20, animation:"fadeUp .4s ease-out" }}>
                    <Illustration/>
                    <div style={{ textAlign:"center" }}>
                      <h2 style={{ fontSize:24, fontWeight:700, color:T.text, letterSpacing:-.5, marginBottom:6 }}>IPL Guru</h2>
                      <p style={{ fontSize:13, color:T.sub, maxWidth:380, lineHeight:1.65, marginBottom:4 }}>
                        Your expert companion for everything Indian Premier League — stats, history, records, and debates from 2008 to 2025.
                      </p>
                      <p style={{ fontSize:12, color:T.sub, fontStyle:"italic", opacity:.65 }}>Chai pe charcha — IPL style</p>
                    </div>
                    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:9, width:"100%", maxWidth:500 }}>
                      {STARTERS.map(s=>(
                        <button key={s.label} onClick={()=>send(s.label)} style={{
                          background:T.card, border:"1.5px solid "+T.border, borderRadius:11, padding:"13px 14px",
                          display:"flex", alignItems:"flex-start", gap:10, cursor:"pointer", textAlign:"left", transition:"all .18s",
                        }}
                          onMouseOver={e=>(e.currentTarget.style.borderColor=theme.primary)}
                          onMouseOut={e=>(e.currentTarget.style.borderColor=T.border)}
                        >
                          <span style={{ fontSize:16 }}>{s.icon}</span>
                          <span style={{ fontSize:13, fontWeight:500, lineHeight:1.45, color:T.text }}>{s.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Messages */}
                {messages.map((msg,i)=>(
                  <div key={i} style={{ marginBottom:10, animation:"fadeUp .25s ease-out" }}>
                    <div style={{ display:"flex", justifyContent:msg.role==="user"?"flex-end":"flex-start" }}>
                      {msg.role==="assistant" && (
                        <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,"+theme.primary+","+theme.accent+")", display:"flex", alignItems:"center", justifyContent:"center", marginRight:8, flexShrink:0, marginTop:3, boxShadow:"0 2px 6px rgba(0,0,0,.2)" }}>
                          <Icon.Trophy c={theme.secondary} s={12}/>
                        </div>
                      )}
                      <div style={{
                        maxWidth:"76%", padding:"10px 14px",
                        borderRadius:msg.role==="user"?"16px 16px 4px 16px":"16px 16px 16px 4px",
                        background:msg.role==="user"?T.mUser:T.mBot,
                        color:msg.role==="user"?"#fff":T.text,
                        fontSize:14, lineHeight:1.65,
                        boxShadow:"0 1px 8px rgba(0,0,0,"+(dark?.25:.07)+")",
                        border:msg.role==="assistant"?"1px solid "+T.mBdr:"none",
                        transition:"background .3s",
                      }}>
                        {msg.content}
                      </div>
                    </div>

                    {/* Ratings + DRS */}
                    {msg.role==="assistant" && (
                      <div style={{ display:"flex", alignItems:"center", gap:5, marginTop:6, paddingLeft:36 }}>
                        {RATINGS.map(r=>(
                          <button key={r.score} className="rc" title={r.title} onClick={()=>rate(i,r.score)} style={{
                            width:26, height:26, borderRadius:7,
                            border:ratings[i]===r.score?"2px solid "+r.color:"1.5px solid "+T.rBdr,
                            background:ratings[i]===r.score?r.color+"22":"transparent",
                            color:ratings[i]===r.score?r.color:T.sub,
                            fontSize:11, fontWeight:700, cursor:"pointer",
                            display:"flex", alignItems:"center", justifyContent:"center",
                            transition:"all .15s", fontFamily:"inherit",
                          }}>{r.label}</button>
                        ))}
                        <div style={{ width:1, height:14, background:T.rBdr, margin:"0 2px" }}/>
                        <button title="DRS — Challenge this take" onClick={()=>drs(msg.content)} style={{
                          padding:"3px 8px", borderRadius:7, border:"1.5px solid "+T.drsBdr,
                          background:T.drsBg, color:T.drsTxt, fontSize:11, fontWeight:700,
                          cursor:"pointer", fontFamily:"inherit", letterSpacing:.5, transition:"all .15s",
                        }}>DRS</button>
                      </div>
                    )}
                  </div>
                ))}

                {/* Follow-up chips */}
                {messages.length>0 && messages[messages.length-1].role==="assistant" && !loading && (
                  <div style={{ display:"flex", flexWrap:"wrap", gap:6, paddingLeft:36, marginBottom:12, animation:"chipIn .35s ease-out" }}>
                    {CHIPS.map((c,i)=>(
                      <button key={c.label} className="sc" onClick={()=>{const nm=[...messages,{role:"user",content:c.prompt}];setMessages(nm);callAPI(nm);}} style={{
                        padding:"4px 11px", borderRadius:40, border:"1.5px solid "+T.cBdr,
                        background:T.chip, color:T.cTxt, fontSize:12,
                        fontFamily:"inherit", fontWeight:500, cursor:"pointer", transition:"all .15s",
                        animation:"chipIn .3s ease-out "+(i*.05)+"s both",
                      }}>{c.label}</button>
                    ))}
                  </div>
                )}

                {/* Loading */}
                {loading && (
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12, animation:"fadeUp .25s ease-out" }}>
                    <div style={{ width:28, height:28, borderRadius:"50%", background:"linear-gradient(135deg,"+theme.primary+","+theme.accent+")", display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 2px 6px rgba(0,0,0,.2)" }}>
                      <Icon.Trophy c={theme.secondary} s={12}/>
                    </div>
                    <div style={{ background:T.mBot, border:"1px solid "+T.mBdr, borderRadius:"16px 16px 16px 4px", padding:"11px 14px", boxShadow:"0 1px 6px rgba(0,0,0,"+(dark?.25:.07)+")" }}>
                      <div style={{ display:"flex", gap:5 }}>
                        {[0,1,2].map(i=><div key={i} style={{ width:7, height:7, borderRadius:"50%", background:theme.secondary, animation:"bounce 1.2s ease-in-out "+(i*.2)+"s infinite" }}/>)}
                      </div>
                    </div>
                  </div>
                )}
                <div ref={bottomRef}/>
              </div>
            </div>

            {/* Input bar */}
            <div style={{ background:T.nav, borderTop:"1px solid rgba(0,0,0,.15)", padding:"11px 14px 14px", flexShrink:0, transition:"background .3s" }}>
              <div style={{ maxWidth:660, margin:"0 auto", display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ flex:1, display:"flex", alignItems:"center", background:T.inBg, border:"1.5px solid "+T.inBdr, borderRadius:12, padding:"0 14px", transition:"all .2s" }}>
                  <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()}
                    placeholder="Ask about IPL teams, players, records..."
                    style={{ flex:1, padding:"12px 0", fontSize:14, fontFamily:"inherit", border:"none", outline:"none", background:"transparent", color:T.text }}
                  />
                </div>
                <button onClick={toggleVoice} title={listening?"Stop":"Voice input"} style={{
                  width:42, height:42, borderRadius:10, border:"1px solid "+T.inBdr,
                  background:listening?"#EF4444":T.micBg,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  cursor:"pointer", color:listening?"#fff":T.micC, flexShrink:0, transition:"all .2s",
                  animation:listening?"micPulse 1.2s ease-in-out infinite":"none",
                }}>
                  <Icon.Mic a={listening}/>
                </button>
                <button className="sc" onClick={()=>send()} disabled={loading||!input.trim()} style={{
                  width:42, height:42, borderRadius:10, border:"none",
                  background:loading||!input.trim()?(dark?"#2A2D3A":"#C8CDD8"):theme.primary,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  cursor:loading||!input.trim()?"default":"pointer", flexShrink:0, transition:"background .18s",
                  boxShadow:loading||!input.trim()?"none":"0 3px 10px "+theme.primary+"55",
                  animation:sendAnim?"sendPop .35s ease-out":"none",
                }}>
                  <Icon.Send/>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
