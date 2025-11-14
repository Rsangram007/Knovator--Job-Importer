const { FEEDS, fetchAndParse } = require("../services/fetchService");
const { createLog, updateLog } = require("../services/logService");
const { importQueue } = require("../queues/importQueue");

// Get retry attempts from environment variables
const retryAttempts = parseInt(process.env.RETRY_ATTEMPTS) || 3;

async function triggerImport(req, res) {
  const { feedUrl } = req.params;
  try {
    const logId = await createLog(feedUrl);
    const jobs = await fetchAndParse(feedUrl);
    await updateLog(logId, { totalFetched: jobs.length });

    // Filter out any jobs without valid IDs
    const validJobs = jobs.filter(
      (job) => job && job.id && typeof job.id === "string"
    );

    if (validJobs.length !== jobs.length) {
      console.warn(
        `Filtered out ${jobs.length - validJobs.length} jobs with invalid IDs`
      );
    }

    for (const job of validJobs) {
      await importQueue.add(
        "importJob",
        { jobData: job, logId: logId.toString() },
        {
          attempts: retryAttempts,
          backoff: { type: "exponential", delay: 1000 },
        }
      );
    }
    res.json({
      message: "Import triggered",
      logId,
      totalJobs: validJobs.length,
    });
  } catch (error) {
    console.error("Import trigger error:", error);
    res.status(500).json({ error: error.message });
  }
}

async function getHistory(req, res) {
  const ImportLog = require("../models/ImportLog");
  const logs = await ImportLog.find().sort({ timestamp: -1 }).limit(50);
  res.json(logs);
}

module.exports = { triggerImport, getHistory };
