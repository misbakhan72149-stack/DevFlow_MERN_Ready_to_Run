import { Router } from "express";
import mongoose from "mongoose";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import Comment from "../models/Comment.js";
import ProjectMember from "../models/ProjectMember.js";
import { protect, getProjectRole } from "../middleware/auth.js";

const r = Router();
r.use(protect);
const statuses = ["To Do", "In Progress", "Review", "Done"];
const priorities = ["Low", "Medium", "High"];
const pop = (query) => query.populate("project", "name").populate("createdBy", "name").populate("assignee", "name role");

async function taskForMember(taskId, userId) {
  const task = await Task.findById(taskId);
  if (!task) return { task: null, role: null };
  return { task, role: await getProjectRole(task.project, userId) };
}

r.get("/", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project");
    const projectIds = memberships.map((m) => m.project);
    const accessible = await Project.find({ $or: [{ owner: q.user._id }, { _id: { $in: projectIds } }] }).select("_id");
    const f = { project: { $in: accessible.map((p) => p._id) } };
    if (q.query.status) f.status = q.query.status;
    if (q.query.priority) f.priority = q.query.priority;
    if (q.query.project) {
      if (!accessible.some((p) => String(p._id) === String(q.query.project))) return s.status(403).json({ message: "You are not a member of this project" });
      f.project = q.query.project;
    }
    if (q.query.search) f.$or = [{ title: { $regex: q.query.search, $options: "i" } }, { description: { $regex: q.query.search, $options: "i" } }];
    s.json(await pop(Task.find(f).sort({ createdAt: -1 })));
  } catch (e) { n(e); }
});

r.post("/", async (q, s, n) => {
  try {
    const b = q.body;
    if (!b.title?.trim() || !b.project) return s.status(400).json({ message: "Task title and project required" });
    if (!mongoose.isValidObjectId(b.project) || !await Project.exists({ _id: b.project })) return s.status(404).json({ message: "Project not found" });
    const role = await getProjectRole(b.project, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!["Owner", "Admin"].includes(role)) return s.status(403).json({ message: "Only project owners and admins can create tasks" });
    if (b.assignee) {
      const isMember = await ProjectMember.exists({ project: b.project, user: b.assignee });
      const project = await Project.findById(b.project).select("owner");
      if (!isMember && String(project.owner) !== String(b.assignee)) return s.status(400).json({ message: "Assignee must be a member of this project" });
    }
    if ((b.status && !statuses.includes(b.status)) || (b.priority && !priorities.includes(b.priority))) return s.status(400).json({ message: "Invalid status or priority" });
    const task = await Task.create({
      title: b.title.trim(), description: b.description || "", project: b.project, createdBy: q.user._id,
      assignee: b.assignee || null, status: b.status || "To Do", priority: b.priority || "Medium", dueDate: b.dueDate || null
    });
    s.status(201).json(await pop(Task.findById(task._id)));
  } catch (e) { n(e); }
});

r.get("/:id", async (q, s, n) => {
  try {
    const { task, role } = await taskForMember(q.params.id, q.user._id);
    if (!task) return s.status(404).json({ message: "Task not found" });
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    const populated = await pop(Task.findById(task._id));
    const comments = await Comment.find({ task: task._id }).populate("author", "name").sort({ createdAt: 1 });
    s.json({ task: populated, comments });
  } catch (e) { n(e); }
});

r.put("/:id", async (q, s, n) => {
  try {
    const { task, role } = await taskForMember(q.params.id, q.user._id);
    if (!task) return s.status(404).json({ message: "Task not found" });
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    const b = q.body;
    if (role === "Member" && Object.keys(b).some((key) => key !== "status")) {
      return s.status(403).json({ message: "Members can only update task status" });
    }
    if (b.title !== undefined) { if (!b.title.trim()) return s.status(400).json({ message: "Title cannot be empty" }); task.title = b.title.trim(); }
    if (b.description !== undefined) task.description = b.description;
    if (b.status !== undefined) { if (!statuses.includes(b.status)) return s.status(400).json({ message: "Invalid status" }); task.status = b.status; }
    if (b.priority !== undefined) { if (!priorities.includes(b.priority)) return s.status(400).json({ message: "Invalid priority" }); task.priority = b.priority; }
    if (b.assignee !== undefined) {
      if (b.assignee) {
        const member = await ProjectMember.exists({ project: task.project, user: b.assignee });
        const project = await Project.findById(task.project).select("owner");
        if (!member && String(project.owner) !== String(b.assignee)) return s.status(400).json({ message: "Assignee must be a member of this project" });
      }
      task.assignee = b.assignee || null;
    }
    if (b.dueDate !== undefined) task.dueDate = b.dueDate || null;
    await task.save();
    s.json(await pop(Task.findById(task._id)));
  } catch (e) { n(e); }
});

r.delete("/:id", async (q, s, n) => {
  try {
    const { task, role } = await taskForMember(q.params.id, q.user._id);
    if (!task) return s.status(404).json({ message: "Task not found" });
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!["Owner", "Admin"].includes(role)) return s.status(403).json({ message: "Only project owners and admins can delete tasks" });
    await Comment.deleteMany({ task: task._id });
    await task.deleteOne();
    s.json({ message: "Task deleted" });
  } catch (e) { n(e); }
});

r.post("/:id/comments", async (q, s, n) => {
  try {
    if (!q.body.message?.trim()) return s.status(400).json({ message: "Comment required" });
    const { task, role } = await taskForMember(q.params.id, q.user._id);
    if (!task) return s.status(404).json({ message: "Task not found" });
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    const comment = await Comment.create({ task: task._id, author: q.user._id, message: q.body.message.trim() });
    s.status(201).json(await comment.populate("author", "name"));
  } catch (e) { n(e); }
});

export default r;
