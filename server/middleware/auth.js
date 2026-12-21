import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Project from "../models/Project.js";
import ProjectMember from "../models/ProjectMember.js";

export async function protect(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: "Authentication required" });
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev_secret_change_me");
    req.user = await User.findById(payload.id).select("-password");
    if (!req.user) return res.status(401).json({ message: "User not found" });
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
}

// Existing projects remain accessible to their recorded owner without a database migration.
export async function getProjectRole(projectId, userId) {
  const project = await Project.findById(projectId).select("owner");
  if (!project) return null;
  if (String(project.owner) === String(userId)) return "Owner";
  const membership = await ProjectMember.findOne({ project: projectId, user: userId }).select("role");
  if (membership) return membership.role;
  return null;
}

export function requireProjectAccess(paramName = "id") {
  return async (req, res, next) => {
    try {
      const role = await getProjectRole(req.params[paramName], req.user._id);
      if (!role) return res.status(403).json({ message: "You are not a member of this project" });
      req.projectRole = role;
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

export function requireProjectRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.projectRole)) {
      return res.status(403).json({ message: "You do not have permission to perform this action" });
    }
    return next();
  };
}
