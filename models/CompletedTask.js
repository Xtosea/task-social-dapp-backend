import mongoose from "mongoose";

const completedTaskSchema = new mongoose.Schema({
  wallet: { type: String, required: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true },
  type: { type: String, default: "manual" },
  completedAt: { type: Date, default: Date.now },
});

const CompletedTask = mongoose.models.CompletedTask || mongoose.model("CompletedTask", completedTaskSchema);
export default CompletedTask;