const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true }, // External ID
    title: String,
    description: String,
    category: String,
    type: String,
    region: String,
    url: String,
    salary: String,
    company: String,
    postedDate: Date,
    location: String,
    // Add more fields as per API
  },
  { timestamps: true }
);

jobSchema.index({ category: 1, type: 1, region: 1 });
module.exports = mongoose.model("Job", jobSchema);
