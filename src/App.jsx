import { useState, useEffect } from "react";
import { SpeedInsights } from '@vercel/speed-insights/react';

const SK = "spt_v2";

const defaultData = {
  routine: [
    { id: 1, day: "Sunday", subject: "Algorithms", room: "301", time: "8:00 AM" },
    { id: 2, day: "Sunday", subject: "AI Lab", room: "Lab 2", time: "10:00 AM" },
    { id: 3, day: "Monday", subject: "TOC", room: "205", time: "9:00 AM" },
    { id: 4, day: "Tuesday", subject: "Software Engineering", room: "310", time: "11:00 AM" },
  ],
  uniCourses: [
    { id: 1, name: "Algorithms", credits: 3, status: "Ongoing" },
    { id: 2, name: "Theory of Computation", credits: 3, status: "Done" },
    { id: 3, name: "AI Lab", credits: 1.5, status: "Ongoing" },
    { id: 4, name: "Data Structures", credits: 3, status: "Done" },
    { id: 5, name: "Machine Learning", credits: 3, status: "Planned" },
    { id: 6, name: "Deep Learning", credits: 3, status: "Planned" },
  ],
  courses: [
    { id: 1, name: "Generative AI", progress: 40, status: "In Progress", notes: "DeepLearning.AI" },
    { id: 2, name: "Machine Learning A-Z", progress: 100, status: "Completed", notes: "Udemy" },
    { id: 3, name: "Deep Learning A-Z", progress: 100, status: "Completed", notes: "Udemy" },
  ],
  skills: ["Python", "C++", "Java OOP", "Machine Learning", "Deep Learning"],
  certificates: [
    { id: 1, name: "Machine Learning A-Z", issuer: "Udemy", date: "2024" },
    { id: 2, name: "Deep Learning A-Z", issuer: "Udemy", date: "2025" },
  ],
  upcoming: [
    { id: 1, name: "LangChain", priority: "High" },
    { id: 2, name: "Flutter", priority: "Medium" },
    { id: 3, name: "React Native", priority: "Low" },
  ],
};

const DAYS = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const STATUS_COLORS = {
  "Completed":   { bg:"#e1f5ee", color:"#0f6e56", border:"#5dcaa5" },
  "In Progress": { bg:"#eeedfe", color:"#534ab7", border:"#afa9ec" },
  "Not Started": { bg:"#f1efe8", color:"#5f5e5a", border:"#b4b2a9" },
};
const UNI_COLORS = {
  "Done":    { bg:"#e1f5ee", color:"#0f6e56", border:"#5dcaa5" },
  "Ongoing": { bg:"#eeedfe", color:"#534ab7", border:"#afa9ec" },
  "Planned": { bg:"#faeeda", color:"#854f0b", border:"#ef9f27" },
};
const PRI_COLORS = {
  "High":   { bg:"#faece7", color:"#993c1d", border:"#f0997b" },
  "Medium": { bg:"#faeeda", color:"#854f0b", border:"#ef9f27" },
  "Low":    { bg:"#e6f1fb", color:"#185fa5", border:"#85b7eb" },
};

const badge = (label, colors) => (
  <span style={{background:colors.bg,color:colors.color,border:`1px solid ${colors.border}`,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:500,whiteSpace:"nowrap"}}>{label}</span>
);

const Inp = ({value,onChange,placeholder,style={}}) => (
  <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
    style={{padding:"6px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:13,outline:"none",...style}}/>
);

const Sel = ({value,onChange,options}) => (
  <select value={value} onChange={e=>onChange(e.target.value)}
    style={{padding:"6px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:13,outline:"none"}}>
    {options.map(o=><option key={o} value={o}>{o}</option>)}
  </select>
);

const IBtn = ({onClick,danger,children}) => (
  <button onClick={onClick} style={{background:"none",border:"none",cursor:"pointer",color:danger?"var(--color-text-danger)":"var(--color-text-secondary)",fontSize:14,padding:"2px 6px",borderRadius:6}}>{children}</button>
);

function AddRow({fields,onAdd,btnLabel="+ Add"}) {
  const [vals,setVals] = useState(Object.fromEntries(fields.map(f=>[f.key,f.default||""])));
  const set = (k,v) => setVals(p=>({...p,[k]:v}));
  const handle = () => { if(!vals[fields[0].key].trim()) return; onAdd(vals); setVals(Object.fromEntries(fields.map(f=>[f.key,f.default||""]))); };
  return (
    <div style={{display:"flex",gap:8,flexWrap:"wrap",marginTop:12}}>
      {fields.map(f=>f.options
        ? <Sel key={f.key} value={vals[f.key]} onChange={v=>set(f.key,v)} options={f.options}/>
        : <Inp key={f.key} value={vals[f.key]} onChange={v=>set(f.key,v)} placeholder={f.placeholder} style={{flex:f.flex||"none",minWidth:f.minWidth||100}}/>
      )}
      <button onClick={handle} style={{padding:"6px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",color:"var(--color-text-primary)",cursor:"pointer",fontSize:13,fontWeight:500}}>{btnLabel}</button>
    </div>
  );
}

const TABS = [
  {key:"university", label:"University"},
  {key:"courses", label:"Courses"},
  {key:"skills", label:"Skills"},
  {key:"certificates", label:"Certificates"},
  {key:"upcoming", label:"Upcoming"},
];

export default function App() {
  const [data,setData] = useState(()=>{ try{const s=localStorage.getItem(SK); return s?JSON.parse(s):defaultData;}catch{return defaultData;} });
  const [tab,setTab] = useState("university");
  const [editCourse,setEditCourse] = useState(null);
  const [editRoutine,setEditRoutine] = useState(null);
  const [editUniCourse,setEditUniCourse] = useState(null);
  const [editUpcoming,setEditUpcoming] = useState(null);

  const save = d => { setData(d); try{localStorage.setItem(SK,JSON.stringify(d));}catch{} };

  const totalC = data.courses.length;
  const done = data.courses.filter(c=>c.status==="Completed").length;
  const avg = totalC ? Math.round(data.courses.reduce((a,c)=>a+c.progress,0)/totalC) : 0;

  const groupedRoutine = DAYS.reduce((acc,d)=>{ acc[d]=data.routine.filter(r=>r.day===d); return acc; },{});

  return (
    <div style={{fontFamily:"var(--font-sans)",color:"var(--color-text-primary)",padding:"0 0 2rem"}}>
      <h2 className="sr-only">Study Progress Tracker — university routine, courses, skills, certificates, and upcoming learning goals</h2>

      {/* Hero */}
      <div style={{textAlign:"center",padding:"1.75rem 1rem 1.25rem",borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:"1.25rem"}}>
        <h1 style={{fontSize:22,fontWeight:500,margin:"0 0 4px"}}>Study progress tracker</h1>
        <p style={{fontSize:13,color:"var(--color-text-secondary)",margin:0}}>Track what you learn. Own your progress.</p>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:"1.25rem"}}>
        {[{label:"Total courses",value:totalC},{label:"Completed",value:done},{label:"Avg progress",value:`${avg}%`}].map(s=>(
          <div key={s.label} style={{background:"var(--color-background-secondary)",borderRadius:8,padding:"10px 14px"}}>
            <p style={{fontSize:11,color:"var(--color-text-secondary)",margin:"0 0 2px"}}>{s.label}</p>
            <p style={{fontSize:20,fontWeight:500,margin:0}}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Overall bar */}
      <div style={{marginBottom:"1.25rem"}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
          <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>Overall completion</span>
          <span style={{fontSize:12,fontWeight:500}}>{avg}%</span>
        </div>
        <div style={{height:7,borderRadius:8,background:"var(--color-background-secondary)",overflow:"hidden"}}>
          <div style={{height:"100%",width:`${avg}%`,background:"#7f77dd",borderRadius:8,transition:"width 0.4s"}}/>
        </div>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",gap:2,marginBottom:"1.5rem",borderBottom:"0.5px solid var(--color-border-tertiary)",overflowX:"auto"}}>
        {TABS.map(t=>(
          <button key={t.key} onClick={()=>setTab(t.key)} style={{padding:"8px 14px",border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:tab===t.key?500:400,color:tab===t.key?"var(--color-text-primary)":"var(--color-text-secondary)",borderBottom:tab===t.key?"2px solid #7f77dd":"2px solid transparent",borderRadius:0,whiteSpace:"nowrap"}}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── UNIVERSITY ── */}
      {tab==="university" && (
        <div>
          {/* Class Routine */}
          <div style={{marginBottom:"2rem"}}>
            <h2 style={{fontSize:15,fontWeight:500,marginBottom:"1rem",paddingBottom:6,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>Class routine</h2>
            {DAYS.map(day => groupedRoutine[day].length===0 ? null : (
              <div key={day} style={{marginBottom:16}}>
                <div style={{display:"flex",alignItems:"center",gap:10,margin:"0 0 8px"}}>
                  <span style={{fontSize:13,fontWeight:500,color:"var(--color-text-primary)"}}>{day}</span>
                  <div style={{flex:1,height:"0.5px",background:"var(--color-border-tertiary)"}}/>
                </div>
                {groupedRoutine[day].map(r=>(
                  <div key={r.id} style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:10,padding:"10px 14px",marginBottom:6}}>
                    {editRoutine===r.id ? (
                      <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                        <Inp value={r.subject} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,subject:v}:x)})} placeholder="Subject" style={{flex:1}}/>
                        <Inp value={r.room} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,room:v}:x)})} placeholder="Room" style={{width:80}}/>
                        <Inp value={r.time} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,time:v}:x)})} placeholder="Time" style={{width:90}}/>
                        <Sel value={r.day} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,day:v}:x)})} options={DAYS}/>
                        <button onClick={()=>setEditRoutine(null)} style={{padding:"4px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:12}}>Done</button>
                      </div>
                    ) : (
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div style={{display:"flex",gap:12,alignItems:"center"}}>
                          <span style={{fontSize:13,fontWeight:500}}>{r.subject}</span>
                          <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>{r.time}</span>
                          <span style={{background:"#eeedfe",color:"#534ab7",border:"1px solid #afa9ec",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:500}}>Room {r.room}</span>
                        </div>
                        <div>
                          <IBtn onClick={()=>setEditRoutine(r.id)}>✎</IBtn>
                          <IBtn danger onClick={()=>save({...data,routine:data.routine.filter(x=>x.id!==r.id)})}>✕</IBtn>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ))}
            <AddRow
              fields={[
                {key:"subject",placeholder:"Subject",flex:1},
                {key:"room",placeholder:"Room no.",minWidth:80},
                {key:"time",placeholder:"Time",minWidth:90},
                {key:"day",options:DAYS,default:"Sunday"},
              ]}
              onAdd={v=>save({...data,routine:[...data.routine,{id:Date.now(),...v}]})}
            />
          </div>

          {/* University Courses */}
          <div style={{borderTop:"2px solid var(--color-border-secondary)",paddingTop:"1.5rem",marginTop:"0.5rem"}}>
            <h2 style={{fontSize:15,fontWeight:500,marginBottom:"1rem",paddingBottom:6,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>University courses</h2>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:10}}>
              {["Done","Ongoing","Planned"].map(s=>(
                <div key={s} style={{background:"var(--color-background-secondary)",borderRadius:8,padding:"8px 12px",textAlign:"center"}}>
                  <p style={{fontSize:11,color:"var(--color-text-secondary)",margin:"0 0 2px"}}>{s}</p>
                  <p style={{fontSize:18,fontWeight:500,margin:0}}>{data.uniCourses.filter(c=>c.status===s).length}</p>
                </div>
              ))}
            </div>
            {data.uniCourses.map(c=>(
              <div key={c.id} style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:10,padding:"10px 14px",marginBottom:6}}>
                {editUniCourse===c.id ? (
                  <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                    <Inp value={c.name} onChange={v=>save({...data,uniCourses:data.uniCourses.map(x=>x.id===c.id?{...x,name:v}:x)})} placeholder="Course name" style={{flex:1}}/>
                    <Inp value={String(c.credits)} onChange={v=>save({...data,uniCourses:data.uniCourses.map(x=>x.id===c.id?{...x,credits:parseFloat(v)||0}:x)})} placeholder="Credits" style={{width:70}}/>
                    <Sel value={c.status} onChange={v=>save({...data,uniCourses:data.uniCourses.map(x=>x.id===c.id?{...x,status:v}:x)})} options={["Done","Ongoing","Planned"]}/>
                    <button onClick={()=>setEditUniCourse(null)} style={{padding:"4px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:12}}>Done</button>
                  </div>
                ) : (
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",gap:10,alignItems:"center"}}>
                      <span style={{fontSize:13,fontWeight:500}}>{c.name}</span>
                      <span style={{fontSize:11,color:"var(--color-text-secondary)"}}>{c.credits} cr</span>
                      {badge(c.status, UNI_COLORS[c.status])}
                    </div>
                    <div>
                      <IBtn onClick={()=>setEditUniCourse(c.id)}>✎</IBtn>
                      <IBtn danger onClick={()=>save({...data,uniCourses:data.uniCourses.filter(x=>x.id!==c.id)})}>✕</IBtn>
                    </div>
                  </div>
                )}
              </div>
            ))}
            <AddRow
              fields={[
                {key:"name",placeholder:"Course name",flex:1},
                {key:"credits",placeholder:"Credits",minWidth:70},
                {key:"status",options:["Done","Ongoing","Planned"],default:"Planned"},
              ]}
              onAdd={v=>save({...data,uniCourses:[...data.uniCourses,{id:Date.now(),name:v.name,credits:parseFloat(v.credits)||3,status:v.status}]})}
            />
          </div>
        </div>
      )}

      {/* ── SELF-LEARNING COURSES ── */}
      {tab==="courses" && (
        <div>
          <h2 style={{fontSize:15,fontWeight:500,marginBottom:"1rem",paddingBottom:6,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>Self-learning courses</h2>
          {data.courses.map(c=>(
            <div key={c.id} style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"12px 16px",marginBottom:10}}>
              {editCourse===c.id ? (
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <Inp value={c.name} onChange={v=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,name:v}:x)})} placeholder="Course name" style={{width:"100%"}}/>
                  <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                    <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>Progress: {c.progress}%</span>
                    <input type="range" min={0} max={100} value={c.progress} step={1}
                      onChange={e=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,progress:+e.target.value,status:+e.target.value===100?"Completed":+e.target.value===0?"Not Started":"In Progress"}:x)})}
                      style={{flex:1,minWidth:80}}/>
                  </div>
                  <Sel value={c.status} onChange={v=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,status:v}:x)})} options={["Not Started","In Progress","Completed"]}/>
                  <Inp value={c.notes} onChange={v=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,notes:v}:x)})} placeholder="Notes" style={{width:"100%"}}/>
                  <button onClick={()=>setEditCourse(null)} style={{alignSelf:"flex-start",padding:"4px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:12}}>Done</button>
                </div>
              ) : (
                <>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                    <div>
                      <p style={{fontWeight:500,fontSize:14,margin:"0 0 3px"}}>{c.name}</p>
                      {c.notes&&<p style={{fontSize:12,color:"var(--color-text-secondary)",margin:0}}>{c.notes}</p>}
                    </div>
                    <div style={{display:"flex",gap:4,alignItems:"center"}}>
                      {badge(c.status, STATUS_COLORS[c.status])}
                      <IBtn onClick={()=>setEditCourse(c.id)}>✎</IBtn>
                      <IBtn danger onClick={()=>save({...data,courses:data.courses.filter(x=>x.id!==c.id)})}>✕</IBtn>
                    </div>
                  </div>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <div style={{flex:1,height:6,borderRadius:6,background:"var(--color-background-secondary)",overflow:"hidden"}}>
                      <div style={{height:"100%",width:`${c.progress}%`,background:c.status==="Completed"?"#1d9e75":"#7f77dd",borderRadius:6}}/>
                    </div>
                    <span style={{fontSize:12,fontWeight:500,minWidth:32}}>{c.progress}%</span>
                  </div>
                </>
              )}
            </div>
          ))}
          <AddRow
            fields={[
              {key:"name",placeholder:"Course name",flex:1},
              {key:"status",options:["Not Started","In Progress","Completed"],default:"Not Started"},
              {key:"notes",placeholder:"Notes (optional)",minWidth:130},
            ]}
            onAdd={v=>save({...data,courses:[...data.courses,{id:Date.now(),name:v.name,progress:v.status==="Completed"?100:0,status:v.status,notes:v.notes}]})}
          />
        </div>
      )}

      {/* ── SKILLS ── */}
      {tab==="skills" && (
        <div>
          <h2 style={{fontSize:15,fontWeight:500,marginBottom:"1rem",paddingBottom:6,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>Current skills</h2>
          <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:12}}>
            {data.skills.map((s,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:6,background:"#eeedfe",border:"1px solid #afa9ec",borderRadius:20,padding:"4px 12px"}}>
                <span style={{fontSize:13,color:"#534ab7",fontWeight:500}}>{s}</span>
                <button onClick={()=>save({...data,skills:data.skills.filter((_,j)=>j!==i)})} style={{background:"none",border:"none",cursor:"pointer",color:"#534ab7",fontSize:14,padding:0,lineHeight:1}}>✕</button>
              </div>
            ))}
          </div>
          <AddRow fields={[{key:"skill",placeholder:"Add a skill...",flex:1}]} onAdd={v=>{if(!data.skills.includes(v.skill.trim()))save({...data,skills:[...data.skills,v.skill.trim()]});}}/>
        </div>
      )}

      {/* ── CERTIFICATES ── */}
      {tab==="certificates" && (
        <div>
          <h2 style={{fontSize:15,fontWeight:500,marginBottom:"1rem",paddingBottom:6,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>Certificates</h2>
          {data.certificates.map(c=>(
            <div key={c.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"12px 16px",marginBottom:8}}>
              <div>
                <p style={{fontWeight:500,fontSize:14,margin:"0 0 2px"}}>{c.name}</p>
                <p style={{fontSize:12,color:"var(--color-text-secondary)",margin:0}}>{c.issuer} · {c.date}</p>
              </div>
              <IBtn danger onClick={()=>save({...data,certificates:data.certificates.filter(x=>x.id!==c.id)})}>✕</IBtn>
            </div>
          ))}
          <AddRow
            fields={[
              {key:"name",placeholder:"Certificate name",flex:1},
              {key:"issuer",placeholder:"Issuer",minWidth:110},
              {key:"date",placeholder:"Year",minWidth:65},
            ]}
            onAdd={v=>save({...data,certificates:[...data.certificates,{id:Date.now(),...v}]})}
          />
        </div>
      )}

      {/* ── UPCOMING ── */}
      {tab==="upcoming" && (
        <div>
          <h2 style={{fontSize:15,fontWeight:500,marginBottom:"1rem",paddingBottom:6,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>Upcoming skills</h2>
          {data.upcoming.map(u=>(
            <div key={u.id} style={{background:"var(--color-background-primary)",border:"1.5px dashed var(--color-border-secondary)",borderRadius:12,padding:"12px 16px",marginBottom:8}}>
              {editUpcoming===u.id ? (
                <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center"}}>
                  <Inp value={u.name} onChange={v=>save({...data,upcoming:data.upcoming.map(x=>x.id===u.id?{...x,name:v}:x)})} placeholder="Skill name" style={{flex:1}}/>
                  <Sel value={u.priority} onChange={v=>save({...data,upcoming:data.upcoming.map(x=>x.id===u.id?{...x,priority:v}:x)})} options={["High","Medium","Low"]}/>
                  <button onClick={()=>setEditUpcoming(null)} style={{padding:"6px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:12}}>Done</button>
                </div>
              ) : (
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10}}>
                    <span style={{fontSize:13,fontWeight:500}}>{u.name}</span>
                    {badge(u.priority, PRI_COLORS[u.priority])}
                  </div>
                  <div>
                    <IBtn onClick={()=>setEditUpcoming(u.id)}>✎</IBtn>
                    <IBtn danger onClick={()=>save({...data,upcoming:data.upcoming.filter(x=>x.id!==u.id)})}>✕</IBtn>
                  </div>
                </div>
              )}
            </div>
          ))}
          <AddRow
            fields={[
              {key:"name",placeholder:"Skill to learn...",flex:1},
              {key:"priority",options:["High","Medium","Low"],default:"Medium"},
            ]}
            onAdd={v=>save({...data,upcoming:[...data.upcoming,{id:Date.now(),...v}]})}
          />
        </div>
      )}
      <SpeedInsights />
    </div>
  );
}