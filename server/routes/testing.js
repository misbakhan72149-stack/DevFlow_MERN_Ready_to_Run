import { Router } from "express";
import mongoose from "mongoose";
import TestCase from "../models/TestCase.js";
import TestRun from "../models/TestRun.js";
import Bug from "../models/Bug.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";
import { protect, getProjectRole } from "../middleware/auth.js";

const r = Router();
r.use(protect);
const validId = mongoose.isValidObjectId;
const roles = async (projectId, userId) => getProjectRole(projectId, userId);
const isTester = (role) => String(role || "").toLowerCase() === "tester";
const canTriage = (role) => ["Owner", "Admin", "Developer"].includes(role);

r.get("/projects/:projectId/summary", async (q, s, n) => {
  try {
    if (!validId(q.params.projectId)) return s.status(400).json({ message: "Invalid project ID" });
    const role = await roles(q.params.projectId, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    const [testCases, runs, bugs, openBugs, failed] = await Promise.all([
      TestCase.countDocuments({ project: q.params.projectId }),
      TestRun.countDocuments({ project: q.params.projectId }),
      Bug.countDocuments({ project: q.params.projectId }),
      Bug.countDocuments({ project: q.params.projectId, status: { $in: ["Open", "Reopened", "In Progress"] } }),
      TestRun.countDocuments({ project: q.params.projectId, result: "Fail" })
    ]);
    s.json({ testCases, runs, bugs, openBugs, failed });
  } catch (e) { n(e); }
});

r.get("/projects/:projectId/cases", async (q, s, n) => {
  try {
    if (!validId(q.params.projectId)) return s.status(400).json({ message: "Invalid project ID" });
    const role = await roles(q.params.projectId, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    const cases = await TestCase.find({ project: q.params.projectId })
      .populate("createdBy", "name").populate("updatedBy", "name").sort({ updatedAt: -1 });
    s.json(cases);
  } catch (e) { n(e); }
});

r.post("/projects/:projectId/cases", async (q, s, n) => {
  try {
    if (!validId(q.params.projectId)) return s.status(400).json({ message: "Invalid project ID" });
    const role = await roles(q.params.projectId, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    if (!isTester(role)) return s.status(403).json({ message: "Only assigned Testers can access the Testing Center and create test cases" });
    const { title, description = "", preconditions = "", steps = [], expectedResult, priority = "Medium" } = q.body;
    if (!title?.trim() || !expectedResult?.trim()) return s.status(400).json({ message: "Test case title and expected result are required" });
    if (!Array.isArray(steps) || !["Low", "Medium", "High"].includes(priority)) return s.status(400).json({ message: "Invalid test case steps or priority" });
    const item = await TestCase.create({ project: q.params.projectId, title: title.trim(), description, preconditions, steps: steps.filter(x => typeof x === "string" && x.trim()).map(x => x.trim()), expectedResult: expectedResult.trim(), priority, createdBy: q.user._id, updatedBy: q.user._id });
    s.status(201).json(await item.populate("createdBy", "name"));
  } catch (e) { n(e); }
});

r.patch("/cases/:caseId", async (q, s, n) => {
  try {
    if (!validId(q.params.caseId)) return s.status(400).json({ message: "Invalid test case ID" });
    const item = await TestCase.findById(q.params.caseId);
    if (!item) return s.status(404).json({ message: "Test case not found" });
    const role = await roles(item.project, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Only assigned Testers can access and edit test cases" });
    for (const key of ["title", "description", "preconditions", "expectedResult", "priority", "steps"]) {
      if (q.body[key] !== undefined) item[key] = q.body[key];
    }
    if (!item.title?.trim() || !item.expectedResult?.trim()) return s.status(400).json({ message: "Title and expected result are required" });
    item.updatedBy = q.user._id;
    await item.save();
    s.json(await item.populate("updatedBy", "name"));
  } catch (e) { n(e); }
});

r.delete("/cases/:caseId", async (q, s, n) => {
  try {
    if (!validId(q.params.caseId)) return s.status(400).json({ message: "Invalid test case ID" });
    const item = await TestCase.findById(q.params.caseId);
    if (!item) return s.status(404).json({ message: "Test case not found" });
    const role = await roles(item.project, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Only assigned Testers can delete test cases" });
    await Promise.all([TestRun.deleteMany({ testCase: item._id }), item.deleteOne()]);
    s.json({ message: "Test case deleted" });
  } catch (e) { n(e); }
});

r.get("/projects/:projectId/runs", async (q, s, n) => {
  try {
    if (!validId(q.params.projectId)) return s.status(400).json({ message: "Invalid project ID" });
    const role = await roles(q.params.projectId, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    s.json(await TestRun.find({ project: q.params.projectId }).populate("testCase", "title").populate("executedBy", "name").sort({ createdAt: -1 }).limit(100));
  } catch (e) { n(e); }
});

r.post("/cases/:caseId/runs", async (q, s, n) => {
  try {
    if (!validId(q.params.caseId)) return s.status(400).json({ message: "Invalid test case ID" });
    const item = await TestCase.findById(q.params.caseId);
    if (!item) return s.status(404).json({ message: "Test case not found" });
    const role = await roles(item.project, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    if (!isTester(role)) return s.status(403).json({ message: "Only assigned Testers can execute test cases" });
    const { result, actualResult = "", notes = "" } = q.body;
    if (!["Pass", "Fail", "Blocked", "Not Run"].includes(result)) return s.status(400).json({ message: "Choose Pass, Fail, Blocked or Not Run" });
    const run = await TestRun.create({ testCase: item._id, project: item.project, result, actualResult, notes, executedBy: q.user._id });
    s.status(201).json(await run.populate([{ path: "testCase", select: "title" }, { path: "executedBy", select: "name" }]));
  } catch (e) { n(e); }
});

r.get("/projects/:projectId/bugs", async (q, s, n) => {
  try {
    if (!validId(q.params.projectId)) return s.status(400).json({ message: "Invalid project ID" });
    const role = await roles(q.params.projectId, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    s.json(await Bug.find({ project: q.params.projectId }).populate("reportedBy", "name").populate("assignedTo", "name").populate("testCase", "title").sort({ createdAt: -1 }));
  } catch (e) { n(e); }
});

r.post("/projects/:projectId/bugs", async (q, s, n) => {
  try {
    if (!validId(q.params.projectId)) return s.status(400).json({ message: "Invalid project ID" });
    const role = await roles(q.params.projectId, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!isTester(role)) return s.status(403).json({ message: "Testing Center access is restricted to assigned Testers" });
    const { title, description, stepsToReproduce = "", expectedResult = "", actualResult = "", severity = "Medium", testCase = null } = q.body;
    if (!title?.trim() || !description?.trim()) return s.status(400).json({ message: "Bug title and description are required" });
    if (!["Low", "Medium", "High", "Critical"].includes(severity)) return s.status(400).json({ message: "Invalid severity" });
    if (testCase) {
      const linkedCase = await TestCase.findOne({ _id: testCase, project: q.params.projectId });
      if (!linkedCase) return s.status(400).json({ message: "Selected test case does not belong to this project" });
    }
    const bug = await Bug.create({ project: q.params.projectId, testCase, title: title.trim(), description: description.trim(), stepsToReproduce, expectedResult, actualResult, severity, reportedBy: q.user._id });
    s.status(201).json(await bug.populate("reportedBy", "name"));
  } catch (e) { n(e); }
});

r.patch("/bugs/:bugId", async (q, s, n) => {
  try {
    if (!validId(q.params.bugId)) return s.status(400).json({ message: "Invalid bug ID" });
    const bug = await Bug.findById(q.params.bugId);
    if (!bug) return s.status(404).json({ message: "Bug not found" });
    const role = await roles(bug.project, q.user._id);
    if (!role) return s.status(403).json({ message: "You are not a member of this project" });
    if (!canTriage(role)) return s.status(403).json({ message: "Only Owners, Admins and Developers can update bug status" });
    if (q.body.status !== undefined) {
      if (!["Open", "In Progress", "Fixed", "Closed", "Reopened"].includes(q.body.status)) return s.status(400).json({ message: "Invalid bug status" });
      bug.status = q.body.status;
    }
    if (q.body.assignedTo !== undefined) {
      if (q.body.assignedTo && !await ProjectMember.exists({ project: bug.project, user: q.body.assignedTo })) {
        const project = await Project.findById(bug.project).select("owner");
        if (!project || String(project.owner) !== String(q.body.assignedTo)) return s.status(400).json({ message: "Assignee must be a project member" });
      }
      bug.assignedTo = q.body.assignedTo || null;
    }
    await bug.save();
    s.json(await bug.populate([{ path: "reportedBy", select: "name" }, { path: "assignedTo", select: "name" }]));
  } catch (e) { n(e); }
});

export default r;
