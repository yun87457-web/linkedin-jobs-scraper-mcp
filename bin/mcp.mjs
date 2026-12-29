#!/usr/bin/env node
import { readFileSync } from "node:fs";
import readline from "node:readline";

const SERVER_NAME = "linkedin-jobs-scraper-mcp";
const SERVER_VERSION = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")).version;
const DEFAULT_ENDPOINT =
  "https://spiky-closet--linkedin-jobs-scraper.apify.actor/mcp";
const ENDPOINT = (process.env.LINKEDIN_MCP_URL || DEFAULT_ENDPOINT).trim();
const APIFY_TOKEN = (process.env.APIFY_TOKEN || "").trim();
const API_KEY = (process.env.LINKEDIN_API_KEY || "").trim();
const IS_APIFY_ENDPOINT =
  ENDPOINT === DEFAULT_ENDPOINT || /\.apify\.actor\b/i.test(ENDPOINT);
const MISSING_TOKEN_MSG =
  "Missing APIFY_TOKEN environment variable for Apify Standby MCP endpoint (" +
  ENDPOINT +
  "). Set APIFY_TOKEN (get one at https://console.apify.com/settings/integrations) in your MCP client config, or set LINKEDIN_MCP_URL and LINKEDIN_API_KEY for a standalone server.";

if (IS_APIFY_ENDPOINT && !APIFY_TOKEN && !API_KEY) {
  process.stderr.write(`[${SERVER_NAME}] ${MISSING_TOKEN_MSG}\n`);
}

// Verified against linkedin-jobs-scraper-core/internal/model/model.go and internal/gateway/server.go.
const RUN_META_SCHEMA = {
  type: "object",
  description: "Run metrics, ATS verification counts, early-stop status, and timing.",
  properties: {
    mode: { type: "string" },
    emittedJobs: { type: "integer" },
    emittedSummaries: { type: "integer" },
    filteredOut: { type: "integer" },
    skippedUnchanged: { type: "integer" },
    closedOr404Skipped: { type: "integer" },
    detailFetches: { type: "integer" },
    searchPagesFetched: { type: "integer" },
    companyPagesFetched: { type: "integer" },
    cacheHits: { type: "integer" },
    atsVerifiedLive: { type: "integer" },
    directAtsUrlsRecovered: { type: "integer" },
    likelyGhostOrClosed: { type: "integer" },
    officialSalariesMatched: { type: "integer" },
    stoppedEarlyReason: { type: "string" },
    warning: { type: "string" },
    durationMs: { type: "integer" },
    disclaimer: { type: "string" },
  },
};

const JOB_RECORD_SCHEMA = {
  type: "object",
  description: "Flat LinkedIn job posting enriched with ATS verification, ghost-job score, compensation, skills, and company metadata. Optional fields are omitted when unavailable or when compact/excludeEmptyFields is true.",
  properties: {
    recordType: { type: "string" },
    jobId: { type: "string" },
    jobUrl: { type: "string" },
    jobSlug: { type: "string" },
    title: { type: "string" },
    companyName: { type: "string" },
    companyLinkedInUrl: { type: "string" },
    companyDomain: { type: "string" },
    companyWebsite: { type: "string" },
    companyIndustry: { type: "string" },
    companyEmployeeCount: { type: "integer" },
    companyEmployeeRange: { type: "string" },
    companyFollowers: { type: "integer" },
    companyYcBatch: { type: "string" },
    isYcStartup: { type: "boolean" },
    companySecTicker: { type: "string" },
    companySecExchange: { type: "string" },
    companyIsPublic: { type: "boolean" },
    companyAtsPlatform: { type: "string" },
    companyAtsBoardUrl: { type: "string" },
    companyAtsOpenJobsCount: { type: "integer" },
    postedAt: { type: "string" },
    postedRelative: { type: "string" },
    postedDaysAgo: { type: "integer" },
    isReposted: { type: "boolean" },
    isNew: { type: "boolean" },
    isClosed: { type: "boolean" },
    locationRaw: { type: "string" },
    locationCity: { type: "string" },
    locationState: { type: "string" },
    locationCountry: { type: "string" },
    locationCountryCode: { type: "string" },
    locationRegion: { type: "string" },
    workplaceType: { type: "string" },
    isRemote: { type: "boolean" },
    isEasyApply: { type: "boolean" },
    applyUrl: { type: "string" },
    applicantsRaw: { type: "string" },
    applicantsCount: { type: "integer" },
    seniorityLevel: { type: "string" },
    seniorityNormalized: { type: "string" },
    employmentType: { type: "string" },
    department: { type: "string" },
    salaryRaw: { type: "string" },
    salaryMin: { type: "number" },
    salaryMax: { type: "number" },
    salaryPeriod: { type: "string" },
    salaryCurrency: { type: "string" },
    salaryMinUsd: { type: "integer" },
    salaryMaxUsd: { type: "integer" },
    salaryMidUsd: { type: "integer" },
    hasSalary: { type: "boolean" },
    hasEquity: { type: "boolean" },
    skills: { type: "array", items: { type: "string" } },
    benefits: { type: "array", items: { type: "string" } },
    visaSponsorship: { type: "string" },
    isStaffingAgency: { type: "boolean" },
    descriptionSnippet: { type: "string" },
    descriptionText: { type: "string" },
    atsVerificationStatus: { type: "string" },
    atsVerificationReason: { type: "string" },
    atsMatchMethod: { type: "string" },
    directAtsApplyUrl: { type: "string" },
    atsPostedAt: { type: "string" },
    detectedExternalAts: { type: "string" },
    detectedExternalAtsUrl: { type: "string" },
    ghostJobScore: { type: "integer" },
    ghostJobRisk: { type: "string" },
    ghostJobSignals: { type: "array", items: { type: "string" } },
    repostRiskScore: { type: "integer" },
    hiringVelocitySignal: { type: "string" },
    recruiterName: { type: "string" },
    recruiterTitle: { type: "string" },
    recruiterProfileUrl: { type: "string" },
    similarJobIds: { type: "array", items: { type: "string" } },
    similarJobUrls: { type: "array", items: { type: "string" } },
    similarJobTitles: { type: "array", items: { type: "string" } },
    similarJobsCount: { type: "integer" },
  },
};

const COMPANY_SUMMARY_SCHEMA = {
  type: "object",
  description: "1-row-per-company hiring intelligence dossier.",
  properties: {
    recordType: { type: "string" },
    companyName: { type: "string" },
    companyLinkedInUrl: { type: "string" },
    companyLinkedInSlug: { type: "string" },
    companyWebsite: { type: "string" },
    companyDomain: { type: "string" },
    companyIndustry: { type: "string" },
    companyEmployeeCount: { type: "integer" },
    companyEmployeeRange: { type: "string" },
    companyFollowers: { type: "integer" },
    companyYcBatch: { type: "string" },
    isYcStartup: { type: "boolean" },
    companySecTicker: { type: "string" },
    companyIsPublic: { type: "boolean" },
    companyAtsPlatform: { type: "string" },
    companyAtsBoardUrl: { type: "string" },
    companyAtsOpenJobsCount: { type: "integer" },
    linkedInJobsFound: { type: "integer" },
    sampleSize: { type: "integer" },
    summaryDataSource: { type: "string" },
    estimatedRemotePct: { type: "number" },
    estimatedHybridPct: { type: "number" },
    sampleMedianSalaryUsd: { type: "integer" },
    avgApplicants: { type: "number" },
    topSkills: { type: "array", items: { type: "string" } },
    topLocations: { type: "array", items: { type: "string" } },
    detectedExternalAts: { type: "string" },
    hiringVelocitySignal: { type: "string" },
    atsToLinkedInRatio: { type: "number" },
    sampleJobTitles: { type: "array", items: { type: "string" } },
    sampleJobUrls: { type: "array", items: { type: "string" } },
    sampleDirectAtsUrls: { type: "array", items: { type: "string" } },
  },
};

const RO_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

const TOOLS = [
  {
    name: "search_linkedin_jobs",
    title: "Search LinkedIn Jobs with Live 4-ATS Verification",
    description:
      "Search public LinkedIn jobs without cookies, hydrate full signals, verify postings against 13,000+ live Workday, Greenhouse, Ashby, and Lever ATS boards, recover direct ATS apply URLs, and score ghost-job risk. Use search_linkedin_jobs when discovering job postings by keywords, location, filters, or LinkedIn search URLs. Use verify_linkedin_job_ats instead when you already have 1-20 LinkedIn job URLs or numeric IDs and only need ghost-job/closed verification and direct ATS apply URLs. Use get_linkedin_hiring_signals instead when you need 1-row-per-company hiring dossiers rather than individual job rows. Defaults: maxItems=15 (hard cap 50 paying / 15 free, no cursor pagination), includeDescription=false (returns 350-char descriptionSnippet), includeRecruiterInfo=true (set false for zero-PII mode), includeSimilar=false (capped <= 10 on Apify Standby, disabled on non-Apify marketplace tiers). Requires APIFY_TOKEN for Apify Standby MCP (or LINKEDIN_MCP_URL plus LINKEDIN_API_KEY for a standalone server). Pricing: $0.24/1K full details ($0.18/1K Gold+), $0.08/1K listings-only ($0.05/1K Gold+), $0 start fee, $0 for closed or filtered-out jobs. Returns MCP isError=true on invalid input, missing credentials, rate limits, upstream errors, or quota exhaustion (HTTP 402).",
    annotations: { title: "Search LinkedIn Jobs", ...RO_ANNOTATIONS },
    inputSchema: {
      type: "object",
      properties: {
        keywords: { type: "string", description: "Job search query." },
        location: { type: "string", description: "Country, state, or city (auto-normalizes UK/US/UAE)." },
        distance: { type: "integer", minimum: 0, description: "Optional search radius in miles." },
        startUrls: { type: "array", items: { type: "string" }, description: "LinkedIn /jobs/search, /jobs/collections/, or /jobs/view/ URLs." },
        datePosted: { type: "string", enum: ["any", "past-hour", "past-24h", "past-week", "past-month"], description: "Recency filter for posting date." },
        maxItems: { type: "integer", default: 15, minimum: 1, maximum: 50, description: "Maximum jobs to return (cap 50 paying / 15 free; no cursor pagination)." },
        workplaceTypes: { type: "array", items: { type: "string", enum: ["remote", "hybrid", "on-site"] }, description: "Workplace model filters." },
        jobTypes: { type: "array", items: { type: "string", enum: ["full-time", "part-time", "contract", "temporary", "internship", "volunteer"] }, description: "Employment type filters." },
        experienceLevels: { type: "array", items: { type: "string", enum: ["internship", "entry", "associate", "mid-senior", "director", "executive"] }, description: "Seniority level filters." },
        titleInclude: { type: "array", items: { type: "string" }, description: "Include jobs whose title matches any keyword or /regex/." },
        titleExclude: { type: "array", items: { type: "string" }, description: "Exclude jobs whose title matches any keyword or /regex/." },
        mustMentionTech: { type: "array", items: { type: "string" }, description: "Require all listed technologies/skills in job text." },
        minSalaryUsd: { type: "integer", minimum: 0, description: "Minimum annualized USD salary filter." },
        sortBy: { type: "string", enum: ["relevant", "recent"], description: "Sort order for LinkedIn search results." },
        atsFilter: { type: "string", enum: ["all", "verified_live_only", "exclude_likely_ghost", "non_ats_only"], description: "Filter results by live 4-ATS verification status." },
        maxGhostJobScore: { type: "integer", minimum: 0, maximum: 100, description: "Exclude jobs above this ghost-job risk score (0-100)." },
        companies: { type: "array", items: { type: "string" }, description: "Restrict results to matching employer names." },
        removeAgency: { type: "boolean", default: false, description: "Filter out detected staffing and recruiting agencies." },
        ycOnly: { type: "boolean", default: false, description: "Return only Y Combinator-backed employers." },
        publicOnly: { type: "boolean", default: false, description: "Return only publicly traded companies with SEC ticker matches." },
        requireRecruiter: { type: "boolean", default: false, description: "Return only jobs with a public hiring-team / recruiter card." },
        companySizeMin: { type: "integer", minimum: 1, description: "Minimum company employee count (rejects unknown/nil)." },
        companyFollowersMin: { type: "integer", minimum: 1, description: "Minimum LinkedIn company follower count (rejects unknown/nil)." },
        includeDescription: { type: "boolean", default: false, description: "Include full descriptionText (false returns 350-char descriptionSnippet)." },
        includeRecruiterInfo: { type: "boolean", default: true, description: "Include public hiring-team/recruiter fields; set false for zero-PII mode." },
        includeSimilar: { type: "boolean", default: false, description: "Fetch LinkedIn similar-jobs blocks (capped <= 10 on Apify Standby; disabled on non-Apify marketplace tiers)." },
        compact: { type: "boolean", default: false, description: "Return a concise high-signal field projection for leaner LLM context usage." },
        excludeEmptyFields: { type: "boolean", default: false, description: "Strip null, empty string, and empty array fields from serialized output." },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        jobs: { type: "array", items: JOB_RECORD_SCHEMA },
        meta: RUN_META_SCHEMA,
      },
    },
  },
  {
    name: "verify_linkedin_job_ats",
    title: "Verify LinkedIn Jobs Against Live 4-ATS Boards",
    description:
      "Verify 1-20 known LinkedIn job URLs or numeric IDs against 13,000+ live Workday, Greenhouse, Ashby, and Lever ATS boards for ghost-job/closed detection, original ATS posting date, and direct ATS apply URLs. Use verify_linkedin_job_ats when you already have specific LinkedIn jobIds or URLs and want live ATS status without running a keyword search. Use search_linkedin_jobs instead to discover new roles by keywords or filters. Use get_linkedin_hiring_signals instead for 1-row-per-company hiring dossiers. Defaults: includeRecruiterInfo=true (set false for zero-PII mode), includeSimilar=false, compact=false, excludeEmptyFields=false. Batch limit is 20 jobIds per call (no cursor pagination; free tier caps apply). Requires APIFY_TOKEN for Apify Standby MCP (or LINKEDIN_MCP_URL plus LINKEDIN_API_KEY for standalone). Pricing: confirmed closed/404 jobs cost $0; live verified details follow standard $0.24/1K ($0.18/1K Gold+) billing with $0 start fee. Returns MCP isError=true if jobIds is missing/empty, credentials are missing, rate limits hit, upstream fails, or quota is reached (HTTP 402).",
    annotations: { title: "Verify LinkedIn Job ATS Status", ...RO_ANNOTATIONS },
    inputSchema: {
      type: "object",
      required: ["jobIds"],
      properties: {
        jobIds: { type: "array", items: { type: "string" }, minItems: 1, maxItems: 20, description: "1-20 LinkedIn job URLs or numeric job IDs to verify." },
        includeRecruiterInfo: { type: "boolean", default: true, description: "Include public hiring-team/recruiter fields; set false for zero-PII mode." },
        includeSimilar: { type: "boolean", default: false, description: "Fetch LinkedIn similar-jobs blocks (disabled on non-Apify marketplace tiers)." },
        compact: { type: "boolean", default: false, description: "Return a concise high-signal field projection." },
        excludeEmptyFields: { type: "boolean", default: false, description: "Strip null, empty string, and empty array fields." },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        jobs: { type: "array", items: JOB_RECORD_SCHEMA },
        meta: RUN_META_SCHEMA,
      },
    },
  },
  {
    name: "get_linkedin_hiring_signals",
    title: "Get LinkedIn Company Hiring Signals",
    description:
      "Aggregate 1-row-per-company hiring intelligence dossiers combining LinkedIn job volume, live 4-ATS open role counts (or adaptive sampling for non-indexed SMBs), median USD salary, remote/hybrid mix, top skills, and YC/SEC metadata. Use get_linkedin_hiring_signals when you want employer-level summaries and velocity signals. Use search_linkedin_jobs instead when you need individual job postings, and use verify_linkedin_job_ats instead to check 1-20 specific job URLs or IDs for ghost-job/closed status. Defaults: maxItems=15 (hard cap 25 paying / 10 free on Apify Standby, no cursor pagination), compact=false, excludeEmptyFields=false. Requires APIFY_TOKEN for Apify Standby MCP (or LINKEDIN_MCP_URL plus LINKEDIN_API_KEY for standalone). Pricing: $0.65/1K company dossiers ($0.45/1K Gold+), $0 start fee. Returns MCP isError=true on invalid input, missing credentials, rate limits, upstream errors, or quota exhaustion (HTTP 402).",
    annotations: { title: "Get LinkedIn Hiring Signals", ...RO_ANNOTATIONS },
    inputSchema: {
      type: "object",
      properties: {
        keywords: { type: "string", description: "Optional role keywords to scope company hiring signals." },
        location: { type: "string", description: "Optional country, state, or city filter." },
        companies: { type: "array", items: { type: "string" }, description: "Optional list of employer names to summarize." },
        datePosted: { type: "string", description: "Optional posting window (e.g. 'any', 'past-hour', 'past-24h', 'past-week', 'past-month')." },
        maxItems: { type: "integer", default: 15, minimum: 1, maximum: 25, description: "Maximum company dossiers to return (free cap 10 on Apify Standby; no cursor pagination)." },
        compact: { type: "boolean", default: false, description: "Return a concise field projection." },
        excludeEmptyFields: { type: "boolean", default: false, description: "Strip null, empty string, and empty array fields." },
      },
    },
    outputSchema: {
      type: "object",
      properties: {
        summaries: { type: "array", items: COMPANY_SUMMARY_SCHEMA },
        meta: RUN_META_SCHEMA,
      },
    },
  },
];

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity,
});

function ensureStructuredContent(obj) {
  const res = obj?.result;
  if (!res || res.isError || res.structuredContent !== undefined || !Array.isArray(res.content)) {
    return obj;
  }
  const txt = res.content.find((c) => c?.type === "text" && typeof c.text === "string")?.text;
  if (!txt) return obj;
  try {
    const parsed = JSON.parse(txt);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      res.structuredContent = parsed;
    }
  } catch {}
  return obj;
}

function writeMsg(obj) {
  process.stdout.write(JSON.stringify(ensureStructuredContent(obj)) + "\n");
}

rl.on("line", async (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    writeMsg({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    return;
  }

  const hasId = req.id !== undefined && req.id !== null;

  // Answer MCP lifecycle and discovery locally so inspectors work before auth is configured.
  if (req.method === "initialize") {
    if (!hasId) return;
    const requested = typeof req.params?.protocolVersion === "string" ? req.params.protocolVersion : "2025-03-26";
    const protocolVersion = requested === "2025-06-18" ? "2025-06-18" : "2025-03-26";
    writeMsg({
      jsonrpc: "2.0",
      id: req.id,
      result: {
        protocolVersion,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVER_NAME, version: SERVER_VERSION },
      },
    });
    return;
  }
  if (req.method === "notifications/initialized" || req.method === "notifications/cancelled") {
    return;
  }
  if (req.method === "ping") {
    if (hasId) writeMsg({ jsonrpc: "2.0", id: req.id, result: {} });
    return;
  }
  if (req.method === "tools/list") {
    if (hasId) writeMsg({ jsonrpc: "2.0", id: req.id, result: { tools: TOOLS } });
    return;
  }

  if (IS_APIFY_ENDPOINT && !APIFY_TOKEN && !API_KEY) {
    if (req.id === undefined) {
      return;
    }
    if (req.method === "tools/call") {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: MISSING_TOKEN_MSG }],
        },
      });
    } else {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        error: { code: -32001, message: MISSING_TOKEN_MSG },
      });
    }
    return;
  }

  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (API_KEY) {
    headers["X-API-Key"] = API_KEY;
  } else if (APIFY_TOKEN) {
    headers["Authorization"] = `Bearer ${APIFY_TOKEN}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 50000);
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers,
      body: JSON.stringify(req),
      signal: controller.signal,
    });
    if (res.status === 202 || req.id === undefined) {
      return;
    }
    if (res.status === 402) {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: "Quota or billing limit reached (HTTP 402). Upgrade plan or check APIFY_TOKEN." }],
        },
      });
      return;
    }
    if (!res.ok) {
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: {
          isError: true,
          content: [{ type: "text", text: `Upstream MCP HTTP ${res.status}. Verify APIFY_TOKEN or LINKEDIN_API_KEY.` }],
        },
      });
      return;
    }
    const data = await res.json();
    writeMsg(data);
  } catch (err) {
    if (req.id !== undefined) {
      const msg = err?.name === "AbortError" ? "Request timed out after 50s" : "Network error reaching MCP endpoint";
      writeMsg({
        jsonrpc: "2.0",
        id: req.id,
        result: { isError: true, content: [{ type: "text", text: msg }] },
      });
    }
  } finally {
    clearTimeout(timer);
  }
});
