# Influencer Sourcing Agent

An AI agent team that finds, analyzes, and ranks influencer/creator candidates for brand partnerships. Built on the Claude Agent SDK.

## How it works

A lead orchestrator spawns specialized subagents in parallel:

1. **TikTok Sourcer** — Finds creators via Apify TikTok scraper
2. **Instagram Sourcer** — Discovers creators via hashtag + profile scraping
3. **Web Researcher** — Finds creators through listicles, competitor analysis, niche communities
4. **Profile Analyzer** — Deep-dives each creator's content, aesthetic, audience quality
5. **Report Writer** — Scores brand fit (1-10), writes personalized outreach DMs, exports report

## Setup

```bash
npm install
export ANTHROPIC_API_KEY="your-api-key"
export APIFY_TOKEN="your-apify-token"
```

## Usage

```bash
npx tsx agent.ts "Find 20 TikTok creators in clean beauty, 10K-250K followers, 2%+ engagement for GlowVita collagen launch targeting women 25-40"
```

Output lands in `files/reports/influencer_report.json` and `influencer_report.csv`.

## Architecture

```
Lead Agent (orchestrator)
├── tiktok-sourcer (haiku) → files/raw_creators/tiktok.json
├── instagram-sourcer (haiku) → files/raw_creators/instagram.json  
├── web-researcher (haiku) → files/raw_creators/web_research.json
├── profile-analyzer (sonnet) → files/analyzed_creators/
└── report-writer (sonnet) → files/reports/
```

## Requirements

- Node.js 18+
- Anthropic API key
- Apify API token (for Instagram/TikTok scraping)
