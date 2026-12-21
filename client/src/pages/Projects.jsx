import { useEffect, useState } from "react";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function Projects() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selected, setSelected] = useState(null);
  const [members, setMembers] = useState([]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("Member");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    try { setRows((await api.get("/projects")).data); }
    catch (e) { setError(e.response?.data?.message || "Could not load projects"); }
  }
  useEffect(() => { load(); }, []);

  async function loadMembers(project) {
    setSelected(project);
    setError("");
    try { setMembers((await api.get(`/projects/${project._id}/members`)).data); }
    catch (e) { setError(e.response?.data?.message || "Could not load project members"); }
  }

  const myRole = members.find((m) => String(m.user?._id) === String(user?.id || user?._id))?.role
    || (String(selected?.owner?._id) === String(user?.id || user?._id) ? "Owner" : null);

  async function createProject(e) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      await api.post("/projects", { name, description });
      setName(""); setDescription(""); setNotice("Project created successfully."); await load();
    } catch (e) { setError(e.response?.data?.message || "Create failed"); }
  }
  async function addMember(e) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      await api.post(`/projects/${selected._id}/members`, { email, role });
      setEmail(""); setRole("Member"); setNotice("Team member added."); await loadMembers(selected);
    } catch (e) { setError(e.response?.data?.message || "Could not add member"); }
  }
  async function changeRole(memberId, nextRole) {
    setError(""); setNotice("");
    try {
      await api.patch(`/projects/${selected._id}/members/${memberId}`, { role: nextRole });
      setNotice("Member role updated."); await loadMembers(selected);
    } catch (e) { setError(e.response?.data?.message || "Could not update role"); }
  }
  async function removeMember(memberId) {
    if (!confirm("Remove this member from the project?")) return;
    setError(""); setNotice("");
    try {
      await api.delete(`/projects/${selected._id}/members/${memberId}`);
      setNotice("Member removed."); await loadMembers(selected);
    } catch (e) { setError(e.response?.data?.message || "Could not remove member"); }
  }
  async function deleteProject(project) {
    if (!confirm("Delete this project? Projects with tasks cannot be deleted.")) return;
    setError(""); setNotice("");
    try { await api.delete(`/projects/${project._id}`); if (selected?._id === project._id) { setSelected(null); setMembers([]); } setNotice("Project deleted."); await load(); }
    catch (e) { setError(e.response?.data?.message || "Delete failed"); }
  }

  return <>
    <div className="heading"><div><small>WORKSPACE SETUP</small><h1>Projects & Teams</h1><p>Create projects and collaborate with your team.</p></div></div>
    {error && <p className="error">{error}</p>}{notice && <p className="success">{notice}</p>}
    <div className="columns">
      <form className="card" onSubmit={createProject}>
        <h2>Create project</h2>
        <label>Project name<input value={name} onChange={e => setName(e.target.value)} required /></label>
        <label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} /></label>
        <button className="primary">Create project</button>
      </form>
      <section className="card">
        <h2>Your projects ({rows.length})</h2>
        {!rows.length && <p className="muted">No projects yet. Create your first project.</p>}
        {rows.map(p => <div className="row project-row" key={p._id}>
          <span><b>{p.name}</b><small>{p.description || "No description"} · Owner: {p.owner?.name || "Unknown"}</small></span>
          <div className="inline-actions"><button onClick={() => loadMembers(p)}>Manage team</button>{String(p.owner?._id) === String(user?.id || user?._id) && <button onClick={() => deleteProject(p)}>Delete</button>}</div>
        </div>)}
      </section>
    </div>
    {selected && <section className="card team-panel">
      <div className="section-heading"><div><h2>Team: {selected.name}</h2><p className="muted">Your permission: <b>{myRole || "Member"}</b></p></div><button onClick={() => { setSelected(null); setMembers([]); }}>Close</button></div>
      {["Owner", "Admin"].includes(myRole) && <form className="member-form" onSubmit={addMember}>
        <label>Registered user's email<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="teammate@example.com" required /></label>
        <label>Project role<select value={role} onChange={e => setRole(e.target.value)}><option value="Member">Member</option><option value="Admin">Admin</option></select></label>
        <button className="primary">＋ Add member</button>
      </form>}
      <div className="member-list">
        {members.map(m => <div className="row" key={m._id || `owner-${m.user?._id}`}>
          <span><b>{m.user?.name || "Unknown user"}</b><small>{m.user?.email || ""}</small></span>
          <div className="inline-actions">
            {myRole === "Owner" && m.role !== "Owner" && m._id && <select value={m.role} onChange={e => changeRole(m._id, e.target.value)}><option value="Member">Member</option><option value="Admin">Admin</option></select>}
            <em>{m.role}</em>
            {["Owner", "Admin"].includes(myRole) && m.role !== "Owner" && m._id && (myRole === "Owner" || m.role !== "Admin") && <button onClick={() => removeMember(m._id)}>Remove</button>}
          </div>
        </div>)}
      </div>
      <p className="muted">Only registered DevFlow users can be added. Owners manage roles; Admins can add or remove regular members.</p>
    </section>}
  </>;
}