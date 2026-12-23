import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

const empty = { title: "", description: "", project: "", assignee: "", status: "To Do", priority: "Medium", dueDate: "" };
export default function Tasks() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]), [projects, setProjects] = useState([]), [members, setMembers] = useState([]);
  const [myRoles, setMyRoles] = useState({}), [form, setForm] = useState(empty), [search, setSearch] = useState("");
  const [status, setStatus] = useState(""), [show, setShow] = useState(false), [error, setError] = useState("");
  async function load() {
    try {
      const [taskRes, projectRes] = await Promise.all([api.get("/tasks", { params: { search, status } }), api.get("/projects")]);
      const approvedProjects = projectRes.data.filter((project) => !project.status || project.status === "Approved");
      setRows(taskRes.data); setProjects(approvedProjects);
      const roles = {};
      await Promise.all(approvedProjects.map(async p => {
        try {
          const list = (await api.get(`/projects/${p._id}/members`)).data;
          roles[p._id] = list.find(m => String(m.user?._id) === String(user?.id || user?._id))?.role
            || (String(p.owner?._id) === String(user?.id || user?._id) ? "Owner" : "Member");
        } catch { roles[p._id] = "Member"; }
      }));
      setMyRoles(roles);
      if ((!form.project || !approvedProjects.some((project) => project._id === form.project)) && approvedProjects[0]) setForm(x => ({ ...x, project: approvedProjects[0]._id }));
    } catch (e) { setError(e.response?.data?.message || "Load failed"); }
  }
  useEffect(() => { const timer = setTimeout(load, 120); return () => clearTimeout(timer); }, [search, status]);
  async function loadMembers(projectId) {
    try { setMembers((await api.get(`/projects/${projectId}/members`)).data); }
    catch (e) { setError(e.response?.data?.message || "Could not load project team"); setMembers([]); }
  }
  useEffect(() => { if (form.project) loadMembers(form.project); else setMembers([]); }, [form.project]);
  async function save(e) {
    e.preventDefault(); setError("");
    try { await api.post("/tasks", form); setShow(false); setForm({ ...empty, project: projects[0]?._id || "" }); await load(); }
    catch (e) { setError(e.response?.data?.message || "Create failed"); }
  }
  async function update(id, patch) {
    try { await api.put("/tasks/" + id, patch); await load(); }
    catch (e) { setError(e.response?.data?.message || "Update failed"); }
  }
  async function del(id) {
    if (!confirm("Delete task?")) return;
    try { await api.delete("/tasks/" + id); await load(); }
    catch (e) { setError(e.response?.data?.message || "Delete failed"); }
  }
  const canCreate = ["Owner", "Admin"].includes(myRoles[form.project]);
  return <>
    <div className="heading"><div><small>TEAM EXECUTION</small><h1>Tasks</h1><p>Create, assign and track development work.</p></div>{canCreate && <button className="primary" onClick={() => setShow(true)}>＋ Add task</button>}</div>
    {error && <p className="error">{error}</p>}
    <div className="filters"><input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} /><select value={status} onChange={e => setStatus(e.target.value)}><option value="">All statuses</option>{["To Do", "In Progress", "Review", "Done"].map(x => <option key={x}>{x}</option>)}</select></div>
    {rows.map(t => {
      const role = myRoles[t.project?._id] || "Member";
      return <article className="issue card" key={t._id}><div><Link to={"/tasks/" + t._id}><b>{t.title}</b></Link><p>{t.description}</p><small>{t.project?.name} · {t.assignee?.name || "Unassigned"} · Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "Not set"}</small></div>
        <div className="task-actions"><em>{t.priority}</em><select value={t.status} onChange={e => update(t._id, { status: e.target.value })}>{["To Do", "In Progress", "Review", "Done"].map(x => <option key={x}>{x}</option>)}</select>{["Owner", "Admin"].includes(role) && <button onClick={() => del(t._id)}>Delete</button>}</div>
      </article>;
    })}
    {!rows.length && <div className="card muted">No tasks found. Create a project first, then add tasks.</div>}
    {show && <div className="backdrop"><form className="modal card" onSubmit={save}><h2>Create task</h2>
      <label>Title<input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></label>
      <label>Description<textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>
      <label>Project<select value={form.project} onChange={e => setForm({ ...form, project: e.target.value, assignee: "" })} required><option value="">Select project</option>{projects.filter(p => ["Owner", "Admin"].includes(myRoles[p._id])).map(p => <option key={p._id} value={p._id}>{p.name}</option>)}</select></label>
      <label>Assign to<select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })}><option value="">Unassigned</option>{members.map(m => <option key={m.user?._id} value={m.user?._id}>{m.user?.name} ({m.role})</option>)}</select></label>
      <div className="fields"><label>Priority<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}>{["Low", "Medium", "High"].map(x => <option key={x}>{x}</option>)}</select></label><label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></label></div>
      <div className="actions"><button type="button" onClick={() => setShow(false)}>Cancel</button><button className="primary" disabled={!canCreate}>Create task</button></div>
      {!canCreate && <small>Select a project where you are Owner or Admin.</small>}
    </form></div>}
  </>;
}