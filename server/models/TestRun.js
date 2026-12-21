import mongoose from "mongoose";

const testRunSchema = new mongoose.Schema({
  testCase: { type: mongoose.Schema.Types.ObjectId, ref: "TestCase", required: true, index: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
  result: { type: String, enum: ["Not Run", "Pass", "Fail", "Blocked"], default: "Not Run" },
  actualResult: { type: String, default: "" },
  notes: { type: String, default: "" },
  executedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true });

export default mongoose.model("TestRun", testRunSchema);
