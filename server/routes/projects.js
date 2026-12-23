import { Router } from "express";
import mongoose from "mongoose";
import Project from "../models/Project.js";
import Task from "../models/Task.js";
import User from "../models/User.js";
import ProjectMember from "../models/ProjectMember.js";
import { protect, requireProjectAccess, requireProjectRole } from "../middleware/auth.js";

const r = Router();
r.use(protect);

// Managers see the approval queue; other users see only approved projects
// they belong to, plus projects they personally submitted for approval.
r.get("/", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project");
    const ids = memberships.map((m) => m.project);
    const visible = [
      { owner: q.user._id },
      { _id: { $in: ids } }
    ];
    if (q.user.role === "Manager") visible.push({ status: "Pending Approval" });
    const projects = await Project.find({ $or: visible })
      .populate("owner", "name email role")
      .populate("approvedBy", "name")
      .sort({ createdAt: -1 });
    const filtered = projects.filter((project) =>
      project.status === "Pending Approval"
        ? (q.user.role === "Manager" || String(project.owner?._id) === String(q.user._id))
        : project.status === "Rejected"
          ? String(project.owner?._id) === String(q.user._id)
          : (project.status || "Approved") === "Approved"
    );
    s.json(filtered);
  } catch (e) { n(e); }
});

r.post("/", async (q, s, n) => {
  try {
    if (!q.body.name?.trim()) return s.status(400).json({ message: "Project name required" });
    if (![ "Manager", "Developer" ].includes(q.user.role)) {
      return s.status(403).json({ message: "Only Managers and Developers can create projects" });
    }
    const isManager = q.user.role === "Manager";
    const project = await Project.create({
      name: q.body.name.trim(),
      description: q.body.description || "",
      owner: q.user._id,
      status: isManager ? "Approved" : "Pending Approval",
      approvedBy: isManager ? q.user._id : null,
      approvedAt: isManager ? new Date() : null
    });
    await ProjectMember.create({
      project: project._id,
      user: q.user._id,
      role: isManager ? "Admin" : "Developer",
      addedBy: q.user._id
    });
    s.status(201).json(await project.populate("owner", "name email role"));
  } catch (e) { n(e); }
});

// Only a globally registered Manager can approve or reject a submission.
r.patch("/:id/approval", async (q, s, n) => {
  try {
    if (q.user.role !== "Manager") return s.status(403).json({ message: "Only a Manager can review project submissions" });
    if (!mongoose.isValidObjectId(q.params.id)) return s.status(400).json({ message: "Invalid project ID" });
    const project = await Project.findById(q.params.id);
    if (!project) return s.status(404).json({ message: "Project not found" });
    if (project.status !== "Pending Approval") return s.status(409).json({ message: "This project has already been reviewed" });
    const decision = q.body.status;
    if (![ "Approved", "Rejected" ].includes(decision)) {
      return s.status(400).json({ message: "Status must be Approved or Rejected" });
    }
    project.status = decision;
    project.approvedBy = decision === "Approved" ? q.user._id : null;
    project.approvedAt = decision === "Approved" ? new Date() : null;
    project.rejectionReason = decision === "Rejected" ? String(q.body.reason || "").trim() : "";
    await project.save();
    if (decision === "Approved") {
      await ProjectMember.updateOne(
        { project: project._id, user: q.user._id },
        { $set: { role: "Admin", addedBy: q.user._id } },
        { upsert: true }
      );
    }
    s.json({ message: decision === "Approved" ? "Project approved. You can now assign the Developer and Tester." : "Project rejected.", project });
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
    const allowedRoles = ["Developer", "Tester"];
    if (!email?.trim()) return s.status(400).json({ message: "Member email required" });
    if (!allowedRoles.includes(role)) return s.status(400).json({ message: "Role must be Developer or Tester" });
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select("-password");
    if (!user) return s.status(404).json({ message: "No registered user found with this email" });
    if (user.role !== role) return s.status(409).json({ message: "This account is registered as " + user.role + ". Choose a user with the matching role." });
    const existing = await ProjectMember.findOne({ project: q.params.id, user: user._id });
    if (existing) {
      if (existing.role === role) return s.status(409).json({ message: "User is already assigned to this project" });
      existing.role = role;
      existing.addedBy = q.user._id;
      await existing.save();
      return s.json(await existing.populate("user", "name email role"));
    }
    const member = await ProjectMember.create({ project: q.params.id, user: user._id, role, addedBy: q.user._id });
    s.status(201).json(await member.populate("user", "name email role"));
  } catch (e) {
    if (e.code === 11000) return s.status(409).json({ message: "User is already a project member" });
    n(e);
  }
});

r.patch("/:id/members/:memberId", requireProjectAccess(), requireProjectRole("Owner"), async (q, s, n) => {
  try {
    if (!["Developer", "Tester"].includes(q.body.role)) {
      return s.status(400).json({ message: "Role must be Developer or Tester" });
    }
    if (!mongoose.isValidObjectId(q.params.memberId)) return s.status(400).json({ message: "Invalid member ID" });
    const member = await ProjectMember.findOne({ _id: q.params.memberId, project: q.params.id });
    if (!member) return s.status(404).json({ message: "Project member not found" });
    if (String(member.user) === String(q.user._id)) return s.status(400).json({ message: "You cannot change your own membership" });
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
      return s.status(400).json({ message: "The project creator or your own membership cannot be removed here" });
    }
    await member.deleteOne();
    s.json({ message: "Project member removed" });
  } catch (e) { n(e); }
});

r.delete("/:id", requireProjectAccess(), requireProjectRole("Owner", "Admin"), async (q, s, n) => {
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
