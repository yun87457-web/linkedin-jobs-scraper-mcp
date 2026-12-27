# linkedin-jobs-scraper-mcp

Thin stdio MCP wrapper for the cookie-free **LinkedIn Jobs Scraper & API | ATS Verify & MCP** Actor on Apify (`spiky_closet/linkedin-jobs-scraper`).

Searches public LinkedIn job postings without login or cookies, cross-references them against **12,548 live Workday, Greenhouse, Ashby, and Lever ATS boards** to verify open roles, recover direct ATS apply URLs, normalize salaries to USD, and surface factual staleness signals.

![LinkedIn Jobs Scraper & API Benchmarks and Architecture](https://raw.githubusercontent.com/yun87457-web/linkedin-jobs-scraper-mcp/main/assets/linkedin-scraper-v2-overview.png)

## Tools

- `search_linkedin_jobs` — Search public LinkedIn jobs with workplace, employment type, seniority, salary, title/tech, company size/followers, recruiter, YC/SEC, and ATS filters.
- `verify_linkedin_job_ats` — Batch ghost-job / closed-role verification for 1–20 LinkedIn job IDs or URLs (`$0` on confirmed closed/404).
- `get_linkedin_hiring_signals` — 1-row-per-company hiring dossiers combining LinkedIn volume, R2 ATS board aggregates, or adaptive SMB sampling.

## Quick Start (Claude Desktop, Cursor, Windsurf)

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

Or connect directly via Streamable HTTP: `https://spiky-closet--linkedin-jobs-scraper.apify.actor/mcp` with `Authorization: Bearer <YOUR_APIFY_TOKEN>`.

## Optional Environment Variables

- `APIFY_TOKEN` — Apify API token for Standby calls (`$0.50/1K` full details, `$0.35/1K` Gold+, `$0` start fee, `$0` filtered or closed jobs).
- `LINKEDIN_MCP_URL` — Custom standalone MCP endpoint URL (optional).
- `LINKEDIN_API_KEY` — API key header (`X-API-Key`) when targeting a custom standalone endpoint.

## License

MIT — Independent tool, not affiliated with LinkedIn, Microsoft, Workday, Greenhouse, Ashby, or Lever.
