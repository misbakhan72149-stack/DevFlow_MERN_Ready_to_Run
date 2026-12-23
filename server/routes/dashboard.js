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

r.get("/stats", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project");
    const projectIds = memberships.map((m) => m.project);
    const projects = await Project.find({
      $or: [
        { owner: q.user._id },
        { _id: { $in: projectIds } }
      ],
      $or: [
        { status: "Approved" },
        { status: { $exists: false } }
      ]
    }).select("_id");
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

r.get("/overview", async (q, s, n) => {
  try {
    const memberships = await ProjectMember.find({ user: q.user._id }).select("project role");
    const membershipByProject = new Map(memberships.map((m) => [String(m.project), m.role]));
    const projectIds = memberships.map((m) => m.project);
    const filters = [{ owner: q.user._id }, { _id: { $in: projectIds } }];
    if (q.user.role === "Manager") filters.push({ status: "Pending Approval" });
    const projects = await Project.find({ $or: filters })
      .select("name description owner status rejectionReason createdAt")
      .sort({ createdAt: -1 });

    const projectRows = projects.map((project) => ({
      _id: project._id,
      name: project.name,
      description: project.description || "",
      status: project.status || "Approved",
      rejectionReason: project.rejectionReason || "",
      role: String(project.owner) === String(q.user._id)
        ? (membershipByProject.get(String(project._id)) || (q.user.role === "Manager" ? "Admin" : "Developer"))
        : (membershipByProject.get(String(project._id)) || "Member")
    }));
    const activeProjects = projects.filter((project) => (project.status || "Approved") === "Approved");
    const projectFilter = { project: { $in: activeProjects.map((project) => project._id) } };

    const [
      totalTasks, assignedTasks, inProgress, done, testCases, executions,
      passed, failed, blocked, openBugs, myBugs, myTasks, failedRuns, openBugList
    ] = await Promise.all([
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
      Task.find({ ...projectFilter, assignee: q.user._id }).populate("project", "name").sort({ updatedAt: -1 }).limit(8),
      TestRun.find({ ...projectFilter, result: "Fail" })
        .populate("testCase", "title").populate("project", "name").populate("executedBy", "name")
        .sort({ createdAt: -1 }).limit(8),
      Bug.find({ ...projectFilter, status: { $in: ["Open", "Reopened", "In Progress"] } })
        .populate("project", "name").populate("testCase", "title").populate("reportedBy", "name")
        .sort({ updatedAt: -1 }).limit(8)
    ]);

    const roleCounts = { Owner: 0, Admin: 0, Developer: 0, Tester: 0, Member: 0 };
    projectRows.filter((project) => project.status === "Approved")
      .forEach((project) => { roleCounts[project.role] = (roleCounts[project.role] || 0) + 1; });

    s.json({
      projects: projectRows.filter((project) => project.status === "Approved"),
      pendingProjects: projectRows.filter((project) => project.status === "Pending Approval"),
      rejectedProjects: projectRows.filter((project) => project.status === "Rejected"),
      roleCounts,
      tasks: { total: totalTasks, assignedToMe: assignedTasks, inProgress, done },
      testing: { testCases, executions, passed, failed, blocked },
      bugs: { open: openBugs, mine: myBugs, openList: openBugList },
      myTasks,
      failedRuns
    });
  } catch (e) { n(e); }
});

export default r;
