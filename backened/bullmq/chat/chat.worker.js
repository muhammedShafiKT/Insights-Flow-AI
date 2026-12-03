import { Worker } from "bullmq";
import { getEmitter } from "../emitter.js";
import { connection } from "../connection.js";
import mongoose from "mongoose";
import { chatService } from "../../modules/chat/chat.service.js";
import Conversation from "../../modules/conversation/conversation.model.js";
import JobModel from "../Job.model.js";
import { createloggerforworkers } from "../../modules/utils/createloggerforworkers.js";

const logger = createloggerforworkers("chat-worker")

try {
  await mongoose.connect(process.env.MONGO_URL);
  logger()
  console.log("Chat worker connected to MongoDB");
} catch (err) {
  console.error("Chat worker MongoDB connection error:", err);
}

const worker = new Worker(
  "chat-processing",
  async (job) => {
    const { jobId, datasetId, question, history, userId } = job.data;
    const emitter = await getEmitter();

    try {
      await JobModel.findByIdAndUpdate(jobId, { status: "active", progress: 10 });
      emitter.to(`user:${userId}`).emit("chat:progress", {
        jobId,
        status: "active",
        datasetId,
      });

      const result = await chatService.processQuestion({ datasetId, question, history });

      await Conversation.findOneAndUpdate(
        { userId, datasetId },
        { $push: { messages: { role: "assistant", content: result.answer } } },
        { new: true }
      );

      await JobModel.findByIdAndUpdate(jobId, { status: "completed", progress: 100 });

      emitter.to(`user:${userId}`).emit("chat:progress", {
        jobId,
        status: "completed",
        datasetId,
        result,
      });

      return result;
    } catch (error) {
      await JobModel.findByIdAndUpdate(jobId, { status: "failed", error: error.message });

      emitter.to(`user:${userId}`).emit("chat:progress", {
        jobId,
        status: "failed",
        datasetId,
        error: error.message,
      });
      throw error;
    }
  },
  {
    connection,
    concurrency: 3,
    limiter: {
      max: 5,
      duration: 1000,
    },
  }
);

worker.on("completed", (job) => console.log(`✅ Chat job ${job.id} completed`));
worker.on("failed", (job, err) => console.error(`❌ Chat job ${job.id} failed:`, err.message));

console.log("Chat worker running...");
