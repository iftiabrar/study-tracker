import { useState } from "react";

const SK = "spt_v3";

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

const Badge = ({label, colors}) => (
  <span style={{background:colors.bg,color:colors.color,border:`1px solid ${colors.border}`,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:500,whiteSpace:"nowrap"}}>{label}</span>
);

const Inp = ({value,onChange,placeholder,style={}}) => (
  <input value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}
    style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14,outline:"none",width:"100%",boxSizing:"border-box",...style}}/>
);

const Sel = ({value,onChange,options}) => (
  <select value={value} onChange={e=>onChange(e.target.value)}
    style={{padding:"8px 10px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-primary)",color:"var(--color-text-primary)",fontSize:14,outline:"none",width:"100%",boxSizing:"border-box"}}>
    {options.map(o=><option key={o} value={o}>{o}</option>)}
  </select>
);

const IBtn = ({onClick,danger,children}) => (
  <button onClick={onClick} style={{background:"none",border:"none",cursor:"pointer",color:danger?"#e24b4a":"var(--color-text-secondary)",fontSize:16,padding:"4px 8px",borderRadius:6,lineHeight:1}}>
    {children}
  </button>
);

const SectionTitle = ({children}) => (
  <h2 style={{fontSize:15,fontWeight:500,color:"var(--color-text-primary)",margin:"0 0 12px",paddingBottom:8,borderBottom:"0.5px solid var(--color-border-tertiary)"}}>{children}</h2>
);

const Card = ({children, dashed=false}) => (
  <div style={{background:"var(--color-background-primary)",border:dashed?"1.5px dashed var(--color-border-secondary)":"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"12px 14px",marginBottom:8}}>
    {children}
  </div>
);

const AddBtn = ({onClick}) => (
  <button onClick={onClick} style={{padding:"8px 16px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",color:"var(--color-text-primary)",cursor:"pointer",fontSize:13,fontWeight:500,width:"100%",marginTop:10}}>+ Add</button>
);

const TABS = [
  {key:"routine",    label:"Routine"},
  {key:"unicourses", label:"Uni courses"},
  {key:"courses",    label:"Courses"},
  {key:"upcoming",   label:"Upcoming"},
  {key:"certificates",label:"Certificates"},
];

function AddRoutineForm({onAdd}) {
  const [v,setV] = useState({subject:"",room:"",time:"",day:"Sunday"});
  const s = (k,val) => setV(p=>({...p,[k]:val}));
  return (
    <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:10}}>
      <Inp value={v.subject} onChange={val=>s("subject",val)} placeholder="Subject"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <Inp value={v.room} onChange={val=>s("room",val)} placeholder="Room no."/>
        <Inp value={v.time} onChange={val=>s("time",val)} placeholder="Time"/>
      </div>
      <Sel value={v.day} onChange={val=>s("day",val)} options={DAYS}/>
      <AddBtn onClick={()=>{ if(!v.subject.trim()) return; onAdd(v); setV({subject:"",room:"",time:"",day:"Sunday"}); }}/>
    </div>
  );
}

function AddUniCourseForm({onAdd}) {
  const [v,setV] = useState({name:"",credits:"3",status:"Planned"});
  const s = (k,val) => setV(p=>({...p,[k]:val}));
  return (
    <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:10}}>
      <Inp value={v.name} onChange={val=>s("name",val)} placeholder="Course name"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <Inp value={v.credits} onChange={val=>s("credits",val)} placeholder="Credits"/>
        <Sel value={v.status} onChange={val=>s("status",val)} options={["Done","Ongoing","Planned"]}/>
      </div>
      <AddBtn onClick={()=>{ if(!v.name.trim()) return; onAdd(v); setV({name:"",credits:"3",status:"Planned"}); }}/>
    </div>
  );
}

function AddCourseForm({onAdd}) {
  const [v,setV] = useState({name:"",status:"Not Started",notes:""});
  const s = (k,val) => setV(p=>({...p,[k]:val}));
  return (
    <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:10}}>
      <Inp value={v.name} onChange={val=>s("name",val)} placeholder="Course name"/>
      <Sel value={v.status} onChange={val=>s("status",val)} options={["Not Started","In Progress","Completed"]}/>
      <Inp value={v.notes} onChange={val=>s("notes",val)} placeholder="Notes (optional)"/>
      <AddBtn onClick={()=>{ if(!v.name.trim()) return; onAdd(v); setV({name:"",status:"Not Started",notes:""}); }}/>
    </div>
  );
}

function AddUpcomingForm({onAdd}) {
  const [v,setV] = useState({name:"",priority:"Medium"});
  const s = (k,val) => setV(p=>({...p,[k]:val}));
  return (
    <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:10}}>
      <Inp value={v.name} onChange={val=>s("name",val)} placeholder="Skill to learn"/>
      <Sel value={v.priority} onChange={val=>s("priority",val)} options={["High","Medium","Low"]}/>
      <AddBtn onClick={()=>{ if(!v.name.trim()) return; onAdd(v); setV({name:"",priority:"Medium"}); }}/>
    </div>
  );
}

function AddCertForm({onAdd}) {
  const [v,setV] = useState({name:"",issuer:"",date:""});
  const s = (k,val) => setV(p=>({...p,[k]:val}));
  return (
    <div style={{display:"flex",flexDirection:"column",gap:8,marginTop:10}}>
      <Inp value={v.name} onChange={val=>s("name",val)} placeholder="Certificate name"/>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
        <Inp value={v.issuer} onChange={val=>s("issuer",val)} placeholder="Issuer"/>
        <Inp value={v.date} onChange={val=>s("date",val)} placeholder="Year"/>
      </div>
      <AddBtn onClick={()=>{ if(!v.name.trim()) return; onAdd(v); setV({name:"",issuer:"",date:""}); }}/>
    </div>
  );
}

export default function App() {
  const [data,setData] = useState(()=>{ try{const s=localStorage.getItem(SK); return s?JSON.parse(s):defaultData;}catch{return defaultData;} });
  const [tab,setTab] = useState("routine");
  const [editRoutine,setEditRoutine] = useState(null);
  const [editUniCourse,setEditUniCourse] = useState(null);
  const [editCourse,setEditCourse] = useState(null);
  const [editUpcoming,setEditUpcoming] = useState(null);
  const [showAdd,setShowAdd] = useState(false);

  const save = d => { setData(d); try{localStorage.setItem(SK,JSON.stringify(d));}catch{} };

  const totalC = data.courses.length;
  const done = data.courses.filter(c=>c.status==="Completed").length;
  const avg = totalC ? Math.round(data.courses.reduce((a,c)=>a+c.progress,0)/totalC) : 0;
  const groupedRoutine = DAYS.reduce((acc,d)=>{ acc[d]=data.routine.filter(r=>r.day===d); return acc; },{});

  const handleTabChange = (t) => { setTab(t); setShowAdd(false); };

  return (
    <div style={{fontFamily:"var(--font-sans)",color:"var(--color-text-primary)",maxWidth:600,margin:"0 auto",padding:"0 0 5rem"}}>
      <h2 className="sr-only">Study Progress Tracker</h2>

      {/* Hero */}
      <div style={{textAlign:"center",padding:"1.5rem 1rem 1rem",borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:"1rem"}}>
        <h1 style={{fontSize:20,fontWeight:500,margin:"0 0 4px"}}>Study progress tracker</h1>
        <p style={{fontSize:13,color:"var(--color-text-secondary)",margin:0}}>Track what you learn. Own your progress.</p>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,margin:"0 12px 12px"}}>
        {[{label:"Courses",value:totalC},{label:"Completed",value:done},{label:"Avg",value:`${avg}%`}].map(s=>(
          <div key={s.label} style={{background:"var(--color-background-secondary)",borderRadius:10,padding:"10px 12px",textAlign:"center"}}>
            <p style={{fontSize:11,color:"var(--color-text-secondary)",margin:"0 0 2px"}}>{s.label}</p>
            <p style={{fontSize:20,fontWeight:500,margin:0}}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div style={{margin:"0 12px 16px"}}>
        <div style={{height:6,borderRadius:6,background:"var(--color-background-secondary)",overflow:"hidden"}}>
          <div style={{height:"100%",width:`${avg}%`,background:"#7f77dd",borderRadius:6,transition:"width 0.4s"}}/>
        </div>
      </div>

      {/* Tabs — scrollable on mobile */}
      <div style={{overflowX:"auto",borderBottom:"0.5px solid var(--color-border-tertiary)",marginBottom:"1.25rem",WebkitOverflowScrolling:"touch"}}>
        <div style={{display:"flex",minWidth:"max-content",padding:"0 12px"}}>
          {TABS.map(t=>(
            <button key={t.key} onClick={()=>handleTabChange(t.key)}
              style={{padding:"10px 14px",border:"none",background:"none",cursor:"pointer",fontSize:13,fontWeight:tab===t.key?500:400,color:tab===t.key?"var(--color-text-primary)":"var(--color-text-secondary)",borderBottom:tab===t.key?"2px solid #7f77dd":"2px solid transparent",borderRadius:0,whiteSpace:"nowrap"}}>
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
            {DAYS.map(day => groupedRoutine[day].length===0 ? null : (
              <div key={day} style={{marginBottom:16}}>
                <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                  <span style={{fontSize:13,fontWeight:500,color:"var(--color-text-primary)",whiteSpace:"nowrap"}}>{day}</span>
                  <div style={{flex:1,height:"0.5px",background:"var(--color-border-tertiary)"}}/>
                </div>
                {groupedRoutine[day].map(r=>(
                  <Card key={r.id}>
                    {editRoutine===r.id ? (
                      <div style={{display:"flex",flexDirection:"column",gap:8}}>
                        <Inp value={r.subject} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,subject:v}:x)})} placeholder="Subject"/>
                        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                          <Inp value={r.room} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,room:v}:x)})} placeholder="Room"/>
                          <Inp value={r.time} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,time:v}:x)})} placeholder="Time"/>
                        </div>
                        <Sel value={r.day} onChange={v=>save({...data,routine:data.routine.map(x=>x.id===r.id?{...x,day:v}:x)})} options={DAYS}/>
                        <button onClick={()=>setEditRoutine(null)} style={{padding:"8px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13}}>Done</button>
                      </div>
                    ) : (
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div>
                          <p style={{fontWeight:500,fontSize:14,margin:"0 0 4px"}}>{r.subject}</p>
                          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
                            <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>{r.time}</span>
                            <span style={{background:"#eeedfe",color:"#534ab7",border:"1px solid #afa9ec",borderRadius:6,padding:"2px 8px",fontSize:11,fontWeight:500}}>Room {r.room}</span>
                          </div>
                        </div>
                        <div style={{display:"flex"}}>
                          <IBtn onClick={()=>setEditRoutine(r.id)}>✎</IBtn>
                          <IBtn danger onClick={()=>save({...data,routine:data.routine.filter(x=>x.id!==r.id)})}>✕</IBtn>
                        </div>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            ))}
            {showAdd ? <AddRoutineForm onAdd={v=>{ save({...data,routine:[...data.routine,{id:Date.now(),...v}]}); setShowAdd(false); }}/> :
              <button onClick={()=>setShowAdd(true)} style={{padding:"10px",borderRadius:10,border:"1.5px dashed var(--color-border-secondary)",background:"none",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13,width:"100%",marginTop:4}}>+ Add class</button>}
          </div>
        )}

        {/* ── UNI COURSES ── */}
        {tab==="unicourses" && (
          <div>
            <SectionTitle>University courses</SectionTitle>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:14}}>
              {["Done","Ongoing","Planned"].map(s=>(
                <div key={s} style={{background:UNI_COLORS[s].bg,border:`1px solid ${UNI_COLORS[s].border}`,borderRadius:10,padding:"8px 10px",textAlign:"center"}}>
                  <p style={{fontSize:11,color:UNI_COLORS[s].color,margin:"0 0 2px",fontWeight:500}}>{s}</p>
                  <p style={{fontSize:20,fontWeight:500,margin:0,color:UNI_COLORS[s].color}}>{data.uniCourses.filter(c=>c.status===s).length}</p>
                </div>
              ))}
            </div>
            {data.uniCourses.map(c=>(
              <Card key={c.id}>
                {editUniCourse===c.id ? (
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <Inp value={c.name} onChange={v=>save({...data,uniCourses:data.uniCourses.map(x=>x.id===c.id?{...x,name:v}:x)})} placeholder="Course name"/>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                      <Inp value={String(c.credits)} onChange={v=>save({...data,uniCourses:data.uniCourses.map(x=>x.id===c.id?{...x,credits:parseFloat(v)||0}:x)})} placeholder="Credits"/>
                      <Sel value={c.status} onChange={v=>save({...data,uniCourses:data.uniCourses.map(x=>x.id===c.id?{...x,status:v}:x)})} options={["Done","Ongoing","Planned"]}/>
                    </div>
                    <button onClick={()=>setEditUniCourse(null)} style={{padding:"8px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13}}>Done</button>
                  </div>
                ) : (
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",flexDirection:"column",gap:4}}>
                      <span style={{fontSize:14,fontWeight:500}}>{c.name}</span>
                      <span style={{fontSize:12,color:"var(--color-text-secondary)"}}>{c.credits} credits</span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",gap:4}}>
                      <Badge label={c.status} colors={UNI_COLORS[c.status]}/>
                      <IBtn onClick={()=>setEditUniCourse(c.id)}>✎</IBtn>
                      <IBtn danger onClick={()=>save({...data,uniCourses:data.uniCourses.filter(x=>x.id!==c.id)})}>✕</IBtn>
                    </div>
                  </div>
                )}
              </Card>
            ))}
            {showAdd ? <AddUniCourseForm onAdd={v=>{ save({...data,uniCourses:[...data.uniCourses,{id:Date.now(),name:v.name,credits:parseFloat(v.credits)||3,status:v.status}]}); setShowAdd(false); }}/> :
              <button onClick={()=>setShowAdd(true)} style={{padding:"10px",borderRadius:10,border:"1.5px dashed var(--color-border-secondary)",background:"none",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13,width:"100%",marginTop:4}}>+ Add course</button>}
          </div>
        )}

        {/* ── SELF-LEARNING COURSES ── */}
        {tab==="courses" && (
          <div>
            <SectionTitle>Self-learning courses</SectionTitle>
            {data.courses.map(c=>(
              <Card key={c.id}>
                {editCourse===c.id ? (
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <Inp value={c.name} onChange={v=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,name:v}:x)})} placeholder="Course name"/>
                    <Sel value={c.status} onChange={v=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,status:v,progress:v==="Completed"?100:v==="Not Started"?0:x.progress}:x)})} options={["Not Started","In Progress","Completed"]}/>
                    <div style={{display:"flex",gap:8,alignItems:"center"}}>
                      <span style={{fontSize:12,color:"var(--color-text-secondary)",whiteSpace:"nowrap"}}>Progress: {c.progress}%</span>
                      <input type="range" min={0} max={100} value={c.progress} step={1}
                        onChange={e=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,progress:+e.target.value,status:+e.target.value===100?"Completed":+e.target.value===0?"Not Started":"In Progress"}:x)})}
                        style={{flex:1}}/>
                    </div>
                    <Inp value={c.notes} onChange={v=>save({...data,courses:data.courses.map(x=>x.id===c.id?{...x,notes:v}:x)})} placeholder="Notes"/>
                    <button onClick={()=>setEditCourse(null)} style={{padding:"8px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13}}>Done</button>
                  </div>
                ) : (
                  <div>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                      <div>
                        <p style={{fontWeight:500,fontSize:14,margin:"0 0 3px"}}>{c.name}</p>
                        {c.notes&&<p style={{fontSize:12,color:"var(--color-text-secondary)",margin:0}}>{c.notes}</p>}
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:2,flexShrink:0,marginLeft:8}}>
                        <Badge label={c.status} colors={STATUS_COLORS[c.status]}/>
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
                  </div>
                )}
              </Card>
            ))}
            {showAdd ? <AddCourseForm onAdd={v=>{ save({...data,courses:[...data.courses,{id:Date.now(),name:v.name,progress:v.status==="Completed"?100:0,status:v.status,notes:v.notes}]}); setShowAdd(false); }}/> :
              <button onClick={()=>setShowAdd(true)} style={{padding:"10px",borderRadius:10,border:"1.5px dashed var(--color-border-secondary)",background:"none",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13,width:"100%",marginTop:4}}>+ Add course</button>}
          </div>
        )}

        {/* ── UPCOMING ── */}
        {tab==="upcoming" && (
          <div>
            <SectionTitle>Upcoming skills</SectionTitle>
            {data.upcoming.map(u=>(
              <Card key={u.id} dashed>
                {editUpcoming===u.id ? (
                  <div style={{display:"flex",flexDirection:"column",gap:8}}>
                    <Inp value={u.name} onChange={v=>save({...data,upcoming:data.upcoming.map(x=>x.id===u.id?{...x,name:v}:x)})} placeholder="Skill name"/>
                    <Sel value={u.priority} onChange={v=>save({...data,upcoming:data.upcoming.map(x=>x.id===u.id?{...x,priority:v}:x)})} options={["High","Medium","Low"]}/>
                    <button onClick={()=>setEditUpcoming(null)} style={{padding:"8px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",cursor:"pointer",fontSize:13}}>Done</button>
                  </div>
                ) : (
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <span style={{fontSize:14,fontWeight:500}}>{u.name}</span>
                      <Badge label={u.priority} colors={PRI_COLORS[u.priority]}/>
                    </div>
                    <div style={{display:"flex"}}>
                      <IBtn onClick={()=>setEditUpcoming(u.id)}>✎</IBtn>
                      <IBtn danger onClick={()=>save({...data,upcoming:data.upcoming.filter(x=>x.id!==u.id)})}>✕</IBtn>
                    </div>
                  </div>
                )}
              </Card>
            ))}
            {showAdd ? <AddUpcomingForm onAdd={v=>{ save({...data,upcoming:[...data.upcoming,{id:Date.now(),...v}]}); setShowAdd(false); }}/> :
              <button onClick={()=>setShowAdd(true)} style={{padding:"10px",borderRadius:10,border:"1.5px dashed var(--color-border-secondary)",background:"none",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13,width:"100%",marginTop:4}}>+ Add skill</button>}
          </div>
        )}

        {/* ── CERTIFICATES ── */}
        {tab==="certificates" && (
          <div>
            <SectionTitle>Certificates</SectionTitle>
            {data.certificates.map(c=>(
              <Card key={c.id}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div>
                    <p style={{fontWeight:500,fontSize:14,margin:"0 0 3px"}}>{c.name}</p>
                    <p style={{fontSize:12,color:"var(--color-text-secondary)",margin:0}}>{c.issuer} · {c.date}</p>
                  </div>
                  <IBtn danger onClick={()=>save({...data,certificates:data.certificates.filter(x=>x.id!==c.id)})}>✕</IBtn>
                </div>
              </Card>
            ))}
            {showAdd ? <AddCertForm onAdd={v=>{ save({...data,certificates:[...data.certificates,{id:Date.now(),...v}]}); setShowAdd(false); }}/> :
              <button onClick={()=>setShowAdd(true)} style={{padding:"10px",borderRadius:10,border:"1.5px dashed var(--color-border-secondary)",background:"none",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13,width:"100%",marginTop:4}}>+ Add certificate</button>}
          </div>
        )}

        {/* Skills always accessible — no tab, shown as floating section only on skills tab */}
        {tab==="courses" && (
          <div style={{marginTop:"1.5rem",borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:"1.25rem"}}>
            <SectionTitle>Current skills</SectionTitle>
            <div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:10}}>
              {data.skills.map((s,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",gap:5,background:"#eeedfe",border:"1px solid #afa9ec",borderRadius:20,padding:"5px 12px"}}>
                  <span style={{fontSize:13,color:"#534ab7",fontWeight:500}}>{s}</span>
                  <button onClick={()=>save({...data,skills:data.skills.filter((_,j)=>j!==i)})} style={{background:"none",border:"none",cursor:"pointer",color:"#534ab7",fontSize:14,padding:0,lineHeight:1}}>✕</button>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:8}}>
              <Inp value={""} onChange={()=>{}} placeholder="Type a skill and press Add" style={{flex:1}}
                onKeyDown={e=>{ if(e.key==="Enter"&&e.target.value.trim()&&!data.skills.includes(e.target.value.trim())){save({...data,skills:[...data.skills,e.target.value.trim()]});e.target.value="";}}}
                ref={undefined}
              />
            </div>
            <SkillAdder data={data} save={save}/>
          </div>
        )}

      </div>
    </div>
  );
}

function SkillAdder({data,save}) {
  const [val,setVal] = useState("");
  return (
    <div style={{display:"flex",gap:8,marginTop:8}}>
      <Inp value={val} onChange={setVal} placeholder="Add a skill..." style={{flex:1}}/>
      <button onClick={()=>{ if(val.trim()&&!data.skills.includes(val.trim())){save({...data,skills:[...data.skills,val.trim()]});setVal("");} }}
        style={{padding:"8px 14px",borderRadius:8,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",color:"var(--color-text-primary)",cursor:"pointer",fontSize:13,fontWeight:500,whiteSpace:"nowrap"}}>
        + Add
      </button>
    </div>
  );
}