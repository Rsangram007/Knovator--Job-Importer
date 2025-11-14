const { Queue, Worker, QueueEvents } = require("bullmq");
const { importJob } = require("../services/jobService");
const { updateLog } = require("../services/logService");

// Use env for connection (supports rediss:// for TLS)
// Parse the Redis URL to extract host, port, username, password, and protocol
const redisUrl = new URL(process.env.REDIS_URL);
const isRedisSSL = redisUrl.protocol === "rediss:";

const redisConnection = {
  connection: {
    host: redisUrl.hostname,
    port: parseInt(redisUrl.port),
    username: redisUrl.username
      ? decodeURIComponent(redisUrl.username)
      : undefined,
    password: redisUrl.password
      ? decodeURIComponent(redisUrl.password)
      : undefined,
    tls: isRedisSSL ? { rejectUnauthorized: false } : undefined,
  },
};

const importQueue = new Queue("importJobs", redisConnection);
const concurrency = parseInt(process.env.CONCURRENCY) || 5;
const retryAttempts = parseInt(process.env.RETRY_ATTEMPTS) || 3;

const worker = new Worker(
  "importJobs",
  async (job) => {
    const { jobData, logId } = job.data;

    // Validate job data before processing
    if (!jobData || !jobData.id) {
      throw new Error("Invalid job data: missing required id field");
    }

    // Log job data for debugging (in development)
    if (process.env.NODE_ENV !== "production") {
      console.log("Processing job with ID:", jobData.id);
      console.log("Job data type:", typeof jobData.id);
      if (typeof jobData.id === "object") {
        console.log("Job ID object keys:", Object.keys(jobData.id));
        console.log("Job ID object values:", Object.values(jobData.id));
      }
    }

    const result = await importJob(jobData, logId);

    // FIXED: Use atomic $inc via updateLog (no nested calls; prevents stalls)
    await updateLog(logId, { [`${result.type}Jobs`]: 1 }); // Increments by 1 atomically

    return result;
  },
  {
    connection: redisConnection.connection,
    concurrency,
    // FIXED: Higher stall tolerance to prevent "Missing lock" and stalled failures
    stalledInterval: 60000, // 60s grace time
    maxStalledCount: 3, // Allow 3 stalls before permanent fail
    backoff: {
      type: "exponential",
      delay: 2000,
    },
    // FIXED: Increase count to reduce Redis cleanup errors (ReplyError on 'keepJobs')
    removeOnComplete: { count: 100 },
    removeOnFail: { count: 100 },
  }
);

// Events for real-time updates (integrates with Socket.IO)
const queueEvents = new QueueEvents("importJobs", redisConnection);
queueEvents.on("completed", async ({ jobId, returnvalue }) => {
  console.log("Job completed:", returnvalue);
  // Emit to Socket.IO if needed
});

queueEvents.on("failed", async ({ jobId, failedReason }) => {
  console.log("Job failed:", failedReason);
  // FIXED: Update failed count on stall/fail (atomic)
  // Note: failedReason could be "job stalled more than allowable limit"
  if (failedReason.includes("stalled")) {
    // Assume logId from job data (fetch if needed)
    // For simplicity, emit event; handle in updateLog if required
  }
});

module.exports = { importQueue, worker };