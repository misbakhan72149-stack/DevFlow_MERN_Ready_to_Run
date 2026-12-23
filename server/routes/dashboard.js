import { Router } from "express";
import { protect } from "../middleware/auth.js";
import Task from "../models/Task.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import TestCase from "../models/TestCase.js";
import TestRun from "../models/TestRun.js";
import Bug from "../models/Bug.js";

const r = Router();
r.use(protect);

// Keep the original task statistics endpoint for existing screens and integrations.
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

// Role-aware overview: roles are resolved per project, not from the account-wide role.
r.get("/overview", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project role");
    const membershipByProject = new Map(memberships.map((m) => [String(m.project), m.role]));
    const projectIds = memberships.map((m) => m.project);
    const projects = await Project.find({
      $or: [{ owner: q.user._id }, { _id: { $in: projectIds } }]
    }).select("name description owner createdAt").sort({ createdAt: -1 });

    const projectRows = projects.map((p) => ({
      _id: p._id,
      name: p.name,
      description: p.description || "",
      role: String(p.owner) === String(q.user._id) ? "Owner" : (membershipByProject.get(String(p._id)) || "Member")
    }));
    const ids = projects.map((p) => p._id);
    const projectFilter = { project: { $in: ids } };

    const [totalTasks, myTasks, inProgress, done, testCases, executions, passed, failed, blocked, openBugs, myBugs, recentTasks, roleCounts] = await Promise.all([
      Task.countDocuments(projectFilter),
      Task.countDocuments({ ...projectFilter, assignee: q.user._id }),
      Task.countDocuments({ ...projectFilter, status: "In Progress" }),
      Task.countDocuments({ ...projectFilter, status: "Done" }),
      TestCase.countDocuments(projectFilter),
      TestRun.countDocuments(projectFilter),
      TestRun.countDocuments({ ...projectFilter, result: "Pass" }),
      TestRun.countDocuments({ ...projectFilter, result: "Fail" }),
      TestRun.countDocuments({ ...projectFilter, result: "Blocked" }),
      Bug.countDocuments({ ...projectFilter, status: { $in: ["Open", "Reopened", "In Progress"] } }),
      Bug.find({ ...projectFilter, $or: [{ assignedTo: q.user._id }, { reportedBy: q.user._id }] })
        .populate("project", "name").populate("testCase", "title").sort({ updatedAt: -1 }).limit(8),
      Task.find({ ...projectFilter, assignee: q.user._id })
        .populate("project", "name").sort({ updatedAt: -1 }).limit(8),
      Promise.resolve(null)
    ]);

    const counts = { Owner: 0, Admin: 0, Developer: 0, Tester: 0, Member: 0 };
    projectRows.forEach((p) => { counts[p.role] = (counts[p.role] || 0) + 1; });
    s.json({
      projects: projectRows,
      roleCounts: counts,
      tasks: { total: totalTasks, assignedToMe: myTasks, inProgress, done },
      testing: { testCases, executions, passed, failed, blocked },
      bugs: { open: openBugs, mine: myBugs },
      myTasks: recentTasks
    });
  } catch (e) { n(e); }
});

export default r;
