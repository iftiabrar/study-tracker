import { useState, useEffect } from "react";
import { SpeedInsights } from '@vercel/speed-insights/react';

const SK = "spt_v5";
const CURR_SK = "aiub_cse_unlock_v2";
const CURR_MK = "aiub_cse_major_v2";

/* ══════════════════════════════════════════════════════════════
   SKILL MODEL
   A skill has a level 0–4 and holds "evidence" — the courses and
   certificates that back it up. Planned skills are just level 0.
   ══════════════════════════════════════════════════════════════ */
const LEVELS = [
  { label:"Planned",    color:"#75736c", bg:"#f1efe8", border:"#c7c5be", dot:"#b4b2a9" },
  { label:"Exploring",  color:"#185fa5", bg:"#e6f1fb", border:"#85b7eb", dot:"#4a92d9" },
  { label:"Learning",   color:"#534ab7", bg:"#eeedfe", border:"#afa9ec", dot:"#7f77dd" },
  { label:"Practicing", color:"#854f0b", bg:"#faeeda", border:"#ef9f27", dot:"#e8901b" },
  { label:"Fluent",     color:"#0f6e56", bg:"#e1f5ee", border:"#5dcaa5", dot:"#1d9e75" },
];

const defaultData = {
  routine: [
    { id: 1, day: "Sunday",    code: "CSC2211", time: "8:00 - 10:00",  room: "7413",  kind: "lecture" },
    { id: 2, day: "Tuesday",   code: "CSC2211", time: "10:20 - 12:40", room: "4201",  kind: "lab" },
    { id: 3, day: "Monday",    code: "CSC3113", time: "11:20 - 12:50", room: "DN205", kind: "lecture" },
    { id: 4, day: "Wednesday", code: "CSC3113", time: "11:20 - 12:50", room: "DN205", kind: "lecture" },
  ],
  skills: [
    { id:1, name:"Machine Learning", level:3, evidence:[
      { id:101, type:"course", name:"Machine Learning A-Z", source:"Udemy", progress:100 },
      { id:102, type:"cert",   name:"Machine Learning A-Z", source:"Udemy", year:"2024" },
    ]},
    { id:2, name:"Deep Learning", level:2, evidence:[
      { id:103, type:"course", name:"Deep Learning A-Z", source:"Udemy", progress:100 },
      { id:104, type:"cert",   name:"Deep Learning A-Z", source:"Udemy", year:"2025" },
    ]},
    { id:3, name:"Python", level:3, evidence:[] },
    { id:4, name:"C++", level:3, evidence:[] },
    { id:5, name:"Java OOP", level:2, evidence:[] },
    { id:6, name:"Generative AI", level:1, evidence:[
      { id:105, type:"course", name:"Generative AI", source:"DeepLearning.AI", progress:40 },
    ]},
    { id:7, name:"LangChain", level:0, evidence:[] },
    { id:8, name:"Flutter", level:0, evidence:[] },
    { id:9, name:"React Native", level:0, evidence:[] },
  ],
};

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const pad2 = (n) => String(n).padStart(2, "0");
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => String(a + i));

function parseRoom(v) {
  if (!v) return null;
  if (/^D[NSE]/.test(v)) {
    const wing = v.slice(0, 2);
    const rest = v.slice(2);
    return { building:"D", wing, floor: rest.slice(0, -2) || "", room: String(parseInt(rest.slice(-2), 10) || "") };
  }
  const rest = v.slice(1);
  return { building:"Annex", annex: v[0] || "1", floor: rest.slice(0, -2) || "", room: String(parseInt(rest.slice(-2), 10) || "") };
}

const Inp = ({value,onChange,placeholder,style={}}) => (
  <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
    style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14,outline:"none",width:"100%",boxSizing:"border-box",...style}}/>
);

const LabeledSel = ({label,value,onChange,options,display,placeholder}) => (
  <label style={{display:"flex",flexDirection:"column",gap:3}}>
    <span style={{fontSize:10.5,color:"var(--color-text-secondary)"}}>{label}</span>
    <select value={value} onChange={e=>onChange(e.target.value)}
      style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14,outline:"none",width:"100%",boxSizing:"border-box"}}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o=><option key={o} value={o}>{display?.[o] ?? o}</option>)}
    </select>
  </label>
);

const IBtn = ({onClick,danger,children}) => (
  <button onClick={onClick} style={{background:"none",border:"none",cursor:"pointer",color:danger?"#e24b4a":"var(--color-text-secondary)",fontSize:16,padding:"4px 8px",borderRadius:6,lineHeight:1}}>
    {children}
  </button>
);

const SectionTitle = ({children}) => (
  <h2 style={{fontSize:15,fontWeight:500,color:"var(--color-text-primary)",margin:"0 0 12px",paddingBottom:8,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>{children}</h2>
);

const Card = ({children}) => (
  <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
    {children}
  </div>
);

const TABS = [
  {key:"routine",    label:"Routine"},
  {key:"curriculum", label:"Curriculum"},
  {key:"skills",     label:"Skills"},
];

/* ── Class timing slots (AIUB regular class timing) ── */
const THEORY_SLOTS = {
  "Lecture (1.5 hour)": ["8:00 - 9:30","9:40 - 11:10","11:20 - 12:50","1:00 - 2:30","2:40 - 4:10","4:20 - 5:50"],
  "Lecture (2 hour)":   ["8:00 - 10:00","10:20 - 12:20","12:40 - 2:40","3:00 - 5:00"],
  "Lecture (1 hour)":   ["8:00 - 9:00","9:10 - 10:10","10:20 - 11:20","11:30 - 12:30","12:40 - 1:40","1:50 - 2:50"],
};
const LAB_SLOTS = {
  "Laboratory Class": ["8:00 - 10:20","10:20 - 12:40","12:40 - 3:00","3:00 - 5:20"],
};

/* ── Scheduling rules ──
   • 1 cr              → lab. 1 day/week, lab timing
   • 2 cr              → 1 day/week, 2-hour lecture
   • 3 cr (with lab)   → 2 days/week: 2-hour lecture + lab
   • 3 cr (no lab)     → 2 days/week: 1.5-hour lecture each day
   Valid day pairs for 3 cr: Sun+Tue, Sun+Thu, Mon+Wed, Mon+Thu
   Courses flagged noClass (Thesis, Internship) have no scheduled class.
*/
const LAB_BUNDLED = new Set([
  "CSC1205","CSC2108","CSC2211","CSC2210","CSC3112","CSC3217","COE3103","COE3206",
  "COE3205","CSC3214","CSC3215","CSC3216","CSC4118",
  "CSC4162","CSC4163","CSC4164","CSC4161","CSC4272","CSC4127","CSC4128","CSC4181",
  "COE4230","COE4126","COE4125","COE4233","EEE4241",
]);

const DAY_PAIRS = [
  { label:"Sunday & Tuesday",   days:["Sunday","Tuesday"] },
  { label:"Sunday & Thursday",  days:["Sunday","Thursday"] },
  { label:"Monday & Wednesday", days:["Monday","Wednesday"] },
  { label:"Monday & Thursday",  days:["Monday","Thursday"] },
];

/* ══════════════════════════════════════════════════════════════
   AIUB CSE CURRICULUM DATA
   ══════════════════════════════════════════════════════════════ */
const CORE = [
  { code:"MAT1102", name:"Differential Calculus & Co-ordinate Geometry", sem:1, cr:3, pre:[] },
  { code:"PHY1101", name:"Physics 1", sem:1, cr:3, pre:[] },
  { code:"PHY1102", name:"Physics 1 Lab", sem:1, cr:1, pre:[] },
  { code:"ENG1101", name:"English Reading Skills & Public Speaking", sem:1, cr:3, pre:[] },
  { code:"CSC1101", name:"Introduction to Computer Studies", sem:1, cr:1, pre:[] },
  { code:"CSC1103", name:"Introduction to Programming Lab", sem:1, cr:1, pre:[] },
  { code:"CSC1102", name:"Introduction to Programming", sem:1, cr:3, pre:[] },

  { code:"CSC1204", name:"Discrete Mathematics", sem:2, cr:3, pre:["MAT1102","CSC1102"] },
  { code:"MAT1205", name:"Integral Calculus & Ordinary Differential Equations", sem:2, cr:3, pre:["MAT1102"] },
  { code:"CSC1205", name:"Object Oriented Programming 1", sem:2, cr:3, pre:["CSC1102","CSC1103"] },
  { code:"PHY1203", name:"Physics 2", sem:2, cr:3, pre:["PHY1101"] },
  { code:"PHY1204", name:"Physics 2 Lab", sem:2, cr:1, pre:["PHY1102"] },
  { code:"ENG1202", name:"English Writing Skills & Communications", sem:2, cr:3, pre:["ENG1101"] },
  { code:"COE2101", name:"Introduction to Electrical Circuits", sem:2, cr:3, pre:["PHY1101"] },
  { code:"COE2102", name:"Introduction to Electrical Circuits Lab", sem:2, cr:1, pre:["PHY1102"] },

  { code:"CHEM1101", name:"Chemistry", sem:3, cr:3, pre:["PHY1203"] },
  { code:"MAT2101", name:"Complex Variable, Laplace & Z-Transformation", sem:3, cr:3, pre:["MAT1205"] },
  { code:"CSC2108", name:"Introduction to Database", sem:3, cr:3, pre:["CSC1205"] },
  { code:"EEE2104", name:"Electronic Devices Lab", sem:3, cr:1, pre:["COE2102"] },
  { code:"BBA1102", name:"Principles of Accounting", sem:3, cr:3, pre:["MAT1205"] },
  { code:"EEE2103", name:"Electronic Devices", sem:3, cr:3, pre:["COE2101"] },
  { code:"CSC2106", name:"Data Structure", sem:3, cr:3, pre:["CSC1204","CSC1205"] },
  { code:"CSC2107", name:"Data Structure Lab", sem:3, cr:1, pre:["CSC1204","CSC1205"] },
  { code:"BAE2101", name:"Computer Aided Design & Drafting", sem:3, cr:1, pre:[] },

  { code:"CSC2211", name:"Algorithms", sem:4, cr:3, pre:["CSC2106"] },
  { code:"MAT2202", name:"Matrices, Vectors, Fourier Analysis", sem:4, cr:3, pre:["MAT2101"] },
  { code:"CSC2210", name:"Object Oriented Programming 2", sem:4, cr:3, pre:["CSC2106","CSC2108"] },
  { code:"CSC2209", name:"Object Oriented Analysis and Design", sem:4, cr:3, pre:["CSC2108"] },
  { code:"BAS2101", name:"Bangladesh Studies", sem:4, cr:3, pre:["CSC1101"] },
  { code:"EEE3101", name:"Digital Logic and Circuits", sem:4, cr:3, pre:["EEE2103"] },
  { code:"EEE3102", name:"Digital Logic and Circuits Lab", sem:4, cr:1, pre:["EEE2104"] },
  { code:"MAT3103", name:"Computational Statistics and Probability", sem:4, cr:3, pre:["MAT2101"] },

  { code:"CSC3113", name:"Theory of Computation", sem:5, cr:3, pre:["CSC2211"] },
  { code:"ECO3150", name:"Principles of Economics", sem:5, cr:2, pre:["MAT3103"] },
  { code:"ENG2103", name:"Business Communication", sem:5, cr:3, pre:["BAS2101"] },
  { code:"MAT3101", name:"Numerical Methods for Science and Engineering", sem:5, cr:3, pre:["MAT2202"] },
  { code:"COE3103", name:"Data Communication", sem:5, cr:3, pre:["EEE3101","EEE3102"] },
  { code:"COE3104", name:"Microprocessor and Embedded Systems", sem:5, cr:3, pre:["EEE3101","EEE3102"] },
  { code:"CSC3112", name:"Software Engineering", sem:5, cr:3, pre:["CSC2209"] },

  { code:"CSC3217", name:"Artificial Intelligence and Expert System", sem:6, cr:3, pre:["CSC2211","MAT3103"] },
  { code:"COE3206", name:"Computer Networks", sem:6, cr:3, pre:["COE3103"] },
  { code:"COE3205", name:"Computer Organization and Architecture", sem:6, cr:3, pre:["COE3104"] },
  { code:"CSC3214", name:"Operating System", sem:6, cr:3, pre:["CSC2211","COE3104"] },
  { code:"CSC3215", name:"Web Technologies", sem:6, cr:3, pre:["CSC3112"] },
  { code:"EEE2216", name:"Engineering Ethics", sem:6, cr:2, pre:["CSC3112","COE3104"] },
  { code:"CSC3216", name:"Compiler Design", sem:6, cr:3, pre:["CSC3113"] },

  { code:"CSC4118", name:"Computer Graphics", sem:7, cr:3, pre:["CSC2211","MAT2202"] },
  { code:"MGT3202", name:"Engineering Management", sem:7, cr:3, pre:["EEE2216"] },
  { code:"CSC4197", name:"Research Methodology", sem:7, cr:3, pre:[], creditReq:100 },

  { code:"CSC4299", name:"Thesis", sem:8, cr:3, pre:["CSC4197"], noClass:true },
  { code:"CSC4296", name:"Internship", sem:8, cr:3, pre:[], creditReq:139, noClass:true },
];

const SEM_NOTES = {
  7: "+ 4 elective courses — pick from Major Electives below",
  8: "+ 1 elective course",
};

const MAJORS = {
  "Computational Theory": [
    { code:"CSC4125", name:"Computer Science Mathematics", cr:3, pre:["CSC2211","MAT3101"] },
    { code:"CSC4126", name:"Basic Graph Theory", cr:3, pre:["CSC2211"] },
    { code:"CSC4127", name:"Advanced Algorithm Techniques", cr:3, pre:["CSC3217"] },
    { code:"CSC4233", name:"Natural Language Processing", cr:3, pre:["CSC3217","CSC4162"] },
    { code:"CSC4128", name:"Linear Programming", cr:3, pre:["CSC3217","MAT3103"] },
    { code:"CSC4231", name:"Parallel Computing", cr:3, pre:["CSC3217"] },
    { code:"CSC4232", name:"Machine Learning", cr:3, pre:["CSC3217"] },
  ],
  "Software Engineering": [
    { code:"CSC4270", name:"Software Development Project Management", cr:3, pre:["CSC3112"] },
    { code:"CSC4160", name:"Software Requirement Engineering", cr:3, pre:["CSC3112"] },
    { code:"CSC4271", name:"Software Quality and Testing", cr:3, pre:["CSC3112"] },
    { code:"CSC4162", name:"Programming in Python", cr:3, pre:["CSC3215"] },
    { code:"CSC4274", name:"Virtual Reality Systems Design", cr:3, pre:["CSC2210"] },
    { code:"CSC4163", name:"Advanced Programming with Java", cr:3, pre:["CSC3215"] },
    { code:"CSC4164", name:"Advanced Programming with .NET", cr:3, pre:["CSC3215"] },
    { code:"CSC4161", name:"Advanced Programming in Web Technology", cr:3, pre:["CSC3215"] },
    { code:"CSC4272", name:"Mobile Application Development", cr:3, pre:["CSC3215"] },
    { code:"CSC4273", name:"Software Architecture and Design Patterns", cr:3, pre:["CSC3112"] },
  ],
  "Information Systems": [
    { code:"CSC4181", name:"Advance Database Management System", cr:3, pre:["CSC2108"] },
    { code:"MIS3101", name:"Management Information System", cr:3, pre:["CSC3112"] },
    { code:"MIS4011", name:"Enterprise Resource Planning", cr:3, pre:["MIS3101","CSC3112"] },
    { code:"CSC4285", name:"Data Warehouse and Data Mining", cr:3, pre:["CSC2211","MAT3103"] },
    { code:"CSC4182", name:"Human Computer Interaction", cr:3, pre:["CSC3217","CSC3215"] },
    { code:"MIS4014", name:"Business Intelligence and Decision Support Systems", cr:3, pre:[] },
    { code:"CSC4180", name:"Introduction to Data Science", cr:3, pre:[] },
    { code:"CSC4183", name:"Cyber Laws & Information Security", cr:3, pre:[] },
    { code:"MIS4007", name:"Digital Marketing", cr:3, pre:[] },
    { code:"MIS4012", name:"E-Commerce, E-Governance & E-Series", cr:3, pre:[] },
  ],
  "Computer Engineering": [
    { code:"BAE1201", name:"Basic Mechanical Engg.", cr:3, pre:["PHY1203"] },
    { code:"EEE2213", name:"Signals & Linear System", cr:3, pre:["MAT2202"] },
    { code:"EEE3103", name:"Digital Signal Processing", cr:3, pre:["EEE2213"] },
    { code:"EEE4217", name:"VLSI Circuit Design", cr:3, pre:["EEE3101","EEE3102"] },
    { code:"COE4128", name:"Digital System Design", cr:3, pre:["COE3205"] },
    { code:"COE4231", name:"Image Processing", cr:3, pre:["CSC4118","EEE2213"] },
    { code:"COE4129", name:"Multimedia Systems", cr:3, pre:["CSC3215"] },
    { code:"COE4230", name:"Simulation & Modeling", cr:3, pre:["CSC3217"] },
    { code:"COE4126", name:"Advanced Computer Networks", cr:3, pre:["COE3206"] },
    { code:"COE4234", name:"Computer Vision and Pattern Recognition", cr:3, pre:["CSC4118"] },
    { code:"COE4232", name:"Network Security", cr:3, pre:["COE3103"] },
    { code:"COE4125", name:"Advanced Operating System", cr:3, pre:["CSC3214"] },
    { code:"EEE4233", name:"Digital Design with System (Verilog, VHDL & FPGAs)", cr:3, pre:["EEE4217"] },
    { code:"COE4235", name:"Robotics Engineering", cr:3, pre:["CSC3217"] },
    { code:"EEE4209", name:"Telecommunications Engineering", cr:3, pre:["COE3103"] },
    { code:"COE4127", name:"Network Resource Management & Organization", cr:3, pre:["COE3103"] },
    { code:"COE4233", name:"Wireless Sensor Networks", cr:3, pre:["COE3103"] },
    { code:"EEE4241", name:"Industrial Electronics, Drives & Instrumentation", cr:3, pre:["EEE3101"] },
  ],
};

const AREAS = Object.keys(MAJORS);
const ALL_C = [...CORE, ...Object.values(MAJORS).flat()];
const byCode = Object.fromEntries(ALL_C.map(c => [c.code, c]));
const areaOf = Object.fromEntries(Object.entries(MAJORS).flatMap(([a, list]) => list.map(c => [c.code, a])));
const nameOf = (code) => byCode[code]?.name || code;
const earnedCreditsOf = (completed) => [...completed].reduce((a, code) => a + (byCode[code]?.cr || 0), 0);
const isAvail = (c, completed, earned) => !completed.has(c.code) && c.pre.every(p => completed.has(p)) && (c.creditReq ? earned >= c.creditReq : true);

/* ── Schedule helpers ── */
const hasBundledLab = (code) => LAB_BUNDLED.has(code);
const hasNoClass = (code) => !!byCode[code]?.noClass;
const isTwoDay = (code) => byCode[code]?.cr === 3 && !hasNoClass(code);
const isOneCredit = (code) => byCode[code]?.cr === 1;
const oneGroup = (label) => ({ [label]: THEORY_SLOTS[label] });

function slotsFor(code, kind) {
  if (kind === "lab") return LAB_SLOTS;
  const cr = byCode[code]?.cr;
  if (cr === 1) return LAB_SLOTS;              // every 1-credit course is a lab
  if (cr === 2) return oneGroup("Lecture (2 hour)");
  if (cr === 3) return hasBundledLab(code) ? oneGroup("Lecture (2 hour)") : oneGroup("Lecture (1.5 hour)");
  return THEORY_SLOTS;
}

function scheduleNote(code) {
  if (!code) return "";
  const cr = byCode[code]?.cr;
  if (cr === 3) return hasBundledLab(code)
    ? "3 credits · 2 days a week — 2-hour lecture + lab"
    : "3 credits · 2 days a week — 1.5-hour lecture each day";
  if (cr === 2) return "2 credits · 1 day a week — 2-hour lecture";
  if (cr === 1) return "1 credit lab · 1 day a week — lab timing";
  return "";
}

export default function App() {
  const [data,setData] = useState(()=>{ try{const s=localStorage.getItem(SK); return s?JSON.parse(s):defaultData;}catch{return defaultData;} });
  const [completed,setCompleted] = useState(()=>{ try{const s=localStorage.getItem(CURR_SK); return s?new Set(JSON.parse(s)):new Set();}catch{return new Set();} });
  const [declaredMajor,setDeclaredMajor] = useState(()=>{ try{return localStorage.getItem(CURR_MK)||null;}catch{return null;} });
  const [tab,setTab] = useState("routine");
  const [editRoutine,setEditRoutine] = useState(null);
  const [showAdd,setShowAdd] = useState(false);
  const [showCompleted,setShowCompleted] = useState(false);

  const save = d => { setData(d); try{localStorage.setItem(SK,JSON.stringify(d));}catch{} };

  const toggleCompleted = (code) => {
    if (!code) return;
    setCompleted(prev => {
      const s = new Set(prev);
      s.has(code) ? s.delete(code) : s.add(code);
      try { localStorage.setItem(CURR_SK, JSON.stringify([...s])); } catch {}
      return s;
    });
  };
  const declareMajor = (area) => { setDeclaredMajor(area); try { localStorage.setItem(CURR_MK, area); } catch {} };
  const clearMajor = () => { setDeclaredMajor(null); try { localStorage.removeItem(CURR_MK); } catch {} };
  const resetCurriculum = () => { setCompleted(new Set()); try { localStorage.removeItem(CURR_SK); } catch {} clearMajor(); };

  const earned = earnedCreditsOf(completed);
  const routineCodes = new Set(data.routine.map(r=>r.code));
  // Thesis / Internship (noClass) never appear in the routine picker
  const availableCourses = ALL_C.filter(c =>
    isAvail(c, completed, earned) && !routineCodes.has(c.code) && !c.noClass
  );

  const activeRoutine = data.routine.filter(r => !(r.code && completed.has(r.code)));
  const completedRoutine = data.routine.filter(r => r.code && completed.has(r.code));
  const completedCodes = [...new Set(completedRoutine.map(r=>r.code))];

  const removeCourse = (code) => save({...data, routine:data.routine.filter(x=>x.code!==code)});
  const handleTabChange = (t) => { setTab(t); setShowAdd(false); };

  return (
    <div style={{fontFamily:"var(--font-sans)",color:"var(--color-text-primary)",maxWidth:600,margin:"0 auto",padding:"0 0 5rem"}}>
      <h2 className="sr-only">Study Progress Tracker</h2>

      {/* Hero */}
      <div style={{textAlign:"center",padding:"1.5rem 1rem 1rem",borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:"1rem"}}>
        <h1 style={{fontSize:20,fontWeight:500,margin:"0 0 4px"}}>Study progress tracker</h1>
        <p style={{fontSize:13,color:"var(--color-text-secondary)",margin:0}}>Track what you learn. Own your progress.</p>
      </div>

      {/* Tabs */}
      <div style={{overflowX:"auto",borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:"1.25rem",WebkitOverflowScrolling:"touch"}}>
        <div style={{display:"flex",minWidth:"max-content",padding:"0 12px"}}>
          {TABS.map(t=>(
            <button key={t.key} onClick={()=>handleTabChange(t.key)}
              style={{padding:"10px 16px",border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:tab===t.key?500:400,color:tab===t.key?"var(--color-text-primary)":"var(--color-text-secondary)",borderBottom:tab===t.key?"2px solid #7f77dd":"2px solid transparent",borderRadius:0,whiteSpace:"nowrap"}}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{padding:"0 12px"}}>

        {/* ── ROUTINE ── */}
        {tab==="routine" && (
          <div>
            <SectionTitle>Class routine</SectionTitle>

            {showAdd
              ? <AddRoutineForm availableCourses={availableCourses}
                  onAdd={sessions=>{ const base=Date.now(); save({...data,routine:[...data.routine,...sessions.map((s,i)=>({id:base+i,...s}))]}); setShowAdd(false); }}
                  onCancel={()=>setShowAdd(false)}/>
              : <AnimatedButton onClick={()=>setShowAdd(true)} label="Add class" icon="+"/>}

            <div style={{height:22}}/>

            {activeRoutine.length===0 && (
              <p style={{fontSize:13,color:"var(--color-text-secondary)",marginBottom:12}}>No active classes right now.</p>
            )}
            {DAYS.map(day => {
              const items = activeRoutine.filter(r=>r.day===day);
              if (items.length===0) return null;
              return (
                <div key={day} style={{marginBottom:16}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                    <span style={{fontSize:13,fontWeight:500,color:"var(--color-text-primary)",whiteSpace:"nowrap"}}>{day}</span>
                    <div style={{flex:1,height:"0.5px",background:"var(--color-border-tertiary)"}}/>
                  </div>
                  {items.map(r=>{
                    const cname = byCode[r.code]?.name || r.code || "—";
                    const isLab = r.kind === "lab";
                    return (
                      <Card key={r.id}>
                        {editRoutine===r.id ? (
                          <div style={{display:"flex",flexDirection:"column",gap:10}}>
                            <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
                              <span style={{fontFamily:"var(--font-mono)",fontSize:10.5,color:"var(--color-text-secondary)",background:"var(--color-background-secondary)",borderRadius:4,padding:"1px 5px"}}>{r.code}</span>
                              <span style={{fontSize:13,fontWeight:500}}>{cname}</span>
                              {isLab && <span style={{fontSize:10,fontWeight:600,color:"#854f0b",background:"#faeeda",border:"1px solid #ef9f27",borderRadius:10,padding:"1px 7px"}}>LAB</span>}
                            </div>
                            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                              <LabeledSel label="Day" value={r.day} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,day:v}:x)})} options={DAYS}/>
                              <TimePicker label="Time" value={r.time} groups={slotsFor(r.code, r.kind)} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,time:v}:x)})}/>
                            </div>
                            <RoomPicker value={r.room} onChange={code=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,room:code}:x)})}/>
                            <button onClick={()=>setEditRoutine(null)} style={{padding:"8px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13}}>Done</button>
                          </div>
                        ) : (
                          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                            <div style={{display:"flex",alignItems:"center",gap:11,minWidth:0}}>
                              <button onClick={()=>toggleCompleted(r.code)} title="Mark course as done"
                                style={{width:20,height:20,borderRadius:6,flexShrink:0,background:"transparent",border:"1.5px solid #c7c5be",cursor:"pointer",padding:0}}/>
                              <div style={{minWidth:0}}>
                                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:4,flexWrap:"wrap"}}>
                                  <p style={{fontWeight:500,fontSize:14,margin:0}}>{cname}</p>
                                  {isLab && <span style={{fontSize:9.5,fontWeight:600,color:"#854f0b",background:"#faeeda",border:"1px solid #ef9f27",borderRadius:10,padding:"1px 6px"}}>LAB</span>}
                                </div>
                                <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                                  <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>{r.time || "no time set"}</span>
                                  <span style={{background:"#eeedfe",color:"#534ab7",border:"1px solid #afa9ec",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:500,fontFamily:"var(--font-mono)"}}>
                                    {r.room ? `Room ${r.room}` : "no room"}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <div style={{display:"flex",flexShrink:0}}>
                              <IBtn onClick={()=>setEditRoutine(r.id)}>✎</IBtn>
                              <IBtn danger onClick={()=>save({...data,routine:data.routine.filter(x=>x.id!==r.id)})}>✕</IBtn>
                            </div>
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              );
            })}

            {completedCodes.length>0 && (
              <div style={{marginTop:24}}>
                <button onClick={()=>setShowCompleted(v=>!v)}
                  style={{ width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderRadius: showCompleted ? "12px 12px 0 0" : 12, border:"1px solid #9fd9c3", background:"#e9f7f1", cursor:"pointer", fontSize:13, fontWeight:600, color:"#0f6e56", transition:"border-radius 0.2s" }}>
                  <span>✅ Completed classes ({completedCodes.length})</span>
                  <span style={{ display:"inline-block", transition:"transform 0.25s", transform: showCompleted ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
                </button>
                <div style={{ overflow:"hidden", maxHeight: showCompleted ? 3000 : 0, opacity: showCompleted ? 1 : 0, transition:"max-height 0.35s ease, opacity 0.25s ease" }}>
                  <div style={{ border:"1px solid #9fd9c3", borderTop:"none", borderRadius:"0 0 12px 12px", padding:"12px", background:"var(--color-background-primary)" }}>
                    {completedCodes.map(code=>{
                      const sessions = completedRoutine.filter(r=>r.code===code);
                      return (
                        <div key={code} style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:10,padding:"10px 12px",borderRadius:10,border:"0.5px solid var(--color-border-tertiary)",background:"var(--color-background-secondary)",marginBottom:8}}>
                          <div style={{minWidth:0}}>
                            <p style={{fontWeight:500,fontSize:13.5,margin:"0 0 3px",textDecoration:"line-through",color:"var(--color-text-secondary)"}}>{nameOf(code)}</p>
                            {sessions.map(s=>(
                              <p key={s.id} style={{fontSize:11.5,color:"var(--color-text-secondary)",margin:0}}>
                                {s.day} · {s.time}{s.kind==="lab" ? " · Lab" : ""} · <span style={{fontFamily:"var(--font-mono)"}}>Room {s.room}</span>
                              </p>
                            ))}
                          </div>
                          <div style={{display:"flex",alignItems:"center",gap:6,flexShrink:0}}>
                            <button onClick={()=>toggleCompleted(code)} title="Move back to routine"
                              style={{fontSize:11.5,fontWeight:500,background:"#7f77dd",color:"#fff",border:"none",borderRadius:7,padding:"6px 11px",cursor:"pointer",whiteSpace:"nowrap"}}>↺ Retake</button>
                            <button onClick={()=>removeCourse(code)} title="Remove from routine"
                              style={{fontSize:11.5,background:"none",border:"none",color:"#e24b4a",cursor:"pointer",textDecoration:"underline"}}>Delete</button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── CURRICULUM ── */}
        {tab==="curriculum" && (
          <CurriculumTab
            completed={completed}
            toggleCompleted={toggleCompleted}
            declaredMajor={declaredMajor}
            declareMajor={declareMajor}
            clearMajor={clearMajor}
            resetCurriculum={resetCurriculum}
          />
        )}

        {/* ── SKILLS ── */}
        {tab==="skills" && <SkillsTab data={data} save={save}/>}

      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   SKILLS TAB
   ══════════════════════════════════════════════════════════════ */
function SkillsTab({ data, save }) {
  const [filter, setFilter] = useState(null);
  const [open, setOpen] = useState(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");

  const skills = data.skills || [];
  const counts = LEVELS.map((_, i) => skills.filter(s => s.level === i).length);
  const shown = filter === null ? skills : skills.filter(s => s.level === filter);
  const sorted = [...shown].sort((a, b) => b.level - a.level || a.name.localeCompare(b.name));

  const setSkills = (list) => save({ ...data, skills: list });
  const update = (id, patch) => setSkills(skills.map(s => s.id === id ? { ...s, ...patch } : s));
  const remove = (id) => setSkills(skills.filter(s => s.id !== id));
  const addSkill = () => {
    if (!newName.trim()) return;
    setSkills([...skills, { id: Date.now(), name: newName.trim(), level: 0, evidence: [] }]);
    setNewName(""); setAdding(false);
  };
  const addEvidence = (skillId, ev) =>
    update(skillId, { evidence: [...(skills.find(s => s.id === skillId)?.evidence || []), { id: Date.now(), ...ev }] });
  const removeEvidence = (skillId, evId) =>
    update(skillId, { evidence: skills.find(s => s.id === skillId).evidence.filter(e => e.id !== evId) });

  return (
    <div>
      <SectionTitle>Skills</SectionTitle>

      {/* Level ladder — tap to filter */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:5, marginBottom:16 }}>
        {LEVELS.map((lv, i) => {
          const active = filter === i;
          return (
            <button key={i} onClick={() => setFilter(active ? null : i)}
              style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3, padding:"9px 2px 8px",
                borderRadius:10, cursor:"pointer",
                border: active ? `1.5px solid ${lv.border}` : "0.5px solid var(--color-border-tertiary)",
                background: active ? lv.bg : "var(--color-background-primary)",
                transition:"all 0.15s" }}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:lv.dot }}/>
              <span style={{ fontSize:17, fontWeight:500, lineHeight:1.1, color: active ? lv.color : "var(--color-text-primary)" }}>{counts[i]}</span>
              <span style={{ fontSize:9, color: active ? lv.color : "var(--color-text-secondary)", lineHeight:1.1 }}>{lv.label}</span>
            </button>
          );
        })}
      </div>

      {filter !== null && (
        <p style={{ fontSize:11.5, color:"var(--color-text-secondary)", margin:"-8px 0 12px" }}>
          Showing <strong>{LEVELS[filter].label}</strong> only · <button onClick={()=>setFilter(null)} style={{ background:"none", border:"none", color:"#7f77dd", cursor:"pointer", fontSize:11.5, padding:0, textDecoration:"underline" }}>clear</button>
        </p>
      )}

      {/* Add skill */}
      {adding ? (
        <div style={{ display:"flex", gap:8, marginBottom:14 }}>
          <Inp value={newName} onChange={setNewName} placeholder="Skill name…" style={{ flex:1 }}/>
          <button onClick={addSkill} style={{ padding:"8px 14px", borderRadius:8, border:"none", background:"#7f77dd", color:"#fff", cursor:"pointer", fontSize:13, fontWeight:500, whiteSpace:"nowrap" }}>Add</button>
          <button onClick={()=>{setAdding(false);setNewName("");}} style={{ padding:"8px 12px", borderRadius:8, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-secondary)", cursor:"pointer", fontSize:13 }}>✕</button>
        </div>
      ) : (
        <div style={{ marginBottom:14 }}>
          <AnimatedButton onClick={()=>setAdding(true)} label="Add skill" icon="+"/>
        </div>
      )}

      {/* Skill cards */}
      {sorted.length === 0 && (
        <p style={{ fontSize:13, color:"var(--color-text-secondary)" }}>Nothing here yet.</p>
      )}
      {sorted.map(s => {
        const lv = LEVELS[s.level];
        const expanded = open === s.id;
        const courses = s.evidence.filter(e => e.type === "course");
        const certs = s.evidence.filter(e => e.type === "cert");
        const planned = s.level === 0;
        return (
          <div key={s.id} style={{
            background:"var(--color-background-primary)",
            border: planned ? "1.5px dashed var(--color-border-secondary)" : "0.5px solid var(--color-border-tertiary)",
            borderLeft: planned ? "1.5px dashed var(--color-border-secondary)" : `3px solid ${lv.dot}`,
            borderRadius:12, padding:"12px 14px", marginBottom:8, transition:"all 0.2s" }}>

            {/* Header row */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
              <span style={{ fontSize:14.5, fontWeight:500, minWidth:0 }}>{s.name}</span>
              <span style={{ fontSize:10.5, fontWeight:600, color:lv.color, background:lv.bg, border:`1px solid ${lv.border}`, borderRadius:20, padding:"2px 9px", whiteSpace:"nowrap", flexShrink:0 }}>
                {lv.label}
              </span>
            </div>

            {/* Level meter — tap a node to set level */}
            <div style={{ display:"flex", alignItems:"center", margin:"12px 2px 10px" }}>
              {LEVELS.map((l, i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", flex: i===0 ? "0 0 auto" : 1 }}>
                  {i > 0 && (
                    <div style={{ flex:1, height:2, background: i <= s.level ? lv.dot : "var(--color-border-tertiary)", transition:"background 0.25s" }}/>
                  )}
                  <button onClick={() => update(s.id, { level: i })} title={l.label}
                    style={{ width:14, height:14, borderRadius:"50%", flexShrink:0, cursor:"pointer", padding:0,
                      background: i <= s.level ? lv.dot : "var(--color-background-primary)",
                      border: i <= s.level ? "none" : "1.5px solid var(--color-border-secondary)",
                      transform: i === s.level ? "scale(1.35)" : "scale(1)",
                      boxShadow: i === s.level ? `0 0 0 3px ${lv.bg}` : "none",
                      transition:"all 0.2s" }}/>
                </div>
              ))}
            </div>

            {/* Footer row */}
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", gap:8 }}>
              <button onClick={() => setOpen(expanded ? null : s.id)}
                style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", cursor:"pointer", padding:0, fontSize:11.5, color:"var(--color-text-secondary)" }}>
                <span>📘 {courses.length}</span>
                <span>·</span>
                <span>🏅 {certs.length}</span>
                <span style={{ display:"inline-block", transition:"transform 0.25s", transform: expanded ? "rotate(180deg)":"rotate(0deg)", color:"#7f77dd", marginLeft:2 }}>▾</span>
              </button>
              <IBtn danger onClick={() => remove(s.id)}>✕</IBtn>
            </div>

            {/* Evidence drawer */}
            <div style={{ overflow:"hidden", maxHeight: expanded ? 900 : 0, opacity: expanded ? 1 : 0, transition:"max-height 0.3s ease, opacity 0.25s ease" }}>
              <div style={{ marginTop:12, paddingTop:12, borderTop:"0.5px solid var(--color-border-tertiary)" }}>
                {s.evidence.length === 0 && (
                  <p style={{ fontSize:11.5, color:"var(--color-text-secondary)", margin:"0 0 10px" }}>No courses or certificates linked yet.</p>
                )}
                {s.evidence.map(e => (
                  <div key={e.id} style={{ display:"flex", alignItems:"center", gap:9, padding:"8px 10px", borderRadius:9, background:"var(--color-background-secondary)", marginBottom:6 }}>
                    <span style={{ fontSize:13, flexShrink:0 }}>{e.type === "course" ? "📘" : "🏅"}</span>
                    <div style={{ flex:1, minWidth:0 }}>
                      <p style={{ fontSize:12.5, fontWeight:500, margin:0 }}>{e.name}</p>
                      <p style={{ fontSize:10.5, color:"var(--color-text-secondary)", margin:"1px 0 0" }}>
                        {e.source}{e.type === "cert" && e.year ? ` · ${e.year}` : ""}
                      </p>
                      {e.type === "course" && (
                        <div style={{ display:"flex", alignItems:"center", gap:7, marginTop:5 }}>
                          <div style={{ flex:1, height:4, borderRadius:4, background:"var(--color-border-tertiary)", overflow:"hidden" }}>
                            <div style={{ height:"100%", width:`${e.progress||0}%`, background: e.progress>=100 ? "#1d9e75" : "#7f77dd", borderRadius:4, transition:"width 0.3s" }}/>
                          </div>
                          <span style={{ fontSize:10, color:"var(--color-text-secondary)", minWidth:26 }}>{e.progress||0}%</span>
                        </div>
                      )}
                    </div>
                    <IBtn danger onClick={() => removeEvidence(s.id, e.id)}>✕</IBtn>
                  </div>
                ))}
                <AddEvidenceForm onAdd={ev => addEvidence(s.id, ev)}/>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AddEvidenceForm({ onAdd }) {
  const [open, setOpen] = useState(false);
  const [type, setType] = useState("course");
  const [name, setName] = useState("");
  const [source, setSource] = useState("");
  const [extra, setExtra] = useState("");

  const submit = () => {
    if (!name.trim()) return;
    onAdd(type === "course"
      ? { type, name:name.trim(), source:source.trim(), progress: Math.min(100, Math.max(0, parseInt(extra,10) || 0)) }
      : { type, name:name.trim(), source:source.trim(), year: extra.trim() });
    setName(""); setSource(""); setExtra(""); setOpen(false);
  };

  if (!open) return (
    <button onClick={()=>setOpen(true)}
      style={{ width:"100%", padding:"8px", borderRadius:9, border:"1px dashed var(--color-border-secondary)", background:"none", color:"var(--color-text-secondary)", cursor:"pointer", fontSize:11.5, marginTop:2 }}>
      + Link a course or certificate
    </button>
  );

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:7, padding:"10px", borderRadius:9, border:"1px solid #cdc8f2", background:"var(--color-background-secondary)", marginTop:2 }}>
      <div style={{ display:"flex", gap:3, background:"var(--color-background-primary)", borderRadius:7, padding:2 }}>
        {[["course","📘 Course"],["cert","🏅 Certificate"]].map(([k,l])=>(
          <button key={k} onClick={()=>{setType(k);setExtra("");}}
            style={{ flex:1, padding:"5px", border:"none", borderRadius:5, cursor:"pointer", fontSize:11.5, fontWeight: type===k?600:400,
              background: type===k ? "#eeedfe" : "transparent", color: type===k ? "#534ab7" : "var(--color-text-secondary)" }}>
            {l}
          </button>
        ))}
      </div>
      <Inp value={name} onChange={setName} placeholder={type==="course" ? "Course name" : "Certificate name"} style={{ fontSize:13 }}/>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:7 }}>
        <Inp value={source} onChange={setSource} placeholder={type==="course" ? "Platform" : "Issuer"} style={{ fontSize:13 }}/>
        <Inp value={extra} onChange={setExtra} placeholder={type==="course" ? "Progress %" : "Year"} style={{ fontSize:13 }}/>
      </div>
      <div style={{ display:"flex", gap:7 }}>
        <button onClick={submit} style={{ flex:1, padding:"7px", borderRadius:7, border:"none", background:"#7f77dd", color:"#fff", cursor:"pointer", fontSize:12, fontWeight:500 }}>Link it</button>
        <button onClick={()=>setOpen(false)} style={{ padding:"7px 12px", borderRadius:7, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", cursor:"pointer", fontSize:12 }}>Cancel</button>
      </div>
    </div>
  );
}

/* ── Time picker ── */
function TimePicker({ value, onChange, groups, label }) {
  const allSlots = Object.values(groups).flat();
  const hasValue = value && allSlots.includes(value);
  return (
    <label style={{display:"flex",flexDirection:"column",gap:3}}>
      {label && <span style={{fontSize:10.5,color:"var(--color-text-secondary)"}}>{label}</span>}
      <select value={value} onChange={e=>onChange(e.target.value)}
        style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14,outline:"none",width:"100%",boxSizing:"border-box"}}>
        <option value="">Select time…</option>
        {value && !hasValue && <option value={value}>{value}</option>}
        {Object.entries(groups).map(([g, slots]) => (
          <optgroup key={g} label={g}>
            {slots.map(s => <option key={s} value={s}>{s}</option>)}
          </optgroup>
        ))}
      </select>
    </label>
  );
}

/* ── Room picker — emits a code only once floor + room are chosen ── */
function RoomPicker({ value, onChange, label="Room" }) {
  const init = parseRoom(value) || {};
  const [building, setBuilding] = useState(init.building || "Annex");
  const [annex, setAnnex] = useState(init.annex || "1");
  const [wing, setWing] = useState(init.wing || "DN");
  const [floor, setFloor] = useState(init.floor || "");
  const [room, setRoom] = useState(init.room || "");

  const complete = floor !== "" && room !== "";
  const code = !complete ? ""
    : building === "Annex" ? `${annex}${floor}${pad2(room)}`
    : `${wing}${floor}${pad2(room)}`;

  useEffect(() => { onChange(code); /* eslint-disable-next-line */ }, [code]);

  const changeBuilding = (b) => { setBuilding(b); setFloor(""); setRoom(""); };
  const floorOpts = building==="Annex" ? range(1,4) : range(1,10);
  const roomOpts  = building==="Annex" ? range(1,30) : range(1,15);

  return (
    <div style={{display:"flex",flexDirection:"column",gap:8,background:"var(--color-background-secondary)",borderRadius:10,padding:"10px 12px"}}>
      <span style={{fontSize:11,fontWeight:500,color:"var(--color-text-secondary)"}}>{label}</span>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <LabeledSel label="Building" value={building} onChange={changeBuilding} options={["Annex","D"]} display={{Annex:"Annex", D:"D Building"}}/>
        {building==="Annex"
          ? <LabeledSel label="Annex no." value={annex} onChange={setAnnex} options={range(1,9)}/>
          : <LabeledSel label="Wing" value={wing} onChange={setWing} options={["DN","DS","DE"]} display={{DN:"North (DN)",DS:"South (DS)",DE:"East (DE)"}}/>}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <LabeledSel label="Floor" value={floor} onChange={setFloor} options={floorOpts} placeholder="Select…"/>
        <LabeledSel label="Room" value={room} onChange={setRoom} options={roomOpts} placeholder="Select…"/>
      </div>
      <div style={{fontSize:12,color:"var(--color-text-secondary)"}}>
        {complete
          ? <>Room code: <strong style={{color:"var(--color-text-primary)",fontFamily:"var(--font-mono)"}}>{code}</strong></>
          : <span style={{color:"#a8734a"}}>Pick a floor and room to build the code</span>}
      </div>
    </div>
  );
}

/* ── Animated button ── */
function AnimatedButton({ onClick, label, icon="+" }) {
  const [h, setH] = useState(false);
  return (
    <button onClick={onClick} onMouseEnter={()=>setH(true)} onMouseLeave={()=>setH(false)}
      style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"center", gap:8, padding:"12px", borderRadius:10, border:"1px solid #b3adec", background: h?"#e2dffb":"#f3f2fd", color:"#4b43ad", cursor:"pointer", fontSize:13.5, fontWeight:600, transition:"background 0.2s, box-shadow 0.2s, transform 0.1s", boxShadow: h?"0 3px 10px rgba(127,119,221,0.25)":"0 1px 3px rgba(127,119,221,0.12)", transform: h?"translateY(-1px)":"translateY(0)" }}>
      <span style={{ fontSize:17, display:"inline-block", transition:"transform 0.2s", transform: h?"rotate(90deg)":"rotate(0deg)", lineHeight:1 }}>{icon}</span>
      {label}
    </button>
  );
}

/* ── Add class form ── */
function AddRoutineForm({ onAdd, onCancel, availableCourses }) {
  const [code, setCode] = useState(availableCourses[0]?.code || "");
  const [pairIdx, setPairIdx] = useState(0);
  const [day, setDay] = useState("Sunday");
  const [t1, setT1] = useState("");
  const [r1, setR1] = useState("");
  const [t2, setT2] = useState("");
  const [r2, setR2] = useState("");

  const twoDay = isTwoDay(code);
  const bundled = hasBundledLab(code);
  const kind2 = bundled ? "lab" : "lecture";
  const changeCode = (v) => { setCode(v); setT1(""); setT2(""); };

  if (availableCourses.length === 0) {
    return (
      <div style={{padding:"14px", borderRadius:10, border:"1px solid var(--color-border-tertiary)", background:"var(--color-background-secondary)"}}>
        <p style={{fontSize:13, color:"var(--color-text-secondary)", margin:0}}>No courses available to add. Complete prerequisites in the Curriculum tab to unlock more.</p>
        <button onClick={onCancel} style={{marginTop:10, padding:"6px 12px", borderRadius:8, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-primary)", cursor:"pointer", fontSize:12}}>Close</button>
      </div>
    );
  }

  const canSubmit = !!code && (twoDay ? (t1 && r1 && t2 && r2) : (t1 && r1));

  const submit = () => {
    if (!canSubmit) return;
    if (twoDay) {
      const [d1, d2] = DAY_PAIRS[pairIdx].days;
      onAdd([
        { code, day:d1, time:t1, room:r1, kind:"lecture" },
        { code, day:d2, time:t2, room:r2, kind:kind2 },
      ]);
    } else {
      onAdd([{ code, day, time:t1, room:r1, kind: isOneCredit(code) ? "lab" : "lecture" }]);
    }
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:10,padding:"14px",borderRadius:12,border:"1px solid #cdc8f2",background:"var(--color-background-secondary)"}}>
      <label style={{display:"flex",flexDirection:"column",gap:3}}>
        <span style={{fontSize:10.5,color:"var(--color-text-secondary)"}}>Course (available only)</span>
        <select value={code} onChange={e=>changeCode(e.target.value)}
          style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14,outline:"none",width:"100%",boxSizing:"border-box"}}>
          {availableCourses.map(c=><option key={c.code} value={c.code}>{c.code} — {c.name}</option>)}
        </select>
      </label>

      {code && (
        <p style={{fontSize:11.5,color:"#4b43ad",background:"#f3f2fd",border:"1px solid #cdc8f2",borderRadius:8,padding:"7px 10px",margin:0}}>
          {scheduleNote(code)}
        </p>
      )}

      {twoDay ? (
        <>
          <LabeledSel label="Days" value={String(pairIdx)} onChange={v=>setPairIdx(+v)}
            options={DAY_PAIRS.map((_,i)=>String(i))}
            display={Object.fromEntries(DAY_PAIRS.map((p,i)=>[String(i), p.label]))}/>
          <div style={{borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:10}}>
            <p style={{fontSize:11.5,fontWeight:600,margin:"0 0 8px"}}>{DAY_PAIRS[pairIdx].days[0]} — Lecture</p>
            <TimePicker label="Time" value={t1} groups={slotsFor(code,"lecture")} onChange={setT1}/>
            <div style={{height:8}}/>
            <RoomPicker value={r1} onChange={setR1}/>
          </div>
          <div style={{borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:10}}>
            <p style={{fontSize:11.5,fontWeight:600,margin:"0 0 8px"}}>
              {DAY_PAIRS[pairIdx].days[1]} — {bundled ? "Lab" : "Lecture"}
            </p>
            <TimePicker label="Time" value={t2} groups={slotsFor(code,kind2)} onChange={setT2}/>
            <div style={{height:8}}/>
            <RoomPicker value={r2} onChange={setR2} label={bundled ? "Lab room" : "Room"}/>
          </div>
        </>
      ) : (
        <>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            <LabeledSel label="Day" value={day} onChange={setDay} options={DAYS}/>
            <TimePicker label="Time" value={t1} groups={slotsFor(code, isOneCredit(code)?"lab":"lecture")} onChange={setT1}/>
          </div>
          <RoomPicker value={r1} onChange={setR1}/>
        </>
      )}

      <div style={{display:"flex",gap:8}}>
        <button onClick={submit} disabled={!canSubmit}
          style={{flex:1,padding:"9px",borderRadius:8,border:"none",
            background: canSubmit ? "#7f77dd" : "var(--color-border-tertiary)",
            color: canSubmit ? "#fff" : "var(--color-text-secondary)",
            cursor: canSubmit ? "pointer" : "not-allowed", fontSize:13, fontWeight:500, transition:"background 0.2s"}}>
          {twoDay ? "Add both classes" : "Add class"}
        </button>
        <button onClick={onCancel} style={{padding:"9px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",cursor:"pointer",fontSize:13}}>Cancel</button>
      </div>
      {!canSubmit && (
        <p style={{fontSize:11,color:"var(--color-text-secondary)",margin:"-2px 0 0",textAlign:"center"}}>
          Pick a time and room{twoDay ? " for both days" : ""} to continue.
        </p>
      )}
      <SpeedInsights />
    </div>
  );
}

/* ── Curriculum tab ── */
function CurriculumTab({ completed, toggleCompleted, declaredMajor, declareMajor, clearMajor, resetCurriculum }) {
  const [view, setView] = useState("all");
  const [openLock, setOpenLock] = useState(null);
  const [showMajors, setShowMajors] = useState(false);
  const [majorsHover, setMajorsHover] = useState(false);
  const [showNext, setShowNext] = useState(false);
  const [highlight, setHighlight] = useState(null);

  useEffect(() => {
    if (!highlight) return;
    const el = document.getElementById(`course-${highlight}`);
    if (el) el.scrollIntoView({ behavior:"smooth", block:"center" });
    const t = setTimeout(() => setHighlight(null), 1800);
    return () => clearTimeout(t);
  }, [highlight]);

  const jumpTo = (code) => {
    setView("all");
    if (areaOf[code]) setShowMajors(true);
    setHighlight(code);
  };

  const earnedCredits = earnedCreditsOf(completed);
  const isAvailable = (c) => isAvail(c, completed, earnedCredits);
  const stateOf = (c) => completed.has(c.code) ? "done" : isAvailable(c) ? "ready" : "locked";
  const toggle = (code) => toggleCompleted(code);

  const areaCount = Object.fromEntries(AREAS.map(a => [a, MAJORS[a].filter(c => completed.has(c.code)).length]));
  const minorAreas = AREAS.filter(a => a !== declaredMajor && areaCount[a] >= 2);
  const availableAll = ALL_C.filter(isAvailable);
  const availableCore = CORE.filter(isAvailable);

  const CardRow = ({ c }) => {
    const st = stateOf(c);
    const style = {
      done:   { bg:"#e9f7f1", border:"#7fd0b3" },
      ready:  { bg:"#f0eefc", border:"#b3adec" },
      locked: { bg:"var(--color-background-primary)", border:"var(--color-border-tertiary)" },
    }[st];
    const locked = st === "locked";
    const hl = highlight === c.code;
    return (
      <div id={`course-${c.code}`} onClick={() => locked ? setOpenLock(openLock===c.code?null:c.code) : toggle(c.code)}
        style={{ background:style.bg, border:`0.5px solid ${hl ? "#7f77dd" : style.border}`, borderRadius:10, padding:"10px 12px", marginBottom:7, cursor:"pointer", opacity:locked?0.72:1, transition:"all 0.15s", boxShadow:hl?"0 0 0 2px #7f77dd":"none" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ width:18, height:18, borderRadius:5, flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background:st==="done"?"#1d9e75":"transparent", border:st==="done"?"none":`1.5px solid ${st==="ready"?"#7f77dd":"#c7c5be"}`, color:"#fff", fontSize:11 }}>
            {st==="done" ? "✓" : st==="locked" ? "🔒" : ""}
          </span>
          <div style={{ flex:1, minWidth:0 }}>
            <div style={{display:"flex",alignItems:"center",gap:6,flexWrap:"wrap"}}>
              <span style={{ fontFamily:"var(--font-mono)", fontSize:10.5, color:"var(--color-text-secondary)", background:"var(--color-background-secondary)", borderRadius:4, padding:"1px 5px" }}>{c.code}</span>
              {hasBundledLab(c.code) && <span style={{fontSize:9,fontWeight:600,color:"#854f0b",background:"#faeeda",borderRadius:8,padding:"1px 5px"}}>+LAB</span>}
              {c.noClass && <span style={{fontSize:9,fontWeight:600,color:"#5f5e5a",background:"#f1efe8",borderRadius:8,padding:"1px 5px"}}>NO CLASS</span>}
            </div>
            <span style={{ fontSize:13, fontWeight:st==="done"?400:500, textDecoration:st==="done"?"line-through":"none", color:st==="done"?"var(--color-text-secondary)":"var(--color-text-primary)", display:"block", marginTop:3 }}>
              {c.name}
            </span>
          </div>
          <span style={{ fontSize:11, color:"var(--color-text-secondary)", flexShrink:0 }}>{c.cr} cr</span>
          {st==="ready" && <span style={{ fontSize:10, fontWeight:500, color:"#4b43ad", background:"#e2dffb", borderRadius:12, padding:"2px 7px", whiteSpace:"nowrap", flexShrink:0 }}>Ready</span>}
        </div>
        {locked && openLock===c.code && (
          <div style={{ margin:"10px 0 2px", paddingLeft:28 }}>
            <p style={{ fontSize:11, color:"var(--color-text-secondary)", margin:"0 0 6px" }}>Complete these first (tap to jump):</p>
            <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
              {c.pre.filter(p => !completed.has(p)).map(p => (
                <button key={p} onClick={(e) => { e.stopPropagation(); jumpTo(p); }}
                  style={{ display:"flex", alignItems:"center", gap:6, background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-secondary)", borderRadius:8, padding:"5px 9px", cursor:"pointer", fontSize:11.5, color:"var(--color-text-primary)", textAlign:"left" }}>
                  <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--color-text-secondary)" }}>{p}</span>
                  <span>{nameOf(p)}</span>
                  <span style={{ color:"#7f77dd", fontWeight:600 }}>→</span>
                </button>
              ))}
              {c.creditReq && earnedCredits < c.creditReq && (
                <span style={{ background:"var(--color-background-secondary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:8, padding:"5px 9px", fontSize:11.5, color:"var(--color-text-secondary)" }}>
                  {c.creditReq} credits (you have {earnedCredits})
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div>
      <SectionTitle>Curriculum</SectionTitle>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:14 }}>
        {[
          { label:"Completed", value:completed.size },
          { label:"Credits", value:earnedCredits },
          { label:"Open now", value:availableCore.length },
        ].map(s => (
          <div key={s.label} style={{ background:"var(--color-background-secondary)", borderRadius:10, padding:"10px 12px", textAlign:"center" }}>
            <p style={{ fontSize:11, color:"var(--color-text-secondary)", margin:"0 0 2px" }}>{s.label}</p>
            <p style={{ fontSize:20, fontWeight:500, margin:0 }}>{s.value}</p>
          </div>
        ))}
      </div>

      <div style={{ marginBottom:16 }}>
        <button onClick={() => setShowNext(v=>!v)}
          style={{ width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px", borderRadius: showNext ? "12px 12px 0 0" : 12, border:"1px solid #cdc8f2", background:"#f3f2fd", cursor:"pointer", fontSize:13, fontWeight:600, color:"#4b43ad", transition:"border-radius 0.2s" }}>
          <span>✨ You can take next{availableAll.length ? ` (${availableAll.length})` : ""}</span>
          <span style={{ display:"inline-block", transition:"transform 0.25s", transform: showNext ? "rotate(180deg)" : "rotate(0deg)" }}>▾</span>
        </button>
        <div style={{ overflow:"hidden", maxHeight: showNext ? 2000 : 0, opacity: showNext ? 1 : 0, transition:"max-height 0.3s ease, opacity 0.25s ease" }}>
          <div style={{ background:"#f3f2fd", border:"1px solid #cdc8f2", borderTop:"none", borderRadius:"0 0 12px 12px", padding:"4px 16px 14px" }}>
            {availableAll.length===0 ? (
              <p style={{ fontSize:13, color:"var(--color-text-secondary)", margin:"10px 0 0" }}>Everything's either done or waiting on prerequisites.</p>
            ) : (
              <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginTop:10 }}>
                {availableAll.map(c => (
                  <button key={c.code} onClick={() => toggle(c.code)}
                    style={{ display:"flex", alignItems:"center", gap:6, background:"var(--color-background-primary)", border:"1px solid #b3adec", borderRadius:8, padding:"6px 10px", cursor:"pointer", fontSize:12, fontWeight:500, color:"var(--color-text-primary)", textAlign:"left" }}>
                    <span style={{ fontFamily:"var(--font-mono)", fontSize:10, color:"var(--color-text-secondary)" }}>{c.code}</span>
                    {c.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ display:"flex", gap:2, background:"var(--color-background-secondary)", borderRadius:8, padding:2 }}>
          {[["all","All"],["next","Available only"]].map(([k,l]) => (
            <button key={k} onClick={() => setView(k)}
              style={{ padding:"6px 12px", border:"none", borderRadius:6, cursor:"pointer", fontSize:12.5, fontWeight:view===k?500:400, background:view===k?"var(--color-background-primary)":"transparent", color:view===k?"var(--color-text-primary)":"var(--color-text-secondary)" }}>
              {l}
            </button>
          ))}
        </div>
        <button onClick={resetCurriculum} style={{ background:"none", border:"none", cursor:"pointer", fontSize:12.5, color:"var(--color-text-secondary)", textDecoration:"underline" }}>Reset</button>
      </div>

      <div style={{ display:"flex", gap:14, flexWrap:"wrap", marginBottom:16, fontSize:11.5, color:"var(--color-text-secondary)" }}>
        <span style={{ display:"flex", alignItems:"center", gap:5 }}><span style={{ width:10, height:10, borderRadius:3, background:"#1d9e75" }}/>Completed</span>
        <span style={{ display:"flex", alignItems:"center", gap:5 }}><span style={{ width:10, height:10, borderRadius:3, background:"#7f77dd" }}/>Ready</span>
        <span style={{ display:"flex", alignItems:"center", gap:5 }}><span style={{ width:10, height:10, borderRadius:3, background:"#c7c5be" }}/>Locked</span>
      </div>

      {[1,2,3,4,5,6,7,8].map(sem => {
        const list = CORE.filter(c => c.sem===sem && (view==="all" || isAvailable(c)));
        if (list.length===0 && !(view==="all" && SEM_NOTES[sem])) return null;
        const semDone = CORE.filter(c=>c.sem===sem).every(c=>completed.has(c.code));
        return (
          <div key={sem} style={{ marginBottom:20 }}>
            <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <span style={{ fontSize:13, fontWeight:600, color:"var(--color-text-primary)" }}>Semester {sem}</span>
              {semDone && <span style={{ fontSize:10, color:"#0f6e56", background:"#e1f5ee", borderRadius:10, padding:"1px 8px" }}>done</span>}
              <div style={{ flex:1, height:"0.5px", background:"var(--color-border-tertiary)" }}/>
            </div>
            {list.map(c => <CardRow key={c.code} c={c} />)}
            {view==="all" && SEM_NOTES[sem] && (
              <p style={{ fontSize:11.5, color:"var(--color-text-secondary)", fontStyle:"italic", margin:"2px 0 0", paddingLeft:2 }}>{SEM_NOTES[sem]}</p>
            )}
          </div>
        );
      })}

      <div style={{ background:"var(--color-background-secondary)", borderRadius:12, padding:"14px 16px", marginBottom:16, marginTop:8 }}>
        <p style={{ fontSize:13, fontWeight:600, margin:"0 0 4px" }}>🎓 Major & Minor</p>
        <p style={{ fontSize:11.5, color:"var(--color-text-secondary)", margin:"0 0 12px", lineHeight:1.5 }}>
          Finish <strong>3 electives</strong> from one area to declare it as your <strong>Major</strong>. <strong>2</strong> from another area count as your <strong>Minor</strong> automatically.
        </p>
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:12 }}>
          <span style={{ fontSize:12, background:declaredMajor?"#e2dffb":"var(--color-background-primary)", color:declaredMajor?"#4b43ad":"var(--color-text-secondary)", border:"1px solid #cdc8f2", borderRadius:8, padding:"4px 10px", fontWeight:500 }}>
            Major: {declaredMajor || "not declared"}
          </span>
          <span style={{ fontSize:12, background:minorAreas.length?"#e1f5ee":"var(--color-background-primary)", color:minorAreas.length?"#0f6e56":"var(--color-text-secondary)", border:"1px solid #9fd9c3", borderRadius:8, padding:"4px 10px", fontWeight:500 }}>
            Minor: {minorAreas.length ? minorAreas.join(", ") : "—"}
          </span>
        </div>
        {AREAS.map(area => {
          const n = areaCount[area];
          const isMajor = declaredMajor === area;
          const isMinor = !isMajor && n >= 2;
          const eligible = n >= 3;
          return (
            <div key={area} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", gap:10, padding:"8px 0", borderTop:"0.5px solid var(--color-border-tertiary)" }}>
              <div style={{ minWidth:0 }}>
                <p style={{ fontSize:12.5, fontWeight:500, margin:0 }}>{area}</p>
                <p style={{ fontSize:11, color:"var(--color-text-secondary)", margin:"2px 0 0" }}>{n} of {MAJORS[area].length} done</p>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
                {isMajor && <span style={{ fontSize:10.5, fontWeight:600, color:"#4b43ad", background:"#e2dffb", borderRadius:12, padding:"3px 9px" }}>MAJOR</span>}
                {!isMajor && isMinor && <span style={{ fontSize:10.5, fontWeight:600, color:"#0f6e56", background:"#e1f5ee", borderRadius:12, padding:"3px 9px" }}>MINOR</span>}
                {isMajor ? (
                  <button onClick={clearMajor} style={{ fontSize:11, background:"none", border:"none", color:"var(--color-text-secondary)", textDecoration:"underline", cursor:"pointer" }}>clear</button>
                ) : eligible ? (
                  <button onClick={() => declareMajor(area)} style={{ fontSize:11, fontWeight:500, background:"#7f77dd", color:"#fff", border:"none", borderRadius:7, padding:"5px 10px", cursor:"pointer" }}>Declare Major</button>
                ) : (
                  <span style={{ fontSize:11, color:"var(--color-text-secondary)" }}>{3 - n} more for major</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div>
        <button onClick={() => setShowMajors(!showMajors)}
          onMouseEnter={() => setMajorsHover(true)} onMouseLeave={() => setMajorsHover(false)}
          style={{ width:"100%", display:"flex", justifyContent:"space-between", alignItems:"center", gap:8, padding:"14px 16px", borderRadius:10, border:"1px solid #b3adec", background: majorsHover ? "#e2dffb" : "#f3f2fd", cursor:"pointer", fontSize:13.5, fontWeight:600, color:"#4b43ad", transition:"background 0.2s, box-shadow 0.2s, transform 0.1s", boxShadow: majorsHover ? "0 3px 10px rgba(127,119,221,0.25)" : "0 1px 3px rgba(127,119,221,0.12)", transform: majorsHover ? "translateY(-1px)" : "translateY(0)" }}>
          <span style={{ display:"flex", alignItems:"center", gap:9 }}>
            <span style={{ fontSize:15 }}>🎯</span>
            Major electives — pick your courses
          </span>
          <span style={{ display:"inline-block", transition:"transform 0.25s", transform: showMajors ? "rotate(180deg)" : "rotate(0deg)", color:"#7f77dd", fontSize:14 }}>▾</span>
        </button>
        <div style={{ overflow:"hidden", maxHeight: showMajors ? 6000 : 0, opacity: showMajors ? 1 : 0, transition:"max-height 0.4s ease, opacity 0.3s ease" }}>
          <div style={{ marginTop:14 }}>
            {AREAS.map(area => {
              const shown = MAJORS[area].filter(c => view==="all" || isAvailable(c));
              if (shown.length===0) return null;
              const n = areaCount[area];
              return (
                <div key={area} style={{ marginBottom:20 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                    <span style={{ fontSize:13, fontWeight:500, color:"#4b43ad" }}>{area}</span>
                    <span style={{ fontSize:10.5, color:"var(--color-text-secondary)" }}>{n} done</span>
                    <div style={{ flex:1, height:"0.5px", background:"var(--color-border-tertiary)" }}/>
                  </div>
                  {shown.map(c => <CardRow key={c.code} c={c} />)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}