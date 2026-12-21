import { Router } from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import ProjectMember from "../models/ProjectMember.js";
import { protect, requireProjectAccess, requireProjectRole } from "../middleware/auth.js";

const r = Router();
r.use(protect);

r.get("/", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project");
    const ids = memberships.map((m) => m.project);
    const projects = await Project.find({ $or: [{ owner: q.user._id }, { _id: { $in: ids } }] })
      .populate("owner", "name").sort({ createdAt: -1 });
    s.json(projects);
  } catch (e) { n(e); }
});

r.post("/", async (q, s, n) => {
  try {
    if (!q.body.name?.trim()) return s.status(400).json({ message: "Project name required" });
    const project = await Project.create({
      name: q.body.name.trim(), description: q.body.description || "", owner: q.user._id
    });
    await ProjectMember.create({ project: project._id, user: q.user._id, role: "Owner", addedBy: q.user._id });
    s.status(201).json(await project.populate("owner", "name"));
  } catch (e) { n(e); }
});

// All project members, including legacy owners, can view the team.
r.get("/:id/members", requireProjectAccess(), async (q, s, n) => {
  try {
    const project = await Project.findById(q.params.id).select("owner");
    if (!project) return s.status(404).json({ message: "Project not found" });
    const members = await ProjectMember.find({ project: q.params.id })
      .populate("user", "name email role").sort({ createdAt: 1 });
    if (!members.some((m) => String(m.user?._id) === String(project.owner))) {
      const owner = await User.findById(project.owner).select("name email role");
      if (owner) members.unshift({ _id: null, project: q.params.id, user: owner, role: "Owner", legacy: true });
    }
    s.json(members);
  } catch (e) { n(e); }
});

r.post("/:id/members", requireProjectAccess(), requireProjectRole("Owner", "Admin"), async (q, s, n) => {
  try {
    const { email, role = "Developer" } = q.body;
    const allowedRoles = ["Admin", "Developer", "Tester"];
    if (!email?.trim()) return s.status(400).json({ message: "Member email required" });
    if (!allowedRoles.includes(role)) return s.status(400).json({ message: "Role must be Admin, Developer or Tester" });
    if (q.projectRole === "Admin" && role === "Admin") {
      return s.status(403).json({ message: "Only the project owner can assign the Admin role" });
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("-password");
    if (!user) return s.status(404).json({ message: "No registered user found with this email" });
    const project = await Project.findById(q.params.id).select("owner");
    if (String(project.owner) === String(user._id)) {
      return s.status(409).json({ message: "The project owner is already a member" });
    }
    const existing = await ProjectMember.findOne({ project: q.params.id, user: user._id });
    if (existing) return s.status(409).json({ message: "User is already a project member" });
    const member = await ProjectMember.create({ project: q.params.id, user: user._id, role, addedBy: q.user._id });
    s.status(201).json(await member.populate("user", "name email role"));
  } catch (e) {
    if (e.code === 11000) return s.status(409).json({ message: "User is already a project member" });
    n(e);
  }
});

r.patch("/:id/members/:memberId", requireProjectAccess(), requireProjectRole("Owner"), async (q, s, n) => {
  try {
    if (!["Admin", "Developer", "Tester"].includes(q.body.role)) {
      return s.status(400).json({ message: "Role must be Admin, Developer or Tester" });
    }
    if (!mongoose.isValidObjectId(q.params.memberId)) return s.status(400).json({ message: "Invalid member ID" });
    const member = await ProjectMember.findOne({ _id: q.params.memberId, project: q.params.id });
    if (!member) return s.status(404).json({ message: "Project member not found" });
    if (String(member.user) === String(q.user._id)) return s.status(400).json({ message: "Owner cannot change their own membership" });
    member.role = q.body.role;
    await member.save();
    s.json(await member.populate("user", "name email role"));
  } catch (e) { n(e); }
});

r.delete("/:id/members/:memberId", requireProjectAccess(), requireProjectRole("Owner", "Admin"), async (q, s, n) => {
  try {
    if (!mongoose.isValidObjectId(q.params.memberId)) return s.status(400).json({ message: "Invalid member ID" });
    const member = await ProjectMember.findOne({ _id: q.params.memberId, project: q.params.id });
    if (!member) return s.status(404).json({ message: "Project member not found" });
    if (String(member.user) === String(q.user._id) || member.role === "Owner") {
      return s.status(400).json({ message: "The project owner or your own membership cannot be removed here" });
    }
    if (q.projectRole === "Admin" && member.role === "Admin") {
      return s.status(403).json({ message: "Admins cannot remove another admin" });
    }
    await member.deleteOne();
    s.json({ message: "Project member removed" });
  } catch (e) { n(e); }
});

r.delete("/:id", requireProjectAccess(), requireProjectRole("Owner"), async (q, s, n) => {
  try {
    const project = await Project.findById(q.params.id);
    if (!project) return s.status(404).json({ message: "Project not found" });
    if (await Task.exists({ project: project._id })) return s.status(400).json({ message: "Delete project tasks first" });
    await ProjectMember.deleteMany({ project: project._id });
    await project.deleteOne();
    s.json({ message: "Project deleted" });
  } catch (e) { n(e); }
});

export default r;
