import mongoose from "mongoose";

const projectMemberSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  // "Member" is retained so existing membership documents remain valid.
  role: {
    type: String,
    enum: ["Owner", "Admin", "Developer", "Member", "Tester"],
    default: "Developer",
    required: true
  },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

projectMemberSchema.index({ project: 1, user: 1 }, { unique: true });

export default mongoose.model("ProjectMember", projectMemberSchema);
