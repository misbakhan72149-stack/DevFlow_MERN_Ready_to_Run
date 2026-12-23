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
  const [role, setRole] = useState("Developer");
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
    catch (e) { setError(e.response?.data?.message || "Could not load project team"); }
  }

  const myRole = members.find((m) => String(m.user?._id) === String(user?.id || user?._id))?.role
    || (String(selected?.owner?._id) === String(user?.id || user?._id) ? "Owner" : null);

  async function createProject(e) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      const response = await api.post("/projects", { name, description });
      setName(""); setDescription("");
      setNotice(response.data.status === "Approved"
        ? "Project created and approved. You can now assign team members."
        : "Project submitted successfully. It is waiting for Manager approval.");
      await load();
    } catch (e) { setError(e.response?.data?.message || "Create failed"); }
  }

  async function reviewProject(project, status) {
    const reason = status === "Rejected" ? (window.prompt("Reason for rejection (optional):") || "") : "";
    setError(""); setNotice("");
    try {
      const response = await api.patch(`/projects/${project._id}/approval`, { status, reason });
      setNotice(response.data.message);
      await load();
    } catch (e) { setError(e.response?.data?.message || "Could not review project"); }
  }

  async function addMember(e) {
    e.preventDefault(); setError(""); setNotice("");
    try {
      await api.post(`/projects/${selected._id}/members`, { email, role });
      setEmail(""); setRole("Developer");
      setNotice(role + " assigned to project.");
      await loadMembers(selected);
      await load();
    } catch (e) { setError(e.response?.data?.message || "Could not assign team member"); }
  }

  async function removeMember(id) {
    if (!window.confirm("Remove this member from the project?")) return;
    try {
      await api.delete(`/projects/${selected._id}/members/${id}`);
      setNotice("Member removed."); await loadMembers(selected);
    } catch (e) { setError(e.response?.data?.message || "Could not remove member"); }
  }

  async function deleteProject(project) {
    if (!window.confirm("Delete this project? Projects with tasks cannot be deleted.")) return;
    try {
      await api.delete(`/projects/${project._id}`);
      if (selected?._id === project._id) { setSelected(null); setMembers([]); }
      setNotice("Project deleted."); await load();
    } catch (e) { setError(e.response?.data?.message || "Delete failed"); }
  }

  const pending = rows.filter((project) => project.status === "Pending Approval");
  const approved = rows.filter((project) => project.status === "Approved");
  const rejected = rows.filter((project) => project.status === "Rejected");

  return <>
    <div className="heading"><div><small>WORKSPACE SETUP</small><h1>Projects & Teams</h1><p>Create projects, submit them for approval and assign your team.</p></div></div>
    {error && <p className="error">{error}</p>}
    {notice && <p className="success">{notice}</p>}

    <div className="columns">
      {(user?.role === "Developer" || user?.role === "Manager") && <form className="card" onSubmit={createProject}>
        <h2>Create project</h2>
        <label>Project name<input value={name} onChange={(e) => setName(e.target.value)} required /></label>
        <label>Description<textarea value={description} onChange={(e) => setDescription(e.target.value)} /></label>
        <button className="primary">Submit project</button>
        <p className="muted">{user?.role === "Manager" ? "Manager-created projects are approved immediately." : "Your project will remain pending until a Manager approves it."}</p>
      </form>}

      <section className="card">
        <h2>Project list ({rows.length})</h2>
        {!rows.length && <p className="muted">No projects are available yet.</p>}
        {rows.map((project) => <div className="row project-row" key={project._id}>
          <span><b>{project.name}</b><small>{project.description || "No description"} · Created by: {project.owner?.name || "Unknown"}</small>
            <small><b>{project.status || "Approved"}</b>{project.rejectionReason ? " · " + project.rejectionReason : ""}</small>
          </span>
          <div className="inline-actions">
            {user?.role === "Manager" && project.status === "Pending Approval" && <>
              <button className="primary" onClick={() => reviewProject(project, "Approved")}>Approve</button>
              <button onClick={() => reviewProject(project, "Rejected")}>Reject</button>
            </>}
            {project.status === "Approved" && <button onClick={() => loadMembers(project)}>Manage team</button>}
            {String(project.owner?._id) === String(user?.id || user?._id) && project.status === "Approved" && <button onClick={() => deleteProject(project)}>Delete</button>}
          </div>
        </div>)}
      </section>
    </div>

    {user?.role === "Manager" && <section className="card role-dashboard">
      <h2>Approval queue ({pending.length})</h2>
      {!pending.length && <p className="muted">No projects waiting for approval.</p>}
      {pending.map((project) => <div className="row" key={project._id}><span><b>{project.name}</b><small>Submitted by {project.owner?.name || "Developer"}</small></span><em>Pending Approval</em></div>)}
    </section>}

    {rejected.length > 0 && <section className="card">
      <h2>Rejected submissions</h2>
      {rejected.map((project) => <div className="row" key={project._id}><span><b>{project.name}</b><small>{project.rejectionReason || "No reason provided."}</small></span><em>Rejected</em></div>)}
    </section>}

    {selected && <section className="card team-panel">
      <div className="section-heading"><div><h2>Team: {selected.name}</h2><p className="muted">Your permission: <b>{myRole || "Member"}</b></p></div><button onClick={() => { setSelected(null); setMembers([]); }}>Close</button></div>
      {["Owner", "Admin"].includes(myRole) && <form className="member-form" onSubmit={addMember}>
        <label>Registered user's email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="teammate@example.com" required /></label>
        <label>Assign role<select value={role} onChange={(e) => setRole(e.target.value)}><option value="Developer">Developer</option><option value="Tester">Tester</option></select></label>
        <button className="primary">＋ Assign member</button>
      </form>}
      <div className="member-list">
        {members.map((member) => <div className="row" key={member._id || `owner-${member.user?._id}`}>
          <span><b>{member.user?.name || "Unknown user"}</b><small>{member.user?.email || ""} · Account role: {member.user?.role || "—"}</small></span>
          <div className="inline-actions"><em>{member.role}</em>
            {["Owner", "Admin"].includes(myRole) && member.role !== "Owner" && member._id && String(member.user?._id) !== String(user?.id || user?._id) && <button onClick={() => removeMember(member._id)}>Remove</button>}
          </div>
        </div>)}
      </div>
      <p className="muted">Assign only registered Developer and Tester accounts. Assigned users will see this approved project on their own dashboards.</p>
    </section>}
  </>;
}
