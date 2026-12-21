import { Router } from "express";
import { protect } from "../middleware/auth.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";

const r = Router();
r.use(protect);
r.get("/stats", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project");
    const projectIds = memberships.map((m) => m.project);
    const projects = await Project.find({ $or: [{ owner: q.user._id }, { _id: { $in: projectIds } }] }).select("_id");
    const projectFilter = { project: { $in: projects.map((p) => p._id) } };
    const [total, toDo, inProgress, review, done, recent] = await Promise.all([
      Task.countDocuments(projectFilter),
      Task.countDocuments({ ...projectFilter, status: "To Do" }),
      Task.countDocuments({ ...projectFilter, status: "In Progress" }),
      Task.countDocuments({ ...projectFilter, status: "Review" }),
      Task.countDocuments({ ...projectFilter, status: "Done" }),
      Task.find(projectFilter).sort({ createdAt: -1 }).limit(6).populate("project", "name").populate("assignee", "name")
    ]);
    s.json({ total, toDo, inProgress, review, done, projects: projects.length, completion: total ? Math.round(done / total * 100) : 0, recent });
  } catch (e) { n(e); }
});
export default r;
