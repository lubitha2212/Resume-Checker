import { useEffect, useMemo, useState } from 'react';
import { Routes, Route, Navigate, useNavigate, NavLink } from 'react-router-dom';
import { Activity, ArrowRight, BarChart3, BriefcaseBusiness, Check, ChevronRight, CircleHelp, Clock3, FileText, Gauge, LayoutDashboard, LogOut, Menu, Plus, ShieldCheck, Sparkles, Target, Trash2, UploadCloud, UserRound, X } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from './api';

const scoreLabel = n => n >= 85 ? 'Excellent' : n >= 75 ? 'Good' : n >= 60 ? 'Average / Risky' : 'Needs improvement';
function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('arc_user') || 'null'));
  const [token, setToken] = useState(localStorage.getItem('arc_token'));
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState({ name: '', email: '', password: '' });
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);
  const [analyses, setAnalyses] = useState([]);
  const [resume, setResume] = useState(null);
  const [resumeText, setResumeText] = useState('');
  const [job, setJob] = useState({ title: 'Junior Software Developer', company: '', description: '' });
  const [report, setReport] = useState(null);
  const [page, setPage] = useState('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const loadHistory = async () => { try { const { data } = await api.get('/analysis'); setAnalyses(data.analyses); } catch {} };
  useEffect(() => { if (token) loadHistory(); }, [token]);
  const logout = () => { localStorage.removeItem('arc_token'); localStorage.removeItem('arc_user'); setToken(null); setUser(null); setAnalyses([]); setReport(null); };
  const authenticate = async e => {
    e.preventDefault(); setBusy(true); setAuthError('');
    try {
      const { data } = await api.post(`/auth/${authMode}`, authForm);
      localStorage.setItem('arc_token', data.token); localStorage.setItem('arc_user', JSON.stringify(data.user));
      setToken(data.token); setUser(data.user);
    } catch (err) { setAuthError(err.response?.data?.message || 'Could not connect to the server.'); }
    finally { setBusy(false); }
  };
  const upload = async e => {
    const file = e.target.files?.[0]; if (!file) return;
    if (!/\.(pdf|docx)$/i.test(file.name)) return alert('Please choose a PDF or DOCX file.');
    const form = new FormData(); form.append('resume', file); setBusy(true);
    try { const { data } = await api.post('/resumes/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } }); setResume(data.resume); setResumeText(data.resume.text); setReport(null); }
    catch (err) { alert(err.response?.data?.message || 'Upload failed'); }
    finally { setBusy(false); e.target.value = ''; }
  };
  const analyze = async e => {
    e.preventDefault(); if (!resume) return alert('Upload your resume first.');
    setBusy(true);
    try { const { data } = await api.post('/analysis', {
      resumeId: resume._id,
      jobDescription: job.description,
      jobTitle: job.title,
      company: job.company
    });
 setReport(data.analysis); await loadHistory(); setPage('report'); }
    catch (err) { alert(err.response?.data?.message || 'Analysis failed'); }
    finally { setBusy(false); }
  };
  const openReport = async id => { try { const { data } = await api.get(`/analysis/${id}`); setReport(data.analysis); setPage('report'); } catch { alert('Could not load report'); } };
  const deleteReport = async id => { if (!confirm('Delete this analysis?')) return; await api.delete(`/analysis/${id}`); setAnalyses(a => a.filter(x => x._id !== id)); if (report?._id === id) setReport(null); };
  const downloadReport = () => {
    if (!report) return;
    const html = `<html><head><title>Resume analysis report</title><style>body{font:14px Arial;color:#182033;padding:36px;max-width:850px;margin:auto}h1{color:#5436b9}.score{font-size:42px;font-weight:bold}.tag{display:inline-block;padding:6px 10px;background:#eee;border-radius:14px;margin:4px}li{margin:8px 0}</style></head><body><h1>AI Resume Checker</h1><h2>${report.jobTitle || 'Target role'}</h2><p>${new Date(report.createdAt).toLocaleString()}</p><div class="score">${report.overallScore}/100</div><b>${scoreLabel(report.overallScore)}</b><p>${report.summary}</p><h3>Category scores</h3><ul>${report.categories.map(c=>`<li>${c.name}: ${c.score}% (weight ${c.weight}%)</li>`).join('')}</ul><h3>Matched skills</h3><p>${report.matchedSkills.map(s=>`<span class="tag">${s}</span>`).join('') || 'None identified'}</p><h3>Missing skills</h3><p>${report.missingSkills.map(s=>`<span class="tag">${s}</span>`).join('') || 'None identified'}</p><h3>Partially matched</h3><p>${report.partialSkills.map(s=>`<span class="tag">${s}</span>`).join('') || 'None identified'}</p><h3>Recommendations</h3><ol>${report.suggestions.map(s=>`<li>${s}</li>`).join('')}</ol><p><small>Estimated compatibility only. Not a guarantee of passing any employer ATS.</small></p><script>window.print()</script></body></html>`;
    const w = window.open('', '_blank'); w.document.write(html); w.document.close();
  };
  const avg = analyses.length ? Math.round(analyses.reduce((s,a)=>s+a.overallScore,0)/analyses.length) : 0;
  const best = analyses.length ? [...analyses].sort((a,b)=>b.overallScore-a.overallScore)[0] : null;

  if (!token) return <div className="auth-shell"><div className="auth-card"><div className="brand-mark"><Sparkles size={22}/></div><p className="eyebrow">CAREER INTELLIGENCE PLATFORM</p><h1>{authMode === 'login' ? 'Welcome back.' : 'Create your workspace.'}</h1><p className="muted">Make every application more intentional.</p><form onSubmit={authenticate} className="stack">
    {authMode === 'register' && <label>Full name<input required value={authForm.name} onChange={e=>setAuthForm({...authForm,name:e.target.value})} placeholder="Your name"/></label>}
    <label>Email address<input type="email" required value={authForm.email} onChange={e=>setAuthForm({...authForm,email:e.target.value})} placeholder="you@example.com"/></label>
    <label>Password<input type="password" minLength="8" required value={authForm.password} onChange={e=>setAuthForm({...authForm,password:e.target.value})} placeholder="At least 8 characters"/></label>
    {authError && <div className="error">{authError}</div>}<button className="primary full" disabled={busy}>{busy?'Please wait…':authMode==='login'?'Sign in':'Create account'} <ArrowRight size={17}/></button>
  </form><p className="switch-auth">{authMode==='login'?"New to ResumeIQ?":"Already have an account?"} <button onClick={()=>{setAuthMode(authMode==='login'?'register':'login');setAuthError('')}}>{authMode==='login'?'Create account':'Sign in'}</button></p><p className="tiny muted"><ShieldCheck size={13}/> Your resume data is stored in your own database.</p></div><div className="auth-aside"><div className="orb orb-one"/><div className="orb orb-two"/><div className="aside-content"><span className="pill"><Activity size={14}/> SMARTER JOB APPLICATIONS</span><h2>Your next opportunity deserves a stronger first impression.</h2><p>Understand your resume through the lens of the role you want. Find gaps, surface strengths, and move forward with clarity.</p><div className="mini-score"><div><span className="muted">SAMPLE MATCH SCORE</span><strong>87<span>/100</span></strong></div><div className="mini-bars"><i/><i/><i/><i/></div></div></div></div></div>;

  const nav = [{id:'dashboard',label:'Overview',icon:LayoutDashboard},{id:'new',label:'New analysis',icon:Plus},{id:'history',label:'Analysis history',icon:Clock3}];
  const go = id => { setPage(id); setMobileOpen(false); };
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'mobile-show':''}`}><div className="brand"><div className="brand-mark"><Sparkles size={20}/></div><div><b>ResumeIQ</b><small>CAREER INTELLIGENCE</small></div><button className="close-mobile" onClick={()=>setMobileOpen(false)}><X/></button></div><div className="workspace-label">WORKSPACE</div><nav>{nav.map(n=><button key={n.id} className={`nav-item ${page===n.id?'active':''}`} onClick={()=>go(n.id)}><n.icon size={18}/>{n.label}{n.id==='new'&&<span className="nav-plus">+</span>}</button>)}</nav><div className="sidebar-bottom"><div className="help-card"><CircleHelp size={18}/><b>Make your resume count</b><p>Tailor each application to the role, not just the job title.</p></div><div className="profile"><div className="avatar">{user?.name?.[0]?.toUpperCase()||'U'}</div><div className="profile-meta"><b>{user?.name}</b><small>{user?.email}</small></div><button title="Sign out" onClick={logout}><LogOut size={17}/></button></div></div></aside>
    <main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileOpen(true)}><Menu/></button><div><span className="breadcrumb">Workspace</span><ChevronRight size={14}/><b>{page==='dashboard'?'Overview':page==='new'?'New analysis':page==='history'?'Analysis history':'Analysis report'}</b></div><div className="top-actions"><span className="status-dot"/> All systems operational</div></header>
    <div className="content">
      {page==='dashboard'&&<><div className="page-heading"><div><p className="eyebrow">YOUR CAREER WORKSPACE</p><h1>Good to see you, {user?.name?.split(' ')[0]}.</h1><p className="muted">A clearer view of how your resume aligns with the roles you want.</p></div><button className="primary" onClick={()=>go('new')}><Plus size={17}/> Start new analysis</button></div>
      <div className="stats-grid"><Stat icon={FileText} label="Resumes analyzed" value={analyses.length} note="Saved reports"/><Stat icon={Gauge} label="Average ATS score" value={`${avg}%`} note="Across your reports"/><Stat icon={Target} label="Best match" value={best?`${best.overallScore}%`:'—'} note={best?.jobTitle||'No analysis yet'}/></div>
      <div className="dashboard-grid"><section className="panel chart-panel"><div className="panel-head"><div><h3>Score overview</h3><p className="muted">Your recent compatibility scores</p></div><BarChart3/></div>{analyses.length?<div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={[...analyses].slice(0,7).reverse().map((a,i)=>({name:a.jobTitle?.slice(0,12)||`Report ${i+1}`,score:a.overallScore}))}><CartesianGrid strokeDasharray="3 3" stroke="#252d42"/><XAxis dataKey="name" stroke="#8992a9" tick={{fontSize:11}}/><YAxis domain={[0,100]} stroke="#8992a9" tick={{fontSize:11}}/><Tooltip contentStyle={{background:'#151d31',border:'1px solid #303a54',borderRadius:12}}/><Bar dataKey="score" fill="#9b7cff" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div>:<Empty title="Your score story starts here" text="Complete your first analysis to see your compatibility trend." action={()=>go('new')}/>}</section>
      <section className="panel tips-panel"><div className="panel-head"><div><h3>Quick improvement tips</h3><p className="muted">Small changes, stronger applications</p></div><Sparkles/></div><Tip n="01" title="Mirror relevant language" text="Use the job description's terminology when it accurately reflects your experience."/><Tip n="02" title="Show measurable impact" text="Add outcomes, numbers, and context to your project and experience bullets."/><Tip n="03" title="Keep structure readable" text="Use standard headings and a clean, single-column resume layout."/></section></div>
      <section className="panel recent-panel"><div className="panel-head"><div><h3>Recent analyses</h3><p className="muted">Pick up where you left off</p></div><button className="text-btn" onClick={()=>go('history')}>View history <ArrowRight size={15}/></button></div><HistoryRows items={analyses.slice(0,4)} open={openReport} remove={deleteReport}/></section></>}
      {page==='new'&&<><div className="page-heading"><div><p className="eyebrow">ANALYSIS WORKFLOW</p><h1>Build your match report.</h1><p className="muted">Upload once, compare against a specific role, and get practical next steps.</p></div></div><form className="analysis-layout" onSubmit={analyze}><div className="form-column"><section className="panel"><Step n="01" title="Upload your resume" text="PDF or DOCX · Maximum file size 5 MB"/><label className="upload-zone"><input type="file" accept=".pdf,.docx" onChange={upload}/><div className="upload-icon"><UploadCloud size={25}/></div><b>{busy?'Processing…':resume?resume.originalName:'Drop your resume here or browse'}</b><span className="muted">{resume?'Text extracted successfully. Choose another file to replace it.':'Your file stays in your application database.'}</span><small>PDF / DOCX</small></label>{resume&&<div className="preview-box"><div className="preview-head"><span><Check size={15}/> Extracted text preview</span><span>{resumeText.length.toLocaleString()} characters</span></div><p>{resumeText.slice(0,700)}{resumeText.length>700?'…':''}</p></div>}</section>
      <section className="panel"><Step n="02" title="Add the job description" text="The more complete the description, the more useful the comparison."/><div className="stack"><label>Target job title<input required value={job.title} onChange={e=>setJob({...job,title:e.target.value})} placeholder="e.g. Java Backend Developer"/></label><label>Company <span className="optional">OPTIONAL</span><input value={job.company} onChange={e=>setJob({...job,company:e.target.value})} placeholder="Company name"/></label><label>Job description<textarea required minLength={50} rows={10} value={job.description} onChange={e=>setJob({...job,description:e.target.value})} placeholder="Paste responsibilities, required skills, qualifications and experience…"/></label><div className="field-foot"><span>Include required skills and responsibilities</span><span>{job.description.length} characters</span></div></div></section></div>
      <div className="side-column"><section className="panel sticky"><div className="panel-head"><h3>What you'll receive</h3><Sparkles/></div><ul className="deliverables"><li><Check/> Weighted ATS compatibility score</li><li><Check/> Skills match and gap breakdown</li><li><Check/> Experience and education signals</li><li><Check/> Project relevance estimate</li><li><Check/> Actionable resume suggestions</li><li><Check/> Downloadable report</li></ul><div className="weight-card"><b>Scoring model</b><Weight name="Skills match" value={40}/><Weight name="Experience" value={15}/><Weight name="Education" value={15}/><Weight name="Projects & domain" value={30}/></div><button className="primary full" >{busy?'Analyzing…':'Analyze my resume'} <ArrowRight size={17}/></button><p className="tiny muted disclaimer">This is an estimated score, not a guarantee of passing an actual ATS.</p></section></div></form></>}
      {page==='report'&&report&&<><div className="page-heading"><div><p className="eyebrow">YOUR ANALYSIS REPORT</p><h1>Here's your match breakdown.</h1><p className="muted">{report.jobTitle} {report.company?`at ${report.company}`:''} · {new Date(report.createdAt).toLocaleDateString()}</p></div><button className="secondary" onClick={downloadReport}><FileText size={16}/> Export report</button></div><div className="report-top"><section className="panel score-panel"><div className="score-ring" style={{'--score':`${report.overallScore*3.6}deg`}}><div><strong>{report.overallScore}</strong><span>/ 100</span></div></div><div><span className="pill"><Sparkles size={13}/>{scoreLabel(report.overallScore)}</span><h2>Estimated compatibility</h2><p className="muted">{report.summary}</p></div></section><section className="panel category-panel"><div className="panel-head"><h3>Category breakdown</h3><span className="muted tiny">Weighted scoring</span></div>{report.categories.map(c=><div className="category-row" key={c.name}><div><b>{c.name}</b><span>{c.weight}% weight</span></div><strong>{c.score}%</strong><div className="progress"><i style={{width:`${c.score}%`}}/></div></div>)}</section></div>
      <div className="report-grid"><section className="panel"><h3>Skills gap analysis</h3><p className="muted">What the job asks for compared with your resume</p><SkillGroup title="Matched skills" items={report.matchedSkills} type="good"/><SkillGroup title="Partially matched" items={report.partialSkills} type="partial"/><SkillGroup title="Missing skills" items={report.missingSkills} type="bad"/></section><section className="panel"><h3>Improvement roadmap</h3><p className="muted">Prioritized suggestions to strengthen your resume</p>{report.suggestions.map((s,i)=><div className="suggestion" key={i}><span>{String(i+1).padStart(2,'0')}</span><p>{s}</p></div>)}</section></div><div className="notice"><ShieldCheck size={18}/><p><b>Use your judgment.</b> This score is an estimate from extracted text and rule-based matching. It does not reproduce a specific employer's ATS. Never add skills or experience you do not genuinely have.</p></div><button className="secondary back-btn" onClick={()=>go('history')}>Back to analysis history</button></>}
      {page==='report'&&!report&&<Empty title="No report selected" text="Choose a saved analysis from your history." action={()=>go('history')}/>}
      {page==='history'&&<><div className="page-heading"><div><p className="eyebrow">YOUR PROGRESS</p><h1>Analysis history.</h1><p className="muted">Review past roles and track your resume improvements.</p></div><button className="primary" onClick={()=>go('new')}><Plus size={17}/> New analysis</button></div><section className="panel history-panel"><HistoryRows items={analyses} open={openReport} remove={deleteReport} full/></section></>}
      <footer>ResumeIQ <span>·</span> Built to make your next application more intentional <span className="footer-right">Estimated analysis · Not an ATS guarantee</span></footer>
    </div></main>
  </div>;
}
function Stat({icon:Icon,label,value,note}){return <div className="panel stat"><div className="stat-top"><span>{label}</span><Icon size={18}/></div><strong>{value}</strong><small>{note}</small></div>}
function Tip({n,title,text}){return <div className="tip"><span>{n}</span><div><b>{title}</b><p>{text}</p></div></div>}
function Step({n,title,text}){return <div className="step"><span>{n}</span><div><h3>{title}</h3><p className="muted">{text}</p></div></div>}
function Weight({name,value}){return <div className="weight"><div><span>{name}</span><b>{value}%</b></div><div className="progress"><i style={{width:`${value}%`}}/></div></div>}
function SkillGroup({title,items,type}){return <div className="skill-group"><b>{title} <span>{items?.length||0}</span></b><div className="skill-tags">{items?.length?items.map(x=><span className={`skill ${type}`} key={x}>{type==='good'?<Check size={12}/>:type==='bad'?<X size={12}/>:<Activity size={12}/>} {x}</span>):<small className="muted">No items identified</small>}</div></div>}
function HistoryRows({items,open,remove,full}){return items.length?<div className="history-list">{items.map(a=><div className="history-row" key={a._id}><div className="file-icon"><FileText/></div><div className="history-info"><b>{a.jobTitle||'Target role'}</b><span>{a.company||'Company not specified'} · {new Date(a.createdAt).toLocaleDateString()}</span></div><div className="history-score"><strong>{a.overallScore}</strong><small>/100</small></div><span className={`score-status ${a.overallScore>=85?'excellent':a.overallScore>=75?'good':a.overallScore>=60?'average':'low'}`}>{scoreLabel(a.overallScore)}</span><button className="icon-btn" title="View report" onClick={()=>open(a._id)}><ArrowRight size={17}/></button><button className="icon-btn danger" title="Delete" onClick={()=>remove(a._id)}><Trash2 size={16}/></button></div>)}</div>:<div className="empty"><div className="empty-icon"><FileText/></div><b>No analyses yet</b><p>Your completed reports will appear here.</p></div>}
function Empty({title,text,action}){return <div className="empty"><div className="empty-icon"><BarChart3/></div><b>{title}</b><p>{text}</p><button className="secondary" onClick={action}>Get started <ArrowRight size={15}/></button></div>}
export default App;
