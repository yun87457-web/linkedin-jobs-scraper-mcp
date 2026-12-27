# linkedin-jobs-scraper-mcp

![LinkedIn Jobs Scraper & API Benchmarks and Architecture](https://raw.githubusercontent.com/yun87457-web/linkedin-jobs-scraper-mcp/main/assets/linkedin-scraper-v2-overview.png)

[![yun87457-web/linkedin-jobs-scraper-mcp MCP server](https://glama.ai/mcp/servers/yun87457-web/linkedin-jobs-scraper-mcp/badges/score.svg)](https://glama.ai/mcp/servers/yun87457-web/linkedin-jobs-scraper-mcp)

Cookie-based LinkedIn scrapers get accounts locked and bill you for stale reposts. This zero-dependency stdio MCP wrapper (`1.0.1`) connects to our cookie-free Go engine (core `v1.1.0`, Apify build `1.0.7`, `89 MB` peak RSS, `0.6s` to `5.4s` live latency, `6 calls / 5 jobs`), which cross-checks postings against **13,000+ live 4-ATS boards** (`greenhouse 5,650`, `ashby 3,771`, `lever 1,663`, `workday 1,988` tenant boards) to flag closed roles and recover direct ATS apply URLs.

## Tools

- `search_linkedin_jobs` returns public LinkedIn jobs filtered by workplace, type, seniority, salary, tech stack, company size, recruiter, YC/SEC, and live 4-ATS status.
- `verify_linkedin_job_ats` runs batch ghost-job and closed-role checks on 1 to 20 LinkedIn job IDs or URLs (`$0` on confirmed closed/404).
- `get_linkedin_hiring_signals` emits 1-row-per-company dossiers combining LinkedIn volume, 4-ATS board aggregates, and adaptive SMB sampling.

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

Or connect via Streamable HTTP at `https://spiky-closet--linkedin-jobs-scraper.apify.actor/mcp` with `Authorization: Bearer <YOUR_APIFY_TOKEN>`.

## Environment Variables

- `APIFY_TOKEN` sets your Apify token (`$0.24/1K` full details, `$0.18/1K` Gold+, `$0.08/1K` listings-only, `$0.05/1K` Gold+, `$0.65/1K` company dossiers, `$0.45/1K` Gold+, `$0` start fee, `$0` closed or filtered jobs; 20,800+ details free/mo on `$5` credit).
- `LINKEDIN_MCP_URL` optionally points at a standalone MCP endpoint.
- `LINKEDIN_API_KEY` sends `X-API-Key` when targeting a custom standalone endpoint.

## Also Available On

- **Apify Store:** [apify.com/spiky_closet/linkedin-jobs-scraper](https://apify.com/spiky_closet/linkedin-jobs-scraper)
- **RapidAPI REST:** [linkedin-jobs-scraper-4-ats-ghost-job-verifier-api](https://rapidapi.com/HYunLe/api/linkedin-jobs-scraper-4-ats-ghost-job-verifier-api)
- **API.market Store:** [api.market/store/adpulse-labs](https://api.market/store/adpulse-labs)
- **o11 Gateway Docs:** [o11-gateway.md#linkedin](https://github.com/yun87457-web/adpulse-mcp-servers/blob/main/docs/o11-gateway.md#linkedin) (`https://linkedin.openagentgateway.shop`)
- **Live Coverage Checker (`$0`):** [yun87457-web.github.io/linkedin-jobs-scraper-mcp/](https://yun87457-web.github.io/linkedin-jobs-scraper-mcp/)
- **Gateway Portal:** [openagentgateway.shop](https://openagentgateway.shop/)
- **Official MCP Registry:** `io.github.yun87457-web/linkedin-jobs-scraper-mcp`
- **All 10 AdPulse Labs APIs:** [adpulse-mcp-servers](https://github.com/yun87457-web/adpulse-mcp-servers)

## License

MIT. Independent tool, not affiliated with LinkedIn, Microsoft, Workday, Greenhouse, Ashby, or Lever.
