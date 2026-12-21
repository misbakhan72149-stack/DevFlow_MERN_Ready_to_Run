import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";
import { useAuth } from "../context/AuthContext";

export default function TaskDetail() {
  const { id } = useParams(), { user } = useAuth();
  const [data, setData] = useState(null), [members, setMembers] = useState([]);
  const [message, setMessage] = useState(""), [error, setError] = useState("");
  async function load() {
    try {
      const taskData = (await api.get("/tasks/" + id)).data;
      setData(taskData);
      setMembers((await api.get(`/projects/${taskData.task.project._id}/members`)).data);
    } catch (e) { setError(e.response?.data?.message || "Load failed"); }
  }
  useEffect(() => { load(); }, [id]);
  async function update(patch) {
    try { await api.put("/tasks/" + id, patch); await load(); }
    catch (e) { setError(e.response?.data?.message || "Update failed"); }
  }
  async function comment(e) {
    e.preventDefault();
    try { await api.post("/tasks/" + id + "/comments", { message }); setMessage(""); await load(); }
    catch (e) { setError(e.response?.data?.message || "Comment failed"); }
  }
  if (!data) return <div className="card">{error || "Loading task..."}</div>;
  const task = data.task;
  const myRole = members.find(m => String(m.user?._id) === String(user?.id || user?._id))?.role
    || (String(task.project?.owner) === String(user?.id || user?._id) ? "Owner" : "Member");
  const canManage = ["Owner", "Admin"].includes(myRole);
  return <>
    <div className="heading"><div><small>TASK DETAIL · {task.project?.name}</small><h1>{task.title}</h1><p>Created by {task.createdBy?.name}</p></div><Link to="/tasks">← Back to tasks</Link></div>
    {error && <p className="error">{error}</p>}
    <div className="columns"><section className="card"><h2>Description</h2><p>{task.description || "No description provided."}</p>
      <div className="fields"><label>Status<select value={task.status} onChange={e => update({ status: e.target.value })}>{["To Do", "In Progress", "Review", "Done"].map(x => <option key={x}>{x}</option>)}</select></label>
      {canManage && <><label>Priority<select value={task.priority} onChange={e => update({ priority: e.target.value })}>{["Low", "Medium", "High"].map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Assignee<select value={task.assignee?._id || ""} onChange={e => update({ assignee: e.target.value })}><option value="">Unassigned</option>{members.map(m => <option key={m.user?._id} value={m.user?._id}>{m.user?.name}</option>)}</select></label></>}
      </div>
      <h2>Comments ({data.comments.length})</h2>{data.comments.map(c => <div className="row" key={c._id}><span><b>{c.author?.name}</b><small>{new Date(c.createdAt).toLocaleString()}</small><p>{c.message}</p></span></div>)}
      <form className="comment" onSubmit={comment}><input value={message} onChange={e => setMessage(e.target.value)} placeholder="Add a comment..." required /><button className="primary">Post</button></form>
    </section><aside className="card"><h2>Task information</h2><p>Priority: <b>{task.priority}</b></p><p>Status: <b>{task.status}</b></p><p>Assignee: <b>{task.assignee?.name || "Unassigned"}</b></p><p>Due: {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "Not set"}</p><p>Created: {new Date(task.createdAt).toLocaleDateString()}</p><p>Your project role: <b>{myRole}</b></p></aside></div>
  </>;
}