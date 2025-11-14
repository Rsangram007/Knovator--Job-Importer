const Job = require("../models/Job");

async function importJob(jobData, logId) {
  try {
    // Validate that jobData has an id field
    if (!jobData || !jobData.id) {
      throw new Error("Job data missing required id field");
    }

    // Ensure id is a string and not "[object Object]"
    if (typeof jobData.id !== "string") {
      jobData.id = String(jobData.id);
    }

    // Additional validation to prevent "[object Object]" strings
    if (jobData.id === "[object Object]") {
      throw new Error(
        'Invalid job ID: "[object Object]" is not a valid identifier'
      );
    }

    // Check for minimum ID length
    if (jobData.id.length < 1) {
      throw new Error("Invalid job ID: ID must not be empty");
    }

    const existing = await Job.findOne({ id: jobData.id });
    if (existing) {
      // Update logic
      const updated = await Job.findOneAndUpdate(
        { id: jobData.id },
        { $set: jobData },
        { new: true, upsert: true }
      );
      return { type: "updated", logId };
    } else {
      const newJob = new Job(jobData);
      await newJob.save();
      return { type: "new", logId };
    }
  } catch (error) {
    // Provide more detailed error information
    throw new Error(
      `Import failed for job ID "${jobData?.id || "unknown"}": ${error.message}`
    );
  }
}

module.exports = { importJob };
