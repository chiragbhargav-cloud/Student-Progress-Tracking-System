import React, { useEffect, useMemo, useState } from 'react';

const API_BASE = 'https://student-progress-tracking-system-1-apey.onrender.com/api';
const BASE_COURSES = [
  'B.Tech', 'BCA', 'B.Sc', 'M.Tech', 'MCA',
  'BBA', 'BCom', 'MCom', 'MBA', 'BPharma', 'MPharma',
];

const COURSES = Object.fromEntries([
  'None',
  'CSE', 'IT', 'ECE', 'ME', 'Artificial Intelligence', 'Machine Learning',
  'Data Science', 'Computer Science', 'Information Technology', 'Cybersecurity',
  'Software Engineering', 'Electronics & Communication',
  'Mechanical Engineering', 'Civil Engineering',
].map((branch) => [branch, branch === 'None' ? ['None', ...BASE_COURSES] : [...BASE_COURSES]]));

const COLORS = ['bg-violet-100 text-violet-700', 'bg-sky-100 text-sky-700', 'bg-amber-100 text-amber-700', 'bg-emerald-100 text-emerald-700', 'bg-rose-100 text-rose-700'];

async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('campus_auth_token');
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Cannot reach the backend. Start the API server and check the MongoDB connection.');
  }
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.error || `Backend request failed (${response.status}).`);
  return body;
}

function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const input = 'mt-2 h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100';

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const body = await apiRequest(`/auth/${mode}`, {
        method: 'POST',
        body: JSON.stringify(mode === 'register' ? values : { email: values.email, password: values.password }),
      });
      localStorage.setItem('campus_auth_token', body.token);
      localStorage.setItem('campus_auth_user', JSON.stringify(body.user));
      onAuthenticated(body.user);
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-[#17182f] p-4">
      <section className="w-full max-w-[430px] rounded-3xl bg-white p-7 shadow-2xl sm:p-9">
        <div className="mb-8 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-[14px] bg-violet-500 text-white"><Icon name="cap" /></span>
          <div><strong className="block text-lg">campus.</strong><span className="text-xs text-slate-400">Student progress workspace</span></div>
        </div>
        <p className="text-[10px] font-bold tracking-[.18em] text-violet-600">{mode === 'login' ? 'WELCOME BACK' : 'REGISTER AS TEACHER'}</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight">{mode === 'login' ? 'Sign in to continue' : 'Create your teacher account'}</h1>
        <form className="mt-6 space-y-4" onSubmit={submit}>
          {mode === 'register' && <label className="block text-xs font-semibold text-slate-600">Full name<input className={input} required maxLength={80} value={values.name} onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))} placeholder="Your name" /></label>}
          <label className="block text-xs font-semibold text-slate-600">Email<input className={input} type="email" required value={values.email} onChange={(event) => setValues((current) => ({ ...current, email: event.target.value }))} placeholder="you@example.com" /></label>
          <label className="block text-xs font-semibold text-slate-600">Password<input className={input} type="password" required minLength={6} value={values.password} onChange={(event) => setValues((current) => ({ ...current, password: event.target.value }))} placeholder="At least 6 characters" /></label>
          {error && <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
          <button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-violet-600 text-sm font-semibold text-white shadow-lg shadow-violet-200 disabled:opacity-60">{submitting ? 'Please wait…' : mode === 'login' ? 'Login' : 'Register as teacher'}</button>
        </form>
        <p className="mt-5 text-center text-xs text-slate-500">{mode === 'login' ? 'New here?' : 'Already have an account?'} <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }} className="font-semibold text-violet-700">{mode === 'login' ? 'Register' : 'Login'}</button></p>
      </section>
    </div>
  );
}

function Icon({ name, className = 'h-5 w-5' }) {
  const paths = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    people: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3.5 3.5 0 0 1 0 6.8M18 15a5 5 0 0 1 3 4.5V20" /></>,
    team: <><circle cx="12" cy="8" r="3.5" /><path d="M5 20v-1a7 7 0 0 1 14 0v1M4 5l1 1m15-1-1 1M3 12h2m14 0h2" /></>,
    chart: <><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 6-7" /><path d="M16 6h4v4" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14m-7-7 7 7-7 7" /></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    cap: <><path d="m2 10 10-5 10 5-10 5-10-5Z" /><path d="M6 12v5c3.5 3 8.5 3 12 0v-5m4-2v6" /></>,
    spark: <><path d="m12 3 1.8 5.4L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.6L12 3Zm7 12 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    award: <><circle cx="12" cy="8" r="5" /><path d="m8 12-1 9 5-3 5 3-1-9" /></>,
  };
  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0] || '').join('').toUpperCase();
}

function Avatar({ student, index = 0, small = false }) {
  return <span className={`grid shrink-0 place-items-center rounded-xl font-bold ${small ? 'h-9 w-9 text-[10px]' : 'h-11 w-11 text-xs'} ${COLORS[index % COLORS.length]}`}>{initials(student.name)}</span>;
}

function Metric({ label, value, sub, icon, color, change }) {
  return (
    <article className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_24px_rgba(27,39,75,.035)]">
      <div className="flex items-start justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><span className={`grid h-10 w-10 place-items-center rounded-xl ${color}`}><Icon name={icon} className="h-[19px] w-[19px]" /></span></div>
      <div className="mt-4 flex items-baseline gap-2"><strong className="text-[30px] font-bold tracking-tight text-slate-900">{value}</strong>{change && <span className="text-xs font-semibold text-emerald-600">{change}</span>}</div>
      <p className="mt-1 text-xs text-slate-400">{sub}</p>
    </article>
  );
}

function StudentForm({ student, students, branch, onSave, onClose }) {
  const defaultBranch = branch && COURSES[branch] ? branch : Object.keys(COURSES)[0];
  const existingTeams = [...new Set((students || []).map((entry) => entry.team?.trim()).filter(Boolean))].sort();
  const [values, setValues] = useState(() => ({
    name: student?.name || '', roll: student?.roll || '', branch: COURSES[student?.branch] ? student.branch : defaultBranch,
    course: COURSES[student?.branch]?.includes(student?.course) ? student.course : COURSES[COURSES[student?.branch] ? student.branch : defaultBranch][0], team: student?.team || '',
    role: student?.role || 'Member', individual: student?.individual ?? 20, teamMarks: student?.teamMarks ?? 7,
    attendance: student?.attendance ?? 90, progress: student?.progress ?? 70,
  }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const courses = COURSES[values.branch] || [];
  function update(event) {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value, ...(name === 'branch' ? { course: COURSES[value][0] } : {}) }));
    setError('');
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    const result = await onSave({
      ...values, name: values.name.trim(), roll: values.roll.trim(), team: values.team.trim(),
      individual: Number(values.individual), teamMarks: Number(values.teamMarks),
      attendance: Number(values.attendance), progress: Number(values.progress),
    }, student);
    if (result.error) {
      setError(result.error);
      setSaving(false);
    }
  }
  const input = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100';
  const label = 'block text-xs font-semibold text-slate-600';
  return (
    <div className="fixed inset-0 z-30 grid place-items-center overflow-y-auto bg-slate-950/45 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <section role="dialog" aria-modal="true" aria-labelledby="student-form-title" className="my-auto w-full max-w-[560px] rounded-3xl bg-white shadow-2xl">
        <form onSubmit={submit} className="p-6 sm:p-8">
          <div className="mb-6 flex items-start justify-between">
            <div><p className="mb-2 text-[10px] font-bold tracking-[.18em] text-violet-600">STUDENT PROFILE</p><h2 id="student-form-title" className="text-2xl font-bold tracking-tight text-slate-900">{student ? 'Update student' : 'Add a student'}</h2><p className="mt-1 text-sm text-slate-500">Add student details and internal assessment marks.</p></div>
            <button type="button" onClick={onClose} aria-label="Close dialog" className="grid h-9 w-9 place-items-center rounded-xl bg-slate-100 text-slate-500 hover:bg-slate-200"><Icon name="close" className="h-4 w-4" /></button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <label className={`${label} col-span-2`}>Full name<input className={input} name="name" required maxLength={80} value={values.name} onChange={update} placeholder="e.g. Aanya Sharma" /></label>
            <label className={label}>Roll number<input className={input} name="roll" required maxLength={30} value={values.roll} onChange={update} placeholder="e.g. CS2409" /></label>
            <label className={label}>Branch<select className={input} name="branch" value={values.branch} onChange={update}>{Object.keys(COURSES).map((b) => <option key={b} value={b}>{b}</option>)}</select></label>
            <label className={`${label} col-span-2`}>Course<select className={input} name="course" value={values.course} onChange={update}>{courses.map((course) => <option key={course}>{course}</option>)}</select></label>
            <label className={label}>Team <span className="font-normal text-slate-400">(optional)</span><input className={input} name="team" list="existing-team-names" maxLength={50} value={values.team} onChange={update} placeholder="No team / leave blank" /><datalist id="existing-team-names">{existingTeams.map((teamName) => <option key={teamName} value={teamName} />)}</datalist></label>
            <label className={label}>Team role<select className={input} name="role" value={values.role} onChange={update}><option>Member</option><option>Leader</option></select></label>
            <label className={label}>Individual marks <span className="font-normal text-slate-400">/ 30</span><input className={input} name="individual" type="number" min="0" max="30" step="1" required value={values.individual} onChange={update} /></label>
            <label className={label}>Team marks <span className="font-normal text-slate-400">/ 10</span><input className={input} name="teamMarks" type="number" min="0" max="10" step="1" required value={values.teamMarks} onChange={update} /></label>
            <label className={label}>Attendance <span className="font-normal text-slate-400">%</span><input className={input} name="attendance" type="number" min="0" max="100" required value={values.attendance} onChange={update} /></label>
            <label className={label}>Course progress <span className="font-normal text-slate-400">%</span><input className={input} name="progress" type="number" min="0" max="100" required value={values.progress} onChange={update} /></label>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-violet-50 px-4 py-3 text-xs"><span className="font-medium text-violet-800">Internal assessment total</span><strong className="text-sm font-bold text-violet-800">{Number(values.individual || 0) + Number(values.teamMarks || 0)} / 40</strong></div>
          {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-5">
            <button type="button" onClick={onClose} className="h-11 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
            <button type="submit" disabled={saving} className="h-11 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-200 hover:bg-violet-700 disabled:cursor-wait disabled:opacity-60">{saving ? 'Saving…' : student ? 'Save changes' : 'Add student'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('campus_auth_user') || 'null');
    } catch {
      return null;
    }
  });
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('Overview');
  const [branch, setBranch] = useState('All branches');
  const [course, setCourse] = useState('All courses');
  const [search, setSearch] = useState('');
  const [formStudent, setFormStudent] = useState(null);
  const [adding, setAdding] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    if (!user || !localStorage.getItem('campus_auth_token')) {
      setLoading(false);
      return () => { active = false; };
    }
    setLoading(true);
    apiRequest('/auth/me')
      .then(({ user: verifiedUser }) => {
        if (active) {
          localStorage.setItem('campus_auth_user', JSON.stringify(verifiedUser));
        }
      })
      .catch(() => {
        if (active) {
          localStorage.removeItem('campus_auth_token');
          localStorage.removeItem('campus_auth_user');
          setUser(null);
        }
      });
    apiRequest('/students')
      .then(({ students: loadedStudents }) => {
        if (active) setStudents(loadedStudents);
      })
      .catch((error) => {
        if (active) setNotice(error.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const availableCourses = branch === 'All branches' ? [...new Set(Object.values(COURSES).flat())] : (COURSES[branch] || []);
  const filtered = useMemo(() => students.filter((s) => (branch === 'All branches' || s.branch === branch)
    && (course === 'All courses' || s.course === course)
    && `${s.name} ${s.roll} ${s.team} ${s.course}`.toLowerCase().includes(search.trim().toLowerCase())), [students, branch, course, search]);
  const average = filtered.length ? (filtered.reduce((sum, s) => sum + s.individual + s.teamMarks, 0) / filtered.length).toFixed(1) : '0.0';
  const teamCount = new Set(filtered.map((s) => s.team).filter(Boolean)).size;
  const excellentCount = filtered.filter((s) => s.individual + s.teamMarks >= 32).length;
  const teams = useMemo(() => Object.values(filtered.reduce((groups, student) => {
    const key = student.team || 'No team assigned';
    if (!groups[key]) groups[key] = { name: key, members: [], branch: student.branch, course: student.course };
    groups[key].members.push(student);
    return groups;
  }, {})), [filtered]);

  async function saveStudent(values, student) {
    try {
      const path = student ? `/students/${encodeURIComponent(student.id)}` : '/students';
      const { student: savedStudent } = await apiRequest(path, {
        method: student ? 'PUT' : 'POST',
        body: JSON.stringify(values),
      });
      setStudents((current) => student
        ? current.map((entry) => entry.id === student.id ? savedStudent : entry)
        : [...current, savedStudent]);
      setNotice('');
      setFormStudent(null);
      setAdding(false);
      return { error: '' };
    } catch (error) {
      return { error: error.message };
    }

  }

  function exportCsv() {
    const headers = ['Roll number', 'Student name', 'Branch', 'Course', 'Team', 'Team role', 'Individual marks / 30', 'Team marks / 10', 'Internal total / 40', 'Attendance %', 'Progress %'];
    const rows = filtered.map((s) => [s.roll, s.name, s.branch, s.course, s.team, s.role, s.individual, s.teamMarks, s.individual + s.teamMarks, s.attendance, s.progress]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'campus-student-progress.csv';
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const nav = [{ label: 'Overview', icon: 'grid' }, { label: 'Students', icon: 'people' }, { label: 'Teams', icon: 'team' }];
  const button = 'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition';
  const select = 'h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100';
  const userInitials = user ? initials(user.name) : '';
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'User';

  async function logout() {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
    } catch {
      // Local logout is still safe if the backend is unavailable.
    }
    localStorage.removeItem('campus_auth_token');
    localStorage.removeItem('campus_auth_user');
    setUser(null);
  }

  if (!user) return <AuthScreen onAuthenticated={setUser} />;

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <aside className="fixed inset-y-0 left-0 z-10 hidden w-[250px] flex-col bg-[#17182f] px-5 pb-5 pt-7 text-white lg:flex">
        <a href="#" className="flex items-center gap-3 px-2 text-lg font-bold tracking-tight text-white no-underline"><span className="grid h-10 w-10 place-items-center rounded-[14px] bg-violet-500"><Icon name="cap" /></span>campus<span className="-ml-3 text-violet-400">.</span></a>
        <p className="mb-3 ml-2 mt-12 text-[10px] font-bold tracking-[.18em] text-slate-500">ACADEMIC SPACE</p>
        <nav className="grid gap-1.5" aria-label="Main navigation">
          {nav.map((item) => <button key={item.label} type="button" onClick={() => setView(item.label)} aria-current={view === item.label ? 'page' : undefined} className={`flex h-12 items-center gap-3 rounded-xl px-3 text-left text-sm font-medium transition ${view === item.label ? 'bg-violet-500 text-white shadow-lg shadow-violet-950/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`}><Icon name={item.icon} className="h-[18px] w-[18px]" />{item.label}{item.label === 'Students' && <span className="ml-auto rounded-lg bg-white/10 px-2 py-0.5 text-[11px]">{students.length}</span>}</button>)}
        </nav>
        <div className="mt-auto rounded-2xl border border-white/10 bg-white/[.04] p-4"><div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300"><Icon name="spark" className="h-4 w-4" /></div><p className="text-xs font-semibold">A better view of progress</p><p className="mt-1.5 text-[11px] leading-5 text-slate-400">Keep every student and team moving forward.</p></div>
        <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-400/20 text-xs font-bold text-violet-200">{userInitials}</span><span className="min-w-0"><strong className="block truncate text-xs">{user.name}</strong><span className="mt-1 block truncate text-[10px] text-slate-400">{user.role === 'admin' ? 'Admin' : 'Teacher'} · {user.email}</span></span><button type="button" onClick={logout} className="ml-auto rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-400 hover:bg-white/10 hover:text-white" title="Logout">Logout</button></div>
      </aside>

      <div className="lg:ml-[250px]">
        <header className="flex h-[72px] items-center justify-between border-b border-slate-100 bg-white px-4 sm:px-7 lg:px-10">
          <div className="flex items-center gap-2 text-xs text-slate-400"><span>Workspace</span><span>/</span><strong className="text-slate-700">{view}</strong></div>
          <div className="flex items-center gap-3 sm:gap-5"><span className="hidden text-xs font-medium text-slate-500 sm:block">Academic year 2025–26</span><button type="button" onClick={logout} title={`Logout ${user.name}`} className="grid h-9 w-9 place-items-center rounded-full bg-amber-100 text-[11px] font-bold text-amber-800">{userInitials}</button></div>
        </header>
        <nav className="flex gap-2 border-b border-slate-100 bg-white px-4 py-2 lg:hidden" aria-label="Main navigation">{nav.map((item) => <button type="button" key={item.label} onClick={() => setView(item.label)} className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold ${view === item.label ? 'bg-violet-50 text-violet-700' : 'text-slate-500'}`}><Icon name={item.icon} className="h-4 w-4" />{item.label}</button>)}</nav>
        <main className="mx-auto max-w-[1440px] px-4 pb-12 pt-6 sm:px-7 lg:px-10 lg:pt-9">
          {notice && <div role="alert" className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{notice}</div>}
          {loading && <div role="status" className="mb-5 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-sm text-violet-800">Connecting to the student records database…</div>}
          <div className="mb-7 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
            <div><p className="mb-2 text-[10px] font-bold tracking-[.2em] text-violet-600">STUDENT SUCCESS, IN ONE PLACE</p><h1 className="text-[27px] font-bold tracking-tight text-slate-900 sm:text-[32px]">{view === 'Overview' ? `Good morning, ${firstName} ` : view}<span className="text-amber-400">{view === 'Overview' ? '✦' : ''}</span></h1><p className="mt-1.5 text-sm text-slate-500">{view === 'Overview' ? 'Here’s what’s happening across your department today.' : view === 'Teams' ? 'Track collaboration and team assessment at a glance.' : 'Manage academic progress and internal assessments.'}</p></div>
            <div className="flex flex-wrap items-center gap-2.5">
              <label><span className="sr-only">Filter by branch</span><select className={select} value={branch} onChange={(e) => { setBranch(e.target.value); setCourse('All courses'); }}><option>All branches</option>{Object.keys(COURSES).map((b) => <option key={b}>{b}</option>)}</select></label>
              <label><span className="sr-only">Filter by course</span><select className={`${select} max-w-[190px]`} value={course} onChange={(e) => setCourse(e.target.value)}><option>All courses</option>{availableCourses.map((c) => <option key={c}>{c}</option>)}</select></label>
              <button type="button" onClick={() => setAdding(true)} className={`${button} bg-violet-600 text-white shadow-lg shadow-violet-200 hover:bg-violet-700`}><Icon name="plus" className="h-4 w-4" /><span className="hidden sm:inline">Add student</span><span className="sm:hidden">Add</span></button>
            </div>
          </div>

          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            <Metric label="Students" value={filtered.length} sub={`${students.length} across all branches`} icon="people" color="bg-violet-50 text-violet-600" change="+12%" />
            <Metric label="Avg. internal marks" value={`${average}`} sub="Out of 40 marks" icon="award" color="bg-blue-50 text-blue-600" change="+4.2%" />
            <Metric label="Active teams" value={teamCount} sub="Collaborating this semester" icon="team" color="bg-emerald-50 text-emerald-600" />
            <Metric label="High performers" value={excellentCount} sub="Scored 32 or higher" icon="chart" color="bg-amber-50 text-amber-600" />
          </div>

          {view === 'Overview' && (
            <>
              <section className="relative mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-[#252352] via-[#3a3280] to-[#6d55d9] p-6 text-white shadow-xl shadow-violet-200/50 sm:p-8">
                <div className="relative z-[1] flex flex-col justify-between gap-6 md:flex-row md:items-center"><div className="max-w-[510px]"><span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-violet-100"><Icon name="spark" className="h-3.5 w-3.5" />SEMESTER 4 · SPRING 2026</span><h2 className="text-2xl font-bold leading-tight tracking-tight sm:text-[30px]">Small steps. Strong futures.</h2><p className="mt-2 max-w-md text-sm leading-6 text-violet-100/80">Your students are making meaningful progress. Review marks, celebrate team wins, and keep everyone on track.</p></div><button type="button" onClick={() => setView('Students')} className="inline-flex h-11 w-fit items-center gap-2 rounded-xl bg-white px-4 text-sm font-semibold text-violet-800 transition hover:bg-violet-50">Review students<Icon name="arrow" className="h-4 w-4" /></button></div>
                <div aria-hidden="true" className="absolute -right-8 -top-20 h-72 w-72 rounded-full border border-white/10" /><div aria-hidden="true" className="absolute -right-2 -top-14 h-60 w-60 rounded-full border border-white/10" /><div aria-hidden="true" className="absolute -bottom-28 right-40 h-56 w-56 rounded-full bg-white/[.035]" />
              </section>
              <div className="mb-6 grid gap-5 xl:grid-cols-[1.3fr_.7fr]">
                <section aria-labelledby="marks-title" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_24px_rgba(27,39,75,.035)] sm:p-6">
                  <div className="flex items-start justify-between"><div><h2 id="marks-title" className="text-base font-bold text-slate-900">Internal marks overview</h2><p className="mt-1 text-xs text-slate-400">Top scoring students · out of 40</p></div><span className="rounded-lg bg-violet-50 px-2.5 py-1.5 text-[10px] font-semibold text-violet-700">{course === 'All courses' ? 'All courses' : course}</span></div>
                  <div className="mt-6 grid h-[200px] grid-cols-4 items-end gap-3 border-b border-slate-100 px-1 sm:grid-cols-8 sm:gap-5">
                    {[...filtered].sort((a, b) => b.individual + b.teamMarks - a.individual - a.teamMarks).slice(0, 8).map((s, i) => { const total = s.individual + s.teamMarks; return <div key={s.id} title={`${s.name}: ${total}/40`} className="flex h-full flex-col items-center justify-end gap-2"><span className="text-[10px] font-semibold text-slate-500">{total}</span><div className="flex w-full max-w-12 items-end overflow-hidden rounded-t-lg bg-violet-50" style={{ height: `${Math.max(28, total / 40 * 145)}px` }}><div className={`h-full w-full rounded-t-lg ${i === 0 ? 'bg-gradient-to-t from-violet-700 to-violet-400' : 'bg-gradient-to-t from-violet-500 to-violet-300'}`} /></div><span className="w-full truncate pb-2 text-center text-[10px] text-slate-400">{s.name.split(' ')[0]}</span></div>; })}
                    {!filtered.length && <p className="col-span-full self-center text-center text-sm text-slate-400">No students match these filters.</p>}
                  </div>
                  <div className="mt-4 flex items-center justify-between text-[10px] text-slate-400"><span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-violet-500" />Internal assessment total</span><span>Individual / 30 + team / 10</span></div>
                </section>
                <section aria-labelledby="teams-title" className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_24px_rgba(27,39,75,.035)] sm:p-6">
                  <div className="flex items-center justify-between"><div><h2 id="teams-title" className="text-base font-bold text-slate-900">Team spotlight</h2><p className="mt-1 text-xs text-slate-400">Progress by project group</p></div><button type="button" onClick={() => setView('Teams')} className="flex items-center gap-1 text-xs font-semibold text-violet-700">All teams<Icon name="arrow" className="h-3 w-3" /></button></div>
                  <div className="mt-5 space-y-4">{teams.slice(0, 4).map((team, i) => { const score = Math.round(team.members.reduce((sum, s) => sum + s.individual + s.teamMarks, 0) / team.members.length); return <div key={team.name}><div className="mb-2 flex items-center justify-between"><div className="flex min-w-0 items-center gap-2.5"><span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${COLORS[i % COLORS.length]}`}><Icon name="team" className="h-4 w-4" /></span><span className="min-w-0"><strong className="block truncate text-xs font-semibold text-slate-800">{team.name}</strong><span className="text-[10px] text-slate-400">{team.members.length} members · {team.branch}</span></span></div><strong className="text-xs text-slate-600">{score}/40</strong></div><div className="h-1.5 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-violet-500" style={{ width: `${score / 40 * 100}%` }} /></div></div>; })}{!teams.length && <p className="py-8 text-center text-sm text-slate-400">No teams in this selection.</p>}</div>
                  <div className="mt-5 rounded-xl bg-amber-50 px-3 py-3 text-[11px] leading-5 text-amber-900"><span className="font-semibold">Quick tip</span> · Add team marks separately to recognize collaboration fairly.</div>
                </section>
              </div>
              <section aria-labelledby="recent-students-title" className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_24px_rgba(27,39,75,.035)]">
                <div className="flex items-center justify-between px-5 py-5 sm:px-6"><div><h2 id="recent-students-title" className="text-base font-bold text-slate-900">Student performance</h2><p className="mt-1 text-xs text-slate-400">Quick snapshot of internal assessment results</p></div><button type="button" onClick={() => setView('Students')} className="flex items-center gap-1 text-xs font-semibold text-violet-700">View all<Icon name="arrow" className="h-3 w-3" /></button></div>
                <StudentTable students={[...filtered].sort((a, b) => (b.individual + b.teamMarks) - (a.individual + a.teamMarks)).slice(0, 5)} onEdit={setFormStudent} />
              </section>
            </>
          )}

          {view === 'Students' && <section aria-label="Student directory" className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-[0_8px_24px_rgba(27,39,75,.035)]">
            <div className="flex flex-col gap-3 border-b border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6"><div><h2 className="text-base font-bold">Student directory</h2><p className="mt-1 text-xs text-slate-400">Edit individual or team marks at any time.</p></div><div className="flex flex-wrap items-center gap-2"><label className="flex h-10 min-w-[190px] items-center gap-2 rounded-xl border border-slate-200 px-3 text-slate-400"><Icon name="search" className="h-4 w-4" /><span className="sr-only">Search students</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search students..." className="min-w-0 flex-1 text-xs text-slate-700 outline-none placeholder:text-slate-400" /></label><button type="button" onClick={exportCsv} className={`${button} h-10 border border-slate-200 px-3 text-xs text-slate-600 hover:border-violet-200 hover:text-violet-700`}><Icon name="download" className="h-4 w-4" />Export CSV</button></div></div>
            <StudentTable students={filtered} onEdit={setFormStudent} />
            <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">Showing {filtered.length} of {students.length} students</div>
          </section>}

          {view === 'Teams' && <section aria-label="Project teams" className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">{teams.map((team, i) => {
            const leader = team.members.find((s) => s.role === 'Leader');
            const mean = (team.members.reduce((sum, s) => sum + s.individual + s.teamMarks, 0) / team.members.length).toFixed(1);
            return <article key={team.name} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-[0_8px_24px_rgba(27,39,75,.035)] sm:p-6"><div className="flex items-start justify-between"><span className={`grid h-11 w-11 place-items-center rounded-xl ${COLORS[i % COLORS.length]}`}><Icon name="team" /></span><span className="rounded-lg bg-emerald-50 px-2.5 py-1.5 text-[10px] font-semibold text-emerald-700">Active</span></div><h2 className="mt-4 text-lg font-bold">{team.name}</h2><p className="mt-1 text-xs text-slate-400">{team.branch} · {team.course}</p><div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-slate-50 p-3"><span className="text-[10px] font-medium text-slate-400">TEAM AVERAGE</span><strong className="mt-1 block text-lg">{mean}<span className="ml-1 text-xs font-medium text-slate-400">/ 40</span></strong></div><div className="rounded-xl bg-slate-50 p-3"><span className="text-[10px] font-medium text-slate-400">TEAM MEMBERS</span><strong className="mt-1 block text-lg">{team.members.length}</strong></div></div><div className="mt-5 border-t border-slate-100 pt-4"><div className="mb-3 flex items-center justify-between text-[10px] font-semibold text-slate-400"><span>TEAM ROSTER</span><span>INDIVIDUAL + TEAM</span></div><div className="space-y-3">{team.members.map((s) => <div key={s.id} className="flex items-center gap-2.5"><Avatar student={s} index={i} small /><span className="min-w-0 flex-1"><strong className="block truncate text-xs font-semibold">{s.name}{s.id === leader?.id && <span className="ml-2 rounded bg-amber-50 px-1.5 py-0.5 text-[9px] text-amber-700">Leader</span>}</strong><span className="mt-0.5 block text-[10px] text-slate-400">{s.roll}</span></span><strong className="text-xs">{s.individual + s.teamMarks}<span className="font-normal text-slate-400">/40</span></strong><button type="button" onClick={() => setFormStudent(s)} aria-label={`Edit ${s.name}`} className="rounded-lg px-2 py-1 text-[10px] font-semibold text-violet-700 hover:bg-violet-50">Edit</button></div>)}</div></div></article>;
          })}{!teams.length && <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-400">No teams found for the selected branch and course.</div>}</section>}
        </main>
      </div>
      {(adding || formStudent) && <StudentForm key={formStudent?.id || 'new-student'} student={formStudent} students={students} branch={branch === 'All branches' ? 'CSE' : branch} onSave={saveStudent} onClose={() => { setAdding(false); setFormStudent(null); }} />}
    </div>
  );
}

function StudentTable({ students, onEdit }) {
  return <div className="overflow-x-auto"><table className="w-full min-w-[790px] border-collapse text-left">
    <thead><tr className="bg-slate-50/80 text-[10px] font-bold tracking-wide text-slate-400"><th className="px-5 py-3">STUDENT</th><th className="px-3 py-3">BRANCH / COURSE</th><th className="px-3 py-3">TEAM</th><th className="px-3 py-3">INDIVIDUAL</th><th className="px-3 py-3">TEAM MARKS</th><th className="px-3 py-3">INTERNAL / 40</th><th className="px-5 py-3 text-right">ACTION</th></tr></thead>
    <tbody>{students.map((s, i) => { const total = s.individual + s.teamMarks; return <tr key={s.id} className="border-t border-slate-100 transition hover:bg-slate-50/60"><td className="px-5 py-3.5"><div className="flex items-center gap-3"><Avatar student={s} index={i} small /><span><strong className="block whitespace-nowrap text-xs font-semibold text-slate-800">{s.name}</strong><span className="mt-1 block text-[10px] text-slate-400">{s.roll}</span></span></div></td><td className="px-3 py-3.5"><strong className="block text-xs font-semibold text-slate-700">{s.branch}</strong><span className="mt-1 block text-[10px] text-slate-400">{s.course}</span></td><td className="px-3 py-3.5"><strong className="block text-xs font-medium text-slate-700">{s.team || '—'}</strong><span className={`mt-1 inline-block text-[10px] ${s.role === 'Leader' ? 'font-semibold text-amber-600' : 'text-slate-400'}`}>{s.role}</span></td><td className="px-3 py-3.5 text-xs font-semibold text-slate-600">{s.individual}<span className="text-slate-400"> / 30</span></td><td className="px-3 py-3.5 text-xs font-semibold text-slate-600">{s.teamMarks}<span className="text-slate-400"> / 10</span></td><td className="px-3 py-3.5"><span className="inline-flex items-center gap-2"><strong className={`text-sm ${total >= 32 ? 'text-emerald-700' : total < 24 ? 'text-amber-700' : 'text-slate-800'}`}>{total}<span className="text-slate-400">/ 40</span></strong><span className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-100"><span className="block h-full rounded-full bg-violet-500" style={{ width: `${total / 40 * 100}%` }} /></span></span></td><td className="px-5 py-3.5 text-right"><button type="button" onClick={() => onEdit(s)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-[10px] font-semibold text-slate-600 hover:border-violet-200 hover:text-violet-700">Edit marks</button></td></tr>; })}
      {!students.length && <tr><td colSpan="7" className="px-5 py-12 text-center text-sm text-slate-400">No students found. Try another filter or add a student.</td></tr>}</tbody>
  </table></div>;
}

export default App;
