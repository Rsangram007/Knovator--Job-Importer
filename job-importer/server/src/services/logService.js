const ImportLog = require("../models/ImportLog");

// Instead of importing io directly (which causes circular dependency),
// we'll access it from the global object when needed
function getIO() {
  return global.io;
}

async function createLog(feedUrl) {
  const log = new ImportLog({ feedUrl });
  await log.save();
  return log._id;
}

// FIXED: Support atomic $inc for counts (e.g., newJobs, updatedJobs). Use $set for other fields.
async function updateLog(logId, updates) {
  const incrementFields = {};
  const setFields = {};

  // Separate increments (numbers) from sets (objects/strings)
  for (const [key, value] of Object.entries(updates)) {
    if (typeof value === "number" && key.endsWith("Jobs")) {
      incrementFields[key] = value; // e.g., { newJobs: 1 }
    } else {
      setFields[key] = value;
    }
  }

  const updateObj = {};
  if (Object.keys(incrementFields).length > 0) {
    updateObj.$inc = incrementFields;
  }
  if (Object.keys(setFields).length > 0) {
    updateObj.$set = setFields;
  }

  if (Object.keys(updateObj).length === 0) {
    // No updates, just fetch
    const log = await ImportLog.findById(logId);
    return log.toObject();
  }

  const log = await ImportLog.findByIdAndUpdate(
    logId,
    updateObj,
    { new: true }
  );
  if (!log) {
    throw new Error("Log not found");
  }
  // Check if io is available before emitting
  const io = getIO();
  if (io) {
    io.emit("logUpdate", log); // Real-time
  }
  return log.toObject();
}

module.exports = { createLog, updateLog };