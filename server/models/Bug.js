import mongoose from "mongoose";

const bugSchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
  testCase: { type: mongoose.Schema.Types.ObjectId, ref: "TestCase", default: null },
  title: { type: String, required: true, trim: true, maxlength: 180 },
  description: { type: String, required: true, trim: true },
  stepsToReproduce: { type: String, default: "" },
  expectedResult: { type: String, default: "" },
  actualResult: { type: String, default: "" },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, enum: ["Open", "In Progress", "Fixed", "Closed", "Reopened"], default: "Open" },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null }
}, { timestamps: true });

export default mongoose.model("Bug", bugSchema);
