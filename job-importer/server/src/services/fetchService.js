const { fetchXml } = require("../utils/apiFetcher");
const { parseXmlToJson } = require("../utils/xmlParser");

const FEEDS = [
  "https://jobicy.com/?feed=job_feed",
  "https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time",
  "https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france",
  "https://jobicy.com/?feed=job_feed&job_categories=design-multi-media",
  "https://jobicy.com/?feed=job_feed&job_categories=data-science",
  "https://jobicy.com/?feed=job_feed&job_categories=copywriting",
  "https://jobicy.com/?feed=job_feed&job_categories=business",
  "https://jobicy.com/?feed=job_feed&job_categories=management",
  "https://www.higheredjobs.com/rss/articleFeed.cfm",
];

// Helper function to ensure ID is always a string
function ensureStringId(id) {
  if (!id) return null;

  // If it's already a string, return it
  if (typeof id === "string") {
    return id;
  }

  // If it's an object, try various approaches to extract string
  if (typeof id === "object") {
    // Try common properties first
    if (id._) return String(id._);
    if (id["#text"]) return String(id["#text"]);
    if (id["_text"]) return String(id["_text"]);

    // Try converting the whole object to string
    try {
      return JSON.stringify(id);
    } catch (e) {
      // If stringify fails, use toString
      return String(id);
    }
  }

  // For other types (number, boolean, etc.), convert to string
  return String(id);
}

// Helper function to extract text content from potentially complex XML elements
function extractTextContent(element) {
  if (!element) return null;

  // If it's already a string, return it
  if (typeof element === "string") {
    return element;
  }

  // If it's a number, convert to string
  if (typeof element === "number") {
    return String(element);
  }

  // If it's an object, try to extract the text content
  if (typeof element === "object") {
    // Try common text properties
    if (element._ !== undefined) return String(element._);
    if (element["#text"] !== undefined) return String(element["#text"]);
    if (element["_text"] !== undefined) return String(element["_text"]);

    // For simple objects with a single value, return that value
    const keys = Object.keys(element);
    if (keys.length === 1) {
      const value = element[keys[0]];
      if (typeof value === "string" || typeof value === "number") {
        return String(value);
      }
    }

    // If it's an object with numeric keys (array-like), join the values
    if (Object.keys(element).every((key) => !isNaN(key))) {
      return Object.values(element)
        .map((val) => String(val))
        .join("");
    }
  }

  // Convert to string as fallback
  return String(element);
}

async function fetchAndParse(feedUrl) {
  try {
    const xml = await fetchXml(feedUrl);
    const json = await parseXmlToJson(xml);

    // Debug logging
    if (process.env.NODE_ENV !== "production") {
      console.log(`Parsing feed: ${feedUrl}`);
    }

    // Normalize to job array - adapt based on actual XML structure
    // Assuming root has 'jobs' or 'channel/item' for RSS
    let jobs = [];
    if (json.rss && json.rss.channel && json.rss.channel.item) {
      jobs = json.rss.channel.item.map((item) => {
        // For jobicy feeds, use the dedicated <id> field if available
        // Otherwise fall back to guid or link
        let id = item.id || item.guid || item.link;

        // Debug logging
        if (process.env.NODE_ENV !== "production") {
          console.log("Raw ID element:", id);
          console.log("ID element type:", typeof id);
          if (typeof id === "object") {
            console.log("ID object keys:", Object.keys(id));
          }
        }

        id = extractTextContent(id);

        // Debug logging
        if (process.env.NODE_ENV !== "production") {
          console.log("Extracted ID:", id);
        }

        // Validate that we have an ID
        if (!id) {
          throw new Error(
            "Job item missing required ID field (id, guid or link)"
          );
        }

        // Extract other fields with proper text content extraction
        const title = extractTextContent(item.title);
        const description = extractTextContent(item.description);
        const link = extractTextContent(item.link);
        const pubDate = extractTextContent(item.pubDate);
        const company = extractTextContent(item["job_listing:company"]);
        const jobType = extractTextContent(item["job_listing:job_type"]);
        const location = extractTextContent(item["job_listing:location"]);

        return {
          id: id,
          title: title,
          description: description,
          url: link,
          postedDate: pubDate ? new Date(pubDate) : undefined,
          company: company,
          type: jobType,
          location: location,
          // Map more fields as needed
        };
      });
    } else if (json.jobs && json.jobs.job) {
      jobs = Array.isArray(json.jobs.job) ? json.jobs.job : [json.jobs.job];
      jobs = jobs.map((job) => {
        const id = ensureStringId(job.id);

        // Validate that we have an ID
        if (!id) {
          throw new Error("Job item missing required ID field");
        }

        return { 
          id: id,
          title: job.title,
          // Map more based on schema
        };
      });
    }
    // FIXED: Set batchSize to 1 for "fetch 1 job" (fallback; env overrides)
    const batchSize = parseInt(process.env.BATCH_SIZE) || 1;
    return jobs.slice(0, batchSize);
  } catch (error) {
    throw new Error(`Fetch failed: ${error.message}`);
  }
}

module.exports = { FEEDS, fetchAndParse };