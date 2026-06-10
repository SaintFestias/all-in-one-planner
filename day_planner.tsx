import { useState, useEffect } from "react";

const pad = n => String(n).padStart(2, "0");
const fmtT = h => { const m = Math.round(h * 60); return `${pad(Math.floor(m/60))}:${pad(m % 60)}`; };
const dKey = d => d.toISOString().slice(0, 10);
const dAdd = (d, n) => { const r = new Date(d); r.setDate(r.getDate() + n); return r; };
const dLabel = d => d.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric" });
const NOW_KEY = dKey(new Date());

function arcPath(cx, cy, r1, r2, h1, h2) {
  const a = h => (h / 24) * 2 * Math.PI - Math.PI / 2;
  const [a1, a2] = [a(h1), a(h2)];
  const lg = (h2 - h1) / 24 > 0.5 ? 1 : 0;
  const c = Math.cos, s = Math.sin;
  return `M${cx+r2*c(a1)},${cy+r2*s(a1)} A${r2},${r2} 0 ${lg},1 ${cx+r2*c(a2)},${cy+r2*s(a2)} L${cx+r1*c(a2)},${cy+r1*s(a2)} A${r1},${r1} 0 ${lg},0 ${cx+r1*c(a1)},${cy+r1*s(a1)}Z`;
}

const CX=200, CY=200, CR=162, EO=148, EI=108, SO=100, SI=76;
const PALETTE = ["#4f8ef7","#fb923c","#a78bfa","#34d399","#f472b6","#facc15","#f87171","#38bdf8"];

const E0 = [
  { id:"e1", title:"Morning standup", date:NOW_KEY, start:9,   end:10,  color:"#4f8ef7" },
  { id:"e2", title:"Lunch",           date:NOW_KEY, start:12,  end:13,  color:"#fb923c" },
  { id:"e3", title:"Project review",  date:NOW_KEY, start:15,  end:16.5,color:"#a78bfa" },
];
const T0 = [
  { id:"t1", title:"Reply to client emails",    dur:30, pri:"high",   due:NOW_KEY, done:false },
  { id:"t2", title:"Review quarterly report",   dur:60, pri:"medium", due:"",      done:false },
  { id:"t3", title:"Call mom",                  dur:20, pri:"low",    due:"",      done:false },
];
const G0 = [
  { id:"g1", title:"Exercise",    freq:"3× per week",       windows:"Mornings (6–9 am)",                    dur:45,  last:"" },
  { id:"g2", title:"Writing",     freq:"2 hrs per week",    windows:"Mornings",                             dur:60,  last:"" },
  { id:"g3", title:"See friends", freq:"Once every 2 weeks",windows:"Weekday evenings or Saturdays",        dur:120, last:"" },
];

const NB = { background:"none", border:"1px solid #1e2535", borderRadius:6, cursor:"pointer", color:"#94a3b8", padding:"3px 8px", fontSize:13 };
const FI = { width:"100%", padding:"7px 10px", borderRadius:6, border:"1px solid #2d3748", background:"#0d1117", color:"#e2e8f0", fontSize:13, marginBottom:10, boxSizing:"border-box" };
const FL = { display:"block", fontSize:11, color:"#9ca3af", marginBottom:3, fontWeight:600 };
const SBtn = bg => ({ width:"100%", padding:"9px 0", borderRadius:7, border:"none", cursor:"pointer", background:bg, color:["#34d399","#f59e0b"].includes(bg)?"#000":"#fff", fontWeight:700, fontSize:13, marginTop:4 });
const toDecimal = t => { const [h,m]=t.split(":").map(Number); return h+m/60; };
const PRI_C = { high:"#ef4444", medium:"#f59e0b", low:"#6b7280" };

// ── MODAL SHELL ──────────────────────────────────────────────────────
function ModalWrap({ title, onClose, children }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:300 }}>
      <div style={{ background:"#161b27", border:"1px solid #2d3748", borderRadius:12, padding:22, width:340, maxWidth:"92vw", maxHeight:"90vh", overflowY:"auto" }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <span style={{ fontWeight:700, fontSize:15 }}>{title}</span>
          <button onClick={onClose} style={{ background:"none", border:"none", color:"#64748b", fontSize:22, cursor:"pointer", lineHeight:1, padding:0 }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── ADD EVENT ────────────────────────────────────────────────────────
function AddEventModal({ date, onClose, onSave }) {
  const [f, setF] = useState({ title:"", date, start:"09:00", end:"10:00", color:"#4f8ef7" });
  const u = (k,v) => setF(p => ({...p,[k]:v}));
  return (
    <ModalWrap title="➕ Add Event" onClose={onClose}>
      <label style={FL}>Title</label>
      <input style={FI} value={f.title} onChange={e=>u("title",e.target.value)} placeholder="Event name"/>
      <label style={FL}>Date</label>
      <input style={FI} type="date" value={f.date} onChange={e=>u("date",e.target.value)}/>
      <div style={{ display:"flex", gap:10 }}>
        <div style={{flex:1}}><label style={FL}>Start</label><input style={FI} type="time" value={f.start} onChange={e=>u("start",e.target.value)}/></div>
        <div style={{flex:1}}><label style={FL}>End</label><input style={FI} type="time" value={f.end} onChange={e=>u("end",e.target.value)}/></div>
      </div>
      <label style={FL}>Color</label>
      <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:12 }}>
        {PALETTE.map(c=><div key={c} onClick={()=>u("color",c)} style={{ width:22, height:22, borderRadius:"50%", background:c, cursor:"pointer", border:f.color===c?"3px solid #fff":"3px solid transparent" }}/>)}
      </div>
      <button onClick={() => { if(!f.title.trim()) return; onSave({ id:`e${Date.now()}`, title:f.title.trim(), date:f.date, start:toDecimal(f.start), end:toDecimal(f.end), color:f.color }); }} style={SBtn("#4f8ef7")}>Save Event</button>
    </ModalWrap>
  );
}

// ── ADD TASK ─────────────────────────────────────────────────────────
function AddTaskModal({ onClose, onSave }) {
  const [f, setF] = useState({ title:"", dur:"30", pri:"medium", due:"" });
  const u = (k,v) => setF(p => ({...p,[k]:v}));
  return (
    <ModalWrap title="➕ Add Task" onClose={onClose}>
      <label style={FL}>What needs doing?</label>
      <input style={FI} value={f.title} onChange={e=>u("title",e.target.value)} placeholder="Task description"/>
      <div style={{ display:"flex", gap:10 }}>
        <div style={{flex:1}}><label style={FL}>Duration (min)</label><input style={FI} type="number" min={5} step={5} value={f.dur} onChange={e=>u("dur",e.target.value)}/></div>
        <div style={{flex:1}}><label style={FL}>Priority</label>
          <select style={FI} value={f.pri} onChange={e=>u("pri",e.target.value)}>
            <option value="high">🔴 High</option>
            <option value="medium">🟡 Medium</option>
            <option value="low">⚪ Low</option>
          </select>
        </div>
      </div>
      <label style={FL}>Deadline (optional)</label>
      <input style={FI} type="date" value={f.due} onChange={e=>u("due",e.target.value)}/>
      <button onClick={() => { if(!f.title.trim()) return; onSave({ id:`t${Date.now()}`, title:f.title.trim(), dur:Number(f.dur), pri:f.pri, due:f.due, done:false }); }} style={SBtn("#f59e0b")}>Save Task</button>
    </ModalWrap>
  );
}

// ── ADD GOAL ─────────────────────────────────────────────────────────
function AddGoalModal({ onClose, onSave }) {
  const [f, setF] = useState({ title:"", freq:"", windows:"", dur:"60" });
  const u = (k,v) => setF(p => ({...p,[k]:v}));
  return (
    <ModalWrap title="➕ Add Goal" onClose={onClose}>
      <label style={FL}>Goal name</label>
      <input style={FI} value={f.title} onChange={e=>u("title",e.target.value)} placeholder="e.g. Exercise, Writing, Family time…"/>
      <label style={FL}>Frequency target</label>
      <input style={FI} value={f.freq} onChange={e=>u("freq",e.target.value)} placeholder="e.g. 3× per week, once every 2 weeks"/>
      <label style={FL}>Preferred time windows</label>
      <input style={FI} value={f.windows} onChange={e=>u("windows",e.target.value)} placeholder="e.g. Weekday mornings, Saturdays"/>
      <label style={FL}>Session duration (min)</label>
      <input style={FI} type="number" min={15} step={15} value={f.dur} onChange={e=>u("dur",e.target.value)}/>
      <button onClick={() => { if(!f.title.trim()) return; onSave({ id:`g${Date.now()}`, title:f.title.trim(), freq:f.freq, windows:f.windows, dur:Number(f.dur), last:"" }); }} style={SBtn("#34d399")}>Save Goal</button>
    </ModalWrap>
  );
}

// ── TASKS PANEL ──────────────────────────────────────────────────────
function TaskItem({ t, setTasks }) {
  return (
    <div style={{ display:"flex", gap:7, alignItems:"flex-start", marginBottom:5, padding:"7px 8px", borderRadius:6, background:"#111827" }}>
      <input type="checkbox" checked={t.done} onChange={()=>setTasks(p=>p.map(x=>x.id===t.id?{...x,done:!x.done}:x))} style={{ marginTop:2, accentColor:"#4f8ef7" }}/>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:12, fontWeight:600, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", textDecoration:t.done?"line-through":"none", color:t.done?"#374151":"#e2e8f0" }}>{t.title}</div>
        <div style={{ fontSize:10, color:"#4b5563", marginTop:2, display:"flex", gap:5 }}>
          <span style={{ color:PRI_C[t.pri]||"#6b7280" }}>●</span>
          <span>{t.dur}min</span>
          {t.due && <span>due {t.due}</span>}
        </div>
      </div>
      <button onClick={()=>setTasks(p=>p.filter(x=>x.id!==t.id))} style={{ background:"none", border:"none", color:"#374151", cursor:"pointer", fontSize:12, padding:0, lineHeight:1, flexShrink:0 }}>✕</button>
    </div>
  );
}

function TasksPanel({ tasks, setTasks }) {
  const pending = tasks.filter(t=>!t.done), done = tasks.filter(t=>t.done);
  return (
    <div>
      {pending.length===0 && <div style={{ color:"#374151", fontSize:11, marginBottom:6 }}>All done! 🎉</div>}
      {pending.map(t=><TaskItem key={t.id} t={t} setTasks={setTasks}/>)}
      {done.length>0 && <>
        <div style={{ color:"#374151", fontSize:10, marginTop:10, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>Completed</div>
        {done.map(t=><TaskItem key={t.id} t={t} setTasks={setTasks}/>)}
      </>}
    </div>
  );
}

// ── GOALS PANEL ──────────────────────────────────────────────────────
function GoalsPanel({ goals, setGoals }) {
  return (
    <div>
      {goals.length===0 && <div style={{ color:"#374151", fontSize:11 }}>No goals yet. Add one!</div>}
      {goals.map(g => (
        <div key={g.id} style={{ marginBottom:8, padding:"8px 10px", borderRadius:7, background:"#111827", borderLeft:"3px solid #34d399" }}>
          <div style={{ fontWeight:700, fontSize:12, color:"#e2e8f0", marginBottom:3 }}>{g.title}</div>
          <div style={{ fontSize:10, color:"#4b5563", lineHeight:1.7 }}>
            <div>🔁 {g.freq} · {g.dur}min</div>
            <div>⏰ {g.windows}</div>
            {g.last && <div style={{ color:"#374151" }}>✅ Last: {g.last}</div>}
          </div>
          <div style={{ display:"flex", gap:5, marginTop:5 }}>
            <button onClick={()=>setGoals(p=>p.map(x=>x.id===g.id?{...x,last:NOW_KEY}:x))} style={{ padding:"2px 8px", borderRadius:5, border:"none", cursor:"pointer", background:"#0d2318", color:"#34d399", fontSize:10, fontWeight:600 }}>✓ Done today</button>
            <button onClick={()=>setGoals(p=>p.filter(x=>x.id!==g.id))} style={{ padding:"2px 6px", borderRadius:5, border:"none", cursor:"pointer", background:"#1a0e0e", color:"#6b7280", fontSize:10 }}>✕</button>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── CLOCK VIEW ───────────────────────────────────────────────────────
function ClockView({ date, setDate, events, sugs, onAccept, onDismiss, onAI, aiLoading }) {
  const [hov, setHov] = useState(null);
  const isToday = dKey(date) === NOW_KEY;
  const nowH = new Date().getHours() + new Date().getMinutes()/60;
  const ang = h => (h/24)*2*Math.PI - Math.PI/2;

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%", overflow:"hidden" }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:10, padding:"9px 16px", borderBottom:"1px solid #1e2535" }}>
        <button onClick={()=>setDate(dAdd(date,-1))} style={NB}>◀</button>
        <span style={{ fontWeight:700, fontSize:14, minWidth:250, textAlign:"center" }}>
          {dLabel(date)}
          {isToday && <span style={{ marginLeft:8, background:"#2563eb", color:"#fff", borderRadius:10, padding:"1px 8px", fontSize:10, fontWeight:700 }}>TODAY</span>}
        </span>
        <button onClick={()=>setDate(dAdd(date,1))} style={NB}>▶</button>
        <button onClick={()=>setDate(new Date())} style={{ ...NB, border:"1px solid #4f8ef7", color:"#4f8ef7", padding:"3px 10px" }}>Today</button>
      </div>

      <div style={{ flex:1, display:"flex", overflow:"hidden" }}>
        {/* Clock SVG */}
        <div style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:8, minWidth:0 }}>
          <svg viewBox="0 0 400 400" style={{ width:"100%", height:"100%", maxWidth:"400px", maxHeight:"400px" }}>
            <circle cx={CX} cy={CY} r={CR+18} fill="#111827"/>
            <circle cx={CX} cy={CY} r={CR} fill="none" stroke="#1f2937" strokeWidth={1}/>
            <circle cx={CX} cy={CY} r={SI-10} fill="#0d1117"/>

            {Array.from({length:24},(_,h)=>{
              const a=ang(h), maj=h%6===0, med=h%3===0&&!maj;
              const r2=CR-(maj?18:med?11:5);
              return (
                <g key={h}>
                  <line x1={CX+(CR-1)*Math.cos(a)} y1={CY+(CR-1)*Math.sin(a)} x2={CX+r2*Math.cos(a)} y2={CY+r2*Math.sin(a)} stroke={maj?"#374151":med?"#1f2937":"#171e2d"} strokeWidth={maj?2:1}/>
                  {(maj||med) && <text x={CX+(CR-30)*Math.cos(a)} y={CY+(CR-30)*Math.sin(a)} textAnchor="middle" dominantBaseline="central" fill={maj?"#6b7280":"#374151"} fontSize={maj?11:8} fontWeight={maj?700:400}>{pad(h)}</text>}
                </g>
              );
            })}

            {sugs.map(s=>(
              <path key={s.id} d={arcPath(CX,CY,SI,SO,s.start,s.end)} fill={s.color+"25"} stroke={s.color} strokeWidth={1.5} strokeDasharray="5 3" style={{cursor:"pointer"}} onMouseEnter={()=>setHov(s)} onMouseLeave={()=>setHov(null)}/>
            ))}

            {events.map(e=>(
              <path key={e.id} d={arcPath(CX,CY,EI,EO,e.start,e.end)} fill={e.color+"bb"} stroke={e.color} strokeWidth={1} style={{cursor:"pointer"}} onMouseEnter={()=>setHov(e)} onMouseLeave={()=>setHov(null)}/>
            ))}

            {isToday && (()=>{
              const a=ang(nowH), ex=CX+CR*Math.cos(a), ey=CY+CR*Math.sin(a);
              return (<><line x1={CX} y1={CY} x2={ex} y2={ey} stroke="#ef4444" strokeWidth={2}/><circle cx={ex} cy={ey} r={4} fill="#ef4444"/></>);
            })()}

            <circle cx={CX} cy={CY} r={5} fill={isToday?"#ef4444":"#374151"}/>

            {hov && (()=>{
              const mh=(hov.start+hov.end)/2, a=ang(mh);
              const tr=hov.status==="pending"?SO+28:EO+26;
              const tx=Math.max(62,Math.min(338,CX+tr*Math.cos(a)));
              const ty=Math.max(28,Math.min(370,CY+tr*Math.sin(a)));
              const isSug=hov.status==="pending";
              return (
                <g>
                  <rect x={tx-58} y={ty-24} width={116} height={isSug?52:44} rx={5} fill="#1e293b" stroke={hov.color} strokeWidth={1.5}/>
                  <text x={tx} y={ty-10} textAnchor="middle" fill="#e2e8f0" fontSize={9} fontWeight={700}>{hov.title.length>17?hov.title.slice(0,15)+"…":hov.title}</text>
                  <text x={tx} y={ty+3} textAnchor="middle" fill="#94a3b8" fontSize={8}>{fmtT(hov.start)} – {fmtT(hov.end)}</text>
                  {isSug && <text x={tx} y={ty+16} textAnchor="middle" fill="#f59e0b" fontSize={7}>✨ AI suggestion</text>}
                </g>
              );
            })()}
          </svg>

          <div style={{ display:"flex", flexWrap:"wrap", gap:5, justifyContent:"center", padding:"2px 12px 6px", maxWidth:400 }}>
            {events.map(e=>(
              <div key={e.id} style={{ display:"flex", alignItems:"center", gap:3, fontSize:10, color:"#94a3b8" }}>
                <div style={{ width:8, height:8, borderRadius:2, background:e.color, flexShrink:0 }}/>
                <span>{e.title} {fmtT(e.start)}–{fmtT(e.end)}</span>
              </div>
            ))}
            {sugs.map(s=>(
              <div key={s.id} style={{ display:"flex", alignItems:"center", gap:3, fontSize:10, color:"#64748b" }}>
                <div style={{ width:8, height:8, borderRadius:2, background:s.color, opacity:.7, flexShrink:0 }}/>
                <span>{s.title} (suggested)</span>
              </div>
            ))}
          </div>
        </div>

        {/* AI Panel */}
        <div style={{ width:210, flexShrink:0, borderLeft:"1px solid #1e2535", display:"flex", flexDirection:"column" }}>
          <div style={{ padding:"10px 12px", borderBottom:"1px solid #1e2535", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
            <span style={{ fontWeight:700, fontSize:12 }}>✨ Suggestions</span>
            <button onClick={onAI} disabled={aiLoading} style={{ padding:"3px 10px", borderRadius:10, border:"none", cursor:aiLoading?"default":"pointer", background:"#4f8ef7", color:"#fff", fontSize:11, fontWeight:600, opacity:aiLoading?.6:1 }}>
              {aiLoading?"…":"Ask AI"}
            </button>
          </div>
          <div style={{ flex:1, overflowY:"auto", padding:10 }}>
            {sugs.length===0 && !aiLoading && (
              <p style={{ color:"#374151", fontSize:11, lineHeight:1.6, margin:0 }}>
                Click <strong style={{color:"#4f8ef7"}}>Ask AI</strong> for time-block suggestions based on your schedule, tasks, and goals. They'll appear as dashed arcs on the clock.
              </p>
            )}
            {aiLoading && <p style={{ color:"#64748b", fontSize:11, margin:0 }}>Analyzing your day…</p>}
            {sugs.map(s=>(
              <div key={s.id} style={{ marginBottom:10, padding:10, borderRadius:8, background:"#111827", borderLeft:`3px solid ${s.color}` }}>
                <div style={{ fontWeight:700, fontSize:12, marginBottom:2 }}>{s.title}</div>
                <div style={{ fontSize:11, color:"#94a3b8", marginBottom:4 }}>{fmtT(s.start)} – {fmtT(s.end)}</div>
                <div style={{ fontSize:11, color:"#4b5563", lineHeight:1.5, marginBottom:8 }}>{s.explanation}</div>
                <div style={{ display:"flex", gap:5 }}>
                  <button onClick={()=>onAccept(s)} style={{ flex:1, padding:"4px 0", borderRadius:5, border:"none", cursor:"pointer", background:"#34d399", color:"#000", fontSize:11, fontWeight:700 }}>✓ Add</button>
                  <button onClick={()=>onDismiss(s)} style={{ flex:1, padding:"4px 0", borderRadius:5, border:"none", cursor:"pointer", background:"#1f2937", color:"#64748b", fontSize:11 }}>✕ Skip</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ── AGENDA VIEW ──────────────────────────────────────────────────────
function AgendaView({ date, setDate, setView, events, tasks, sugs }) {
  const days = Array.from({length:14}, (_,i)=>dAdd(date,i));
  return (
    <div style={{ flex:1, overflowY:"auto", padding:"14px 18px" }}>
      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:14 }}>
        <button onClick={()=>setDate(dAdd(date,-14))} style={NB}>◀ Earlier</button>
        <button onClick={()=>setDate(new Date())} style={{ ...NB, color:"#4f8ef7", border:"1px solid #4f8ef7" }}>Today</button>
        <button onClick={()=>setDate(dAdd(date,14))} style={NB}>Later ▶</button>
        <span style={{ color:"#374151", fontSize:11 }}>14-day view</span>
      </div>
      {days.map(day=>{
        const dk=dKey(day), isT=dk===NOW_KEY;
        const de=events.filter(e=>e.date===dk).sort((a,b)=>a.start-b.start);
        const dt=tasks.filter(t=>t.due===dk&&!t.done);
        const ds=sugs.filter(s=>s.date===dk&&s.status==="pending");
        const allItems=[...de.map(e=>({...e,_k:"ev"})),...ds.map(s=>({...s,_k:"sg"}))].sort((a,b)=>a.start-b.start);
        return (
          <div key={dk} style={{ marginBottom:10, borderRadius:10, overflow:"hidden", border:isT?"1px solid #2563eb":"1px solid #1e2535", background:"#111827" }}>
            <div onClick={()=>{setDate(day);setView("clock");}} style={{ display:"flex", alignItems:"center", gap:12, padding:"9px 14px", background:isT?"#1e3a5f":"#161b27", cursor:"pointer", userSelect:"none" }}>
              <div style={{ textAlign:"center", minWidth:34 }}>
                <div style={{ fontSize:22, fontWeight:800, lineHeight:1, color:isT?"#60a5fa":"#e2e8f0" }}>{day.getDate()}</div>
                <div style={{ fontSize:9, color:"#6b7280", textTransform:"uppercase" }}>{day.toLocaleDateString("en-US",{month:"short"})}</div>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:700, fontSize:13, color:isT?"#93c5fd":"#cbd5e1" }}>{day.toLocaleDateString("en-US",{weekday:"long"})}{isT&&" · Today"}</div>
                <div style={{ fontSize:10, color:"#4b5563" }}>{de.length} event{de.length!==1?"s":""} · {dt.length} task{dt.length!==1?"s":""}{ds.length>0?` · ${ds.length} suggested`:""}</div>
              </div>
              <span style={{ color:"#374151", fontSize:12 }}>→</span>
            </div>
            {allItems.length===0&&dt.length===0
              ? <div style={{ padding:"7px 14px 9px", color:"#374151", fontSize:11 }}>Nothing scheduled</div>
              : <div>
                  {allItems.map(item=>(
                    <div key={item.id} style={{ display:"flex", alignItems:"stretch", padding:"7px 14px", borderTop:"1px solid #1f2937" }}>
                      <div style={{ width:76, flexShrink:0, color:"#6b7280", fontSize:11, paddingTop:1 }}>{fmtT(item.start)}–{fmtT(item.end)}</div>
                      <div style={{ width:3, background:item.color, borderRadius:3, marginRight:10, flexShrink:0, opacity:item._k==="sg"?.6:1 }}/>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:13, fontWeight:600, color:"#e2e8f0" }}>{item.title}{item._k==="sg"&&<span style={{ marginLeft:6, fontSize:10, color:"#f59e0b", fontWeight:400 }}>✨</span>}</div>
                      </div>
                    </div>
                  ))}
                  {dt.map(t=>(
                    <div key={t.id} style={{ display:"flex", alignItems:"stretch", padding:"7px 14px", borderTop:"1px solid #1f2937" }}>
                      <div style={{ width:76, flexShrink:0, color:"#f59e0b", fontSize:11, paddingTop:1, fontWeight:600 }}>Due</div>
                      <div style={{ width:3, background:"#f59e0b", borderRadius:3, marginRight:10, flexShrink:0 }}/>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12, fontWeight:500, color:"#d1d5db" }}>{t.title}</div>
                        <div style={{ fontSize:10, color:"#4b5563", marginTop:1 }}>{t.dur}min · {t.pri}</div>
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>
        );
      })}
    </div>
  );
}

// ── APP ──────────────────────────────────────────────────────────────
export default function App() {
  const [events, setEvents] = useState(E0);
  const [tasks, setTasks]   = useState(T0);
  const [goals, setGoals]   = useState(G0);
  const [sugs, setSugs]     = useState([]);
  const [view, setView]     = useState("clock");
  const [tab, setTab]       = useState("tasks");
  const [date, setDate]     = useState(new Date());
  const [aiLoading, setAiLoading] = useState(false);
  const [modal, setModal]   = useState(null);
  const [ready, setReady]   = useState(false);

  useEffect(()=>{
    (async()=>{
      try {
        const r = await window.storage.get("dp5");
        if(r?.value){
          const d=JSON.parse(r.value);
          if(d.events) setEvents(d.events);
          if(d.tasks)  setTasks(d.tasks);
          if(d.goals)  setGoals(d.goals);
          if(d.sugs)   setSugs(d.sugs);
        }
      } catch{}
      setReady(true);
    })();
  },[]);

  useEffect(()=>{
    if(!ready) return;
    window.storage.set("dp5", JSON.stringify({events,tasks,goals,sugs})).catch(()=>{});
  },[events,tasks,goals,sugs,ready]);

  const dk = dKey(date);
  const dayEvs  = events.filter(e=>e.date===dk).sort((a,b)=>a.start-b.start);
  const daySugs = sugs.filter(s=>s.date===dk&&s.status==="pending");

  async function askAI() {
    setAiLoading(true);
    const prompt = `You are a proactive personal scheduling assistant. Suggest exactly 3 time blocks for ${dk}.
Today's events: ${JSON.stringify(dayEvs)}
Pending tasks: ${JSON.stringify(tasks.filter(t=>!t.done))}
Goals: ${JSON.stringify(goals)}
Return ONLY a JSON array (no markdown):
[{"title":string,"type":"task"|"goal","date":"${dk}","start":number,"end":number,"color":string,"explanation":string}]
Rules: no overlap with existing events, respect goal time windows, start/end are decimal hours (9.5=9:30), within 6.0–23.0, tasks use "#f59e0b" goals use "#34d399", one-sentence explanation.`;
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({ model:"claude-sonnet-4-20250514", max_tokens:1000, messages:[{role:"user",content:prompt}] })
      });
      const data = await res.json();
      const txt = data.content?.find(b=>b.type==="text")?.text||"[]";
      const parsed = JSON.parse(txt.replace(/```json\n?|\n?```/g,"").trim());
      const ns = parsed.map((s,i)=>({...s,id:`sg${Date.now()}${i}`,status:"pending"}));
      setSugs(p=>[...p.filter(s=>!(s.date===dk&&s.status==="pending")),...ns]);
    } catch(e){ console.error("AI error:",e); }
    setAiLoading(false);
  }

  const acceptSug = s => {
    setEvents(p=>[...p,{id:`ea${s.id}`,title:s.title,date:s.date,start:s.start,end:s.end,color:s.color}]);
    setSugs(p=>p.map(x=>x.id===s.id?{...x,status:"accepted"}:x));
  };
  const dismissSug = s => setSugs(p=>p.map(x=>x.id===s.id?{...x,status:"dismissed"}:x));

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100vh", background:"#0d1117", color:"#e2e8f0", fontFamily:"'Inter',system-ui,sans-serif" }}>
      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 16px", borderBottom:"1px solid #1e2535", flexWrap:"wrap", gap:8 }}>
        <div style={{ display:"flex", gap:6 }}>
          {[["clock","🕐 Clock"],["agenda","📋 Agenda"]].map(([v,l])=>(
            <button key={v} onClick={()=>setView(v)} style={{ padding:"5px 14px", borderRadius:20, border:"none", cursor:"pointer", fontSize:12, fontWeight:600, background:view===v?"#4f8ef7":"#1e2535", color:view===v?"#fff":"#94a3b8" }}>{l}</button>
          ))}
        </div>
        <div style={{ display:"flex", gap:6 }}>
          {[["event","+ Event","#4f8ef7","#fff"],["task","+ Task","#f59e0b","#000"],["goal","+ Goal","#34d399","#000"]].map(([m,l,bg,c])=>(
            <button key={m} onClick={()=>setModal(m)} style={{ padding:"5px 12px", borderRadius:20, border:"none", cursor:"pointer", fontSize:12, fontWeight:700, background:bg, color:c }}>{l}</button>
          ))}
        </div>
      </div>

      <div style={{ display:"flex", flex:1, overflow:"hidden" }}>
        {/* Sidebar */}
        <div style={{ width:240, flexShrink:0, borderRight:"1px solid #1e2535", display:"flex", flexDirection:"column" }}>
          <div style={{ display:"flex", borderBottom:"1px solid #1e2535" }}>
            {[["tasks","✅ Tasks"],["goals","🎯 Goals"]].map(([p,l])=>(
              <button key={p} onClick={()=>setTab(p)} style={{ flex:1, padding:"9px 0", border:"none", cursor:"pointer", background:tab===p?"#161b27":"transparent", color:tab===p?"#e2e8f0":"#4a5568", fontWeight:600, fontSize:12 }}>{l}</button>
            ))}
          </div>
          <div style={{ flex:1, overflowY:"auto", padding:10 }}>
            {tab==="tasks"
              ? <TasksPanel tasks={tasks} setTasks={setTasks}/>
              : <GoalsPanel goals={goals} setGoals={setGoals}/>
            }
          </div>
        </div>

        {/* Main */}
        <div style={{ flex:1, overflow:"hidden", display:"flex", flexDirection:"column" }}>
          {view==="clock"
            ? <ClockView date={date} setDate={setDate} events={dayEvs} sugs={daySugs} onAccept={acceptSug} onDismiss={dismissSug} onAI={askAI} aiLoading={aiLoading}/>
            : <AgendaView date={date} setDate={setDate} setView={setView} events={events} tasks={tasks} sugs={sugs}/>
          }
        </div>
      </div>

      {modal==="event" && <AddEventModal date={dk} onClose={()=>setModal(null)} onSave={e=>{setEvents(p=>[...p,e]);setModal(null);}}/>}
      {modal==="task"  && <AddTaskModal  onClose={()=>setModal(null)} onSave={t=>{setTasks(p=>[...p,t]);setModal(null);}}/>}
      {modal==="goal"  && <AddGoalModal  onClose={()=>setModal(null)} onSave={g=>{setGoals(p=>[...p,g]);setModal(null);}}/>}
    </div>
  );
}
