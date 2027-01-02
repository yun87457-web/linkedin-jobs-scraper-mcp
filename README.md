# LinkedIn Jobs Scraper & API | ATS Verify & MCP

![LinkedIn Jobs Scraper & API Benchmarks and Architecture](https://raw.githubusercontent.com/yun87457-web/linkedin-jobs-scraper-mcp/main/assets/linkedin-scraper-v2-overview.png)

[![yun87457-web/linkedin-jobs-scraper-mcp MCP server](https://glama.ai/mcp/servers/yun87457-web/linkedin-jobs-scraper-mcp/badges/score.svg)](https://glama.ai/mcp/servers/yun87457-web/linkedin-jobs-scraper-mcp)


Cookie-free, browserless Go LinkedIn public job search scraper, instant REST API, and native Streamable HTTP MCP server. Cross-references postings against **12,548 live Workday, Greenhouse, Ashby, and Lever ATS boards** to verify open roles, recover direct ATS apply URLs, normalize salaries to USD, and score stale or likely ghost listings at **$0 extra proxy cost**.

![LinkedIn Jobs Scraper & API Benchmarks and Architecture](https://raw.githubusercontent.com/yun87457-web/linkedin-jobs-scraper-mcp/main/assets/linkedin-scraper-v2-overview.png)

<!-- H2H_100_BENCHMARK_2027_01_02 -->
## Verified 100-Item Matched-Scale Benchmarks (2027-01-02)

Live same-scale (`100`-item target) head-to-head runs measured on `2027-01-02` across identical queries and regions (`dupes = 0` on all our runs; our figures show Apify platform compute cost, rival figures show billed run totals):

| Category | Actor | Status | Items | Time | Key Field Fill | Dupes | Cost (USD) |
| :--- | :--- | :--- | ---: | ---: | :--- | ---: | ---: |
| LinkedIn Jobs (US) | **Ours (`linkedin-jobs-scraper`, default)** | `SUCCEEDED` | `100` | `107.2s` | `salary 89.0%` · `desc 100.0%` · `ATS 46.0%` | `0` | `$0.00288` (comp) |
| LinkedIn Jobs (US) | **Ours (`linkedin-jobs-scraper`, `fastMode: true`)** | `SUCCEEDED` | `100` | **`20.94s`** | `postedAt 100.0%` · `applyUrl 100.0%` | `0` | `$0.00112` (comp) |
| LinkedIn Jobs (US) | `valig/linkedin-jobs-scraper` | `TIMED-OUT` | `90` | `183.98s` | `salary 12.22%` · `desc 100.0%` | `3` | `$0.0370` |
| LinkedIn Jobs (US) | `curious_coder/linkedin-jobs-scraper` | `SUCCEEDED` | `94` | `127.91s` | `salary 10.64%` · `desc 100.0%` | `0` | `$0.1781` |
| LinkedIn Ad Library (DE) | **Ours (`linkedin-ad-library-scraper`, `includeDetails`)** | `SUCCEEDED` | `100` | **`15.83s`** | **`clickUrl 96.0%`** · `ctas 86.0%` · `headline 86.0%` · `euDSA 100.0%` | `0` | `$0.00121` (comp) |
| LinkedIn Ad Library (DE) | `silva95gustavo/linkedin-ad-library-scraper` | `SUCCEEDED` | `99` | `245.35s` | `clickUrl 87.88%` · `ctas 81.82%` · `headline 85.86%` · `euDSA 100.0%` | `0` | `$0.3841` |
| LinkedIn Ad Library (DE) | `memo23/linkedin-ads-scraper` | `SUCCEEDED` | `10` | `5.4s` | `clickUrl 0.0%` · `ctas 0.0%` · `euDSA 0.0%` | `0` | `$0.0050` |
| Workday (NVIDIA) | **Ours (`workday-jobs-scraper`)** | `SUCCEEDED` | `100` | **`4.38s`** | **`salary 61.0%`** · **`desc 100.0%`** · `applyUrl 100.0%` | `0` | `$0.00019` (comp) |
| Workday (NVIDIA) | `glitchbound/workday-jobs-scraper` | `SUCCEEDED` | `100` | `46.29s` | `salary 0.0%` · `desc 18.0%` · `applyUrl 100.0%` | `0` | `$0.1001` |

### Free Live Dataset: 35,992 Global 4-ATS Tech Jobs (Q4 2026)

Inspect real output schema and quality before spending a cent:
- **Hugging Face:** [kannsky1/ats-jobs-36k-2026-q4](https://huggingface.co/datasets/kannsky1/ats-jobs-36k-2026-q4)
- **Kaggle:** [hyunle/ats-jobs-36k-live-tech-jobs](https://www.kaggle.com/datasets/hyunle/ats-jobs-36k-live-tech-jobs)

### Optional `fastMode` (Listing-Only Speed Mode)

By default, `fastMode` is `false` so you get full enrichment (`salary 89.0%`, `desc 100.0%`, live ATS verification `46.0%` in our `100`-job US benchmark). Set `"fastMode": true` when you only need fast job listings (`100/100` in **`20.94s`** — skips live ATS verification, detail-page fetches, and company enrichment):

```json
{
  "keywords": "software engineer",
  "location": "United States",
  "maxItems": 100,
  "fastMode": true
}
```

## Capabilities & Architecture

| Capability | Details |
|---|---|
| Execution engine | Single-binary Go HTTP/TLS worker pool — no headless browser, no LinkedIn login, no cookies |
| Live 4-ATS verification | Cross-checks employers against 12,548 live Workday, Greenhouse, Ashby, and Lever ATS boards via R2 snapshot index |
| Direct ATS apply URL recovery | Recovers `directAtsApplyUrl`, original `atsPostedAt`, and official ATS salary ranges behind LinkedIn's guest apply wall |
| Ghost-job & staleness scoring | Computes `ghostJobScore` (0–100), `ghostJobRisk`, `ghostJobSignals`, and seniority-aware ATS match validation |
| Enriched flat schema | 70+ flat top-level fields (CSV/Excel-ready): original currency + annualized USD salary, 195-skill taxonomy, visa sponsorship, workplace model, competition rate, YC batch, and SEC ticker |
| Optional `/company/` enrichment | Fetches public LinkedIn company size, followers, HQ, and website for non-ATS SMB employers (`enrichCompanyDetails: true`, $0 extra fee) |
| Interfaces | Apify Batch runs, Apify `MULTI_TENANT` Standby REST API (`/jobs`, `/job`, `/verify`, `/screen`), and native Streamable HTTP MCP (`/mcp`) |
| Built-in proxy | Rotating US residential proxy included by default; optional custom `proxyConfiguration.proxyUrls` supported with strict no-fallback isolation |

## Transparent Pay-Per-Event Pricing

- **Actor start fee:** **$0**
- **Filtered-out, unchanged (`onlyNewOrChanged`), and confirmed closed/404 jobs:** **$0**
- **Full job details + live ATS verification (`job-result`):** **$0.24 / 1,000** (**$0.18 / 1,000** on Gold+ tiers; **20,800+ free/mo** on `$5` credit)
- **Fast listings-only (`fetchDetails: false`, `job-listing`):** **$0.08 / 1,000** (**$0.05 / 1,000** on Gold+ tiers)
- **Company hiring dossiers (`mode: "summary"` / `/screen`, `company-summary`):** **$0.65 / 1,000** (**$0.45 / 1,000** on Gold+ tiers)
- **Free Apify plan:** Includes built-in residential proxy for up to **50 full-detail jobs** (or **250 listings-only**) per Batch run, and up to **15 details / 50 listings** per Standby request. Upgrade to a paid Apify plan or pass custom `proxyConfiguration.proxyUrls` for higher scale.

## Why ATS Verification Matters

LinkedIn hides external apply links behind a login wall for logged-out guest requests and ignores URL facets (`f_WT`, `f_JT`, `f_E`, `f_SB2`, `sortBy=DD`) on the guest search API.

1. **Direct ATS Recovery:** Matches LinkedIn postings against live Workday, Greenhouse, Ashby, and Lever snapshots (with strict seniority-tier matching) to recover `directAtsApplyUrl`, original `atsPostedAt`, and official compensation bands.
2. **Exact Client-Side Filtering ($0 on rejected rows):** Automatically boosts search recall and enforces `workplaceTypes`, `jobTypes`, `experienceLevels`, `minSalaryUsd`, `requireRecruiter`, `companySizeMin`, `companyFollowersMin`, and `atsFilter` client-side before billing.

## Quick Start (Apify Batch Input JSON)

```json
{
  "keywords": "software engineer",
  "location": "United States",
  "datePosted": "past-week",
  "maxItems": 25,
  "workplaceTypes": ["remote", "hybrid"],
  "minSalaryUsd": 150000,
  "verifyAts": true,
  "atsFilter": "exclude_likely_ghost"
}
```

Common migration aliases (`urls`, `queries`, `limit`, `maxJobs`, `rows`, `skipJobId`, `exclude_job_ids`, `publishedAt`, `workTypes`, `contractTypes`, `companyName`, `companyUrls`, `limitPerSource`, `splitByLocation`, `splitCountry`, `saveOnlyUniqueItems`, `startPage`, `scrapeCompany`) are automatically normalized in JSON payloads.

## Standby REST API Examples

Replace `<YOUR_APIFY_TOKEN>` with your token from Apify Console (`Settings -> Integrations`).

### Search & ATS-verify jobs (`POST /jobs` or `GET /jobs`)

```bash
curl -sS -X POST "https://spiky-closet--linkedin-jobs-scraper.apify.actor/jobs" \
  -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "keywords": "backend engineer",
    "location": "United States",
    "workplaceTypes": ["remote", "hybrid"],
    "minSalaryUsd": 150000,
    "atsFilter": "verified_live_only",
    "maxItems": 15
  }'
```

`GET /jobs` also supports comma-separated multi-value query parameters:

```bash
curl -sS -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  "https://spiky-closet--linkedin-jobs-scraper.apify.actor/jobs?keywords=golang&workplaceTypes=remote,hybrid&jobTypes=full_time,contract&maxItems=10"
```

### Verify specific LinkedIn job IDs or URLs (`POST /verify`)

```bash
curl -sS -X POST "https://spiky-closet--linkedin-jobs-scraper.apify.actor/verify" \
  -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "jobIds": ["4123456789", "https://www.linkedin.com/jobs/view/4123456790/"]
  }'
```

### Company hiring intelligence dossiers (`POST /screen` or `GET /screen`)

```bash
curl -sS -X POST "https://spiky-closet--linkedin-jobs-scraper.apify.actor/screen" \
  -H "Authorization: Bearer <YOUR_APIFY_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "companies": ["Stripe", "OpenAI", "Databricks"],
    "maxItems": 10
  }'
```

## MCP Server (Claude Desktop, Cursor, Windsurf, ChatGPT)

### Option 1: Stdio wrapper via `npx`

```json
{
  "mcpServers": {
    "linkedin-jobs": {
      "command": "npx",
      "args": ["-y", "linkedin-jobs-scraper-mcp"],
      "env": {
        "APIFY_TOKEN": "<YOUR_APIFY_TOKEN>"
      }
    }
  }
}
```

### Option 2: Direct Streamable HTTP MCP

- **URL:** `https://spiky-closet--linkedin-jobs-scraper.apify.actor/mcp`
- **Header:** `Authorization: Bearer <YOUR_APIFY_TOKEN>`
- **Protocol versions:** Negotiates `2025-06-18` (with `structuredContent` + compact JSON in `content[0].text`) and falls back to `2025-03-26`.
- **Tools:** `search_linkedin_jobs`, `verify_linkedin_job_ats`, `get_linkedin_hiring_signals`.

## Sample Output Record (Flat JSON)

```json
{
  "recordType": "job",
  "jobId": "4123456789",
  "jobUrl": "https://www.linkedin.com/jobs/view/4123456789/",
  "title": "Senior Backend Engineer",
  "companyName": "Acme Corp",
  "companyLinkedInSlug": "acme-corp",
  "locationRaw": "San Francisco, CA",
  "workplaceType": "hybrid",
  "employmentType": "Full-time",
  "seniorityNormalized": "senior",
  "salaryCurrency": "USD",
  "salaryMinUsd": 180000,
  "salaryMaxUsd": 220000,
  "skills": ["Go", "Kubernetes", "PostgreSQL"],
  "visaSponsorship": "yes",
  "atsVerificationStatus": "verified_live",
  "directAtsApplyUrl": "https://boards.greenhouse.io/acmecorp/jobs/123456",
  "atsPostedAt": "2026-12-18T14:20:00Z",
  "ghostJobScore": 10,
  "ghostJobRisk": "low",
  "companyAtsPlatform": "greenhouse",
  "companyAtsOpenJobsCount": 42
}
```

## Filter Cheat Sheet

| Category | Parameters |
|---|---|
| Search & Geo | `keywords`, `searchQueries`, `location`, `locations`, `geoIds`, `distance`, `startUrls`, `datePosted`, `sortBy`, `autoSplit`, `splitCountry` |
| Work Model & Comp | `workplaceTypes` (`remote`, `hybrid`, `on-site`), `jobTypes`, `experienceLevels`, `minSalaryUsd`, `maxSalaryUsd`, `requireSalary`, `hasEquity`, `visaSponsorshipOnly` |
| ATS & Ghost Risk | `verifyAts`, `atsFilter` (`all`, `verified_live_only`, `exclude_likely_ghost`, `non_ats_only`), `maxGhostJobScore`, `ycOnly`, `publicOnly` |
| Title & Skills | `titleInclude`, `titleExclude`, `descriptionInclude`, `descriptionExclude`, `mustMentionTech`, `skillMatchGroups`, `skillMatchScoreMin` |
| Companies & Recruiters | `companies` (names, numeric IDs, slugs, or `/company/` URLs), `excludeCompanies`, `removeAgency`, `enrichCompanyDetails`, `requireRecruiter`, `companySizeMin`, `companyFollowersMin` |
| Monitoring & Privacy | `onlyNewOrChanged` + `monitorName` (Batch only), `includeDescription`, `descriptionType`, `descriptionMaxChars`, `includeRecruiterInfo` (`false` = zero-PII GDPR mode) |

## Troubleshooting

- **MCP returns missing token or HTTP 401/403:** Set `APIFY_TOKEN` in your MCP client `env` block (or pass `Authorization: Bearer <YOUR_APIFY_TOKEN>` on Streamable HTTP / REST calls). For custom standalone deployments, set `LINKEDIN_MCP_URL` and `LINKEDIN_API_KEY`.
- **HTTP 402 (`charge_limit_reached`):** Your Apify monthly spend limit or run `maxTotalChargeUsd` was reached. Increase your Apify billing limit; partial responses only return and bill items that were successfully charged.
- **Fewer items than requested on the Free Apify plan:** Free runs cap built-in residential proxy usage at 50 full-detail / 250 listings-only jobs in Batch (15 details / 50 listings in Standby) and enforce bandwidth safety limits. Upgrade to any paid Apify plan or pass custom `proxyConfiguration.proxyUrls`.
- **Strict filters returning 0 items:** Filters like `companySizeMin`, `companyFollowersMin`, and `requireRecruiter` reject postings where that field is absent. Set `enrichCompanyDetails: true` when filtering SMBs by size or follower count.
- **`onlyNewOrChanged` rejected on Standby:** Persistent delta tracking uses per-user Apify Key-Value Stores and is supported in Batch mode only.

## Privacy, Non-Affiliation & Compliance

Processes publicly available corporate job postings without login or cookies. Independent tool, not affiliated with LinkedIn, Microsoft, Workday, Greenhouse, Ashby, Lever, or SmartRecruiters. Automated `ghostJobScore` reflects factual listing staleness and ATS-match signals only, not employer intent. Pass `includeRecruiterInfo: false` for strict GDPR zero-PII output.

## Changelog

- **v1.1.0:** Added live keyless non-4-ATS verification (Amazon/AWS, Oracle, Goldman Sachs, Ford, Dell, SmartRecruiters), cross-board Layer-1 fill-rate merge + 6,425-company YC OSS directory overlay, opt-in `includeSimilar` (`similar-jobs` + `people-also-viewed`), LinkedIn `/jobs/search-results` AI Search URLs, `compact` / `excludeEmptyFields` output projection, BYOK LLM enrichment (OpenAI/Anthropic/Gemini), SSRF-safe Batch alert digests (Webhook/Slack/Discord/Telegram), and lower pricing (`$0.35 -> $0.22/1K` details, `$0.10 -> $0.06/1K` listings, `$1.00 -> $0.65/1K` summaries).
- **v1.0.0:** Streaming Go TLS/H2 engine, 12,548-board 4-ATS live R2 verification (Workday + Greenhouse + Ashby + Lever), seniority-aware ATS matching, `$0` SMB enrichment pack, Standby REST + Streamable HTTP MCP (`2025-06-18` & `2025-03-26`), and transparent `$0.50 -> $0.35/1K` PPE billing.
