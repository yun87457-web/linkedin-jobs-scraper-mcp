# n8n-nodes-adpulse-linkedin-jobs

n8n community node for searching public LinkedIn jobs, verifying ghost jobs against 4 ATS boards, and screening hiring signals via RapidAPI.

This is an n8n community node with native AI Agent tool support (`usableAsTool: true`) powered by RapidAPI.

## Installation

### n8n Cloud / Verified Community Nodes

Search for **LinkedIn Jobs & ATS Verifier (AdPulse)** in the n8n nodes panel and click **Install**.

### Self-Hosted n8n

Go to **Settings → Community Nodes → Install** and enter `n8n-nodes-adpulse-linkedin-jobs`.

## Credentials

1. Subscribe to [LinkedIn Jobs & ATS Verifier (AdPulse) on RapidAPI](https://rapidapi.com/HYunLe/api/linkedin-jobs-scraper-4-ats-ghost-job-verifier-api) (a free trial plan is available).
2. Copy your RapidAPI key from the RapidAPI dashboard.
3. In n8n, create a **LinkedIn Jobs & ATS Verifier (AdPulse) API** credential and paste your RapidAPI key.
4. Click **Save** — n8n verifies the key automatically against the live endpoint.

## Operations

| Operation | Endpoint | Description |
| :--- | :--- | :--- |
| **Search Jobs** | `POST /jobs` | Search public LinkedIn jobs with salary, recency, YC, agency, and ATS filters. |
| **Get Job Details** | `GET /job` | Fetch full details for a single LinkedIn job ID. |
| **Verify Jobs on ATS** | `POST /verify` | Cross-check LinkedIn job IDs against live ATS boards to flag ghost jobs. |
| **Screen Hiring Signals** | `POST /screen` | Summarize active LinkedIn hiring volume by company. |

## Worked Examples

### Example 1: Search Jobs (`software engineer`)

Live API response (trimmed):

```json
{
  "jobs": [
    {
      "recordType": "job",
      "jobId": "4497727067",
      "jobUrl": "https://www.linkedin.com/jobs/view/software-engineer-backend-python-at-venmo-4497727067",
      "jobSlug": "software-engineer-backend-python-at-venmo",
      "title": "Software Engineer, Backend Python",
      "companyName": "Venmo",
      "companyLinkedInUrl": "https://www.linkedin.com/company/venmo",
      "companyLinkedInSlug": "venmo",
      "companyLogoUrl": "https://media.licdn.com/dms/image/v2/C560BAQFqYO6c_JfA5A/company-logo_100_100/company-logo_100_100/0/1630671648627/venmo_logo?e=214748364...",
      "postedAt": "2026-12-26"
    }
  ],
  "meta": {
    "atsVerifiedLive": 0,
    "cacheHits": 0,
    "closedOr404Skipped": 0,
    "companyPagesFetched": 0,
    "detailFetches": 0,
    "directAtsUrlsRecovered": 0,
    "disclaimer": "Processes publicly available corporate job postings without login or cookies. Independent tool, not affiliated with LinkedIn, Microsoft, ...",
    "durationMs": 3152,
    "emittedJobs": 2,
    "emittedSummaries": 0
  }
}
```

### Example 2: Verify Jobs on ATS

Live API response (trimmed):

```json
{
  "jobs": [
    {
      "recordType": "job",
      "jobId": "4497727067",
      "jobUrl": "https://www.linkedin.com/jobs/view/4497727067",
      "title": "Software Engineer, Backend Python",
      "companyName": "Venmo",
      "companyLinkedInUrl": "https://www.linkedin.com/company/venmo",
      "companyLinkedInSlug": "venmo",
      "companyLogoUrl": "https://media.licdn.com/dms/image/v2/C560BAQFqYO6c_JfA5A/company-logo_100_100/company-logo_100_100/0/1630671648627/venmo_logo?e=214748364...",
      "postedRelative": "3 days ago",
      "postedDaysAgo": 3
    }
  ],
  "meta": {
    "atsVerifiedLive": 1,
    "cacheHits": 0,
    "closedOr404Skipped": 0,
    "companyPagesFetched": 0,
    "detailFetches": 1,
    "directAtsUrlsRecovered": 1,
    "disclaimer": "Processes publicly available corporate job postings without login or cookies. Independent tool, not affiliated with LinkedIn, Microsoft, ...",
    "durationMs": 1122,
    "emittedJobs": 1,
    "emittedSummaries": 0
  }
}
```

Use n8n's **Split Out** node to iterate over individual records in `items`, `jobs`, `ads`, or `summaries`.

## Error Handling

- `401` / `403`: Verify your RapidAPI key and active subscription to LinkedIn Jobs & ATS Verifier (AdPulse).
- `429`: RapidAPI rate limit or monthly quota reached. Wait briefly or upgrade your plan.
- Enable **Continue On Fail** in node settings to emit `{ "error": "..." }` instead of halting the workflow.

## AI Agent Support

`usableAsTool: true` is enabled so n8n AI Agent nodes can call this node directly as a tool.

## Compatibility

- n8n Nodes API Version: `1` (`strict: true`)
- Node Name: `linkedInJobs` (`LinkedIn Jobs & ATS Verifier (AdPulse)`)
- Credential Name: `linkedInJobsApi` (`LinkedIn Jobs & ATS Verifier (AdPulse) API`)
- Source Repository: [yun87457-web/linkedin-jobs-scraper-mcp](https://github.com/yun87457-web/linkedin-jobs-scraper-mcp)

## License

MIT
