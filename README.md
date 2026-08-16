# AI Job Description Generator

Generate a complete, professionally written job description from a short form — job title, skills, seniority, and a writing style — then edit, refine, and export it.

Built with **React + Vite** on the front end, **Node.js + Express** on the back end, and the **OpenAI API** for generation.

```
React  ──▶  Express  ──▶  OpenAI
                        (the API key never leaves the server)
```

![The generator in use: the job information form on the left, and the generated job description on the right with every section editable and individually regenerable](docs/screenshot.png)

---

## What it does

Writing a job description by hand means producing a summary, responsibilities, required skills, preferred skills, and benefits — then rewriting all of it when the tone is wrong for the audience. A startup wants something short and human; a bank wants something formal and structured.

This app takes the role details once and generates the whole thing in the requested style. Every section can then be edited in place or regenerated on its own.

### Features

- **Job information form** — title, department, seniority, years of experience, employment type, work arrangement, location, and optional company details.
- **Skills as tags** — add and remove, with case-insensitive de-duplication.
- **Optional responsibilities** — supply your own, or leave it empty and let the model infer them.
- **Four writing styles** — Professional, Startup, Simple, Corporate.
- **Six AI refine actions** — Improve, Shorten, Expand, Make Professional, Make Friendly, Regenerate.
- **Per-section regeneration** — rewrite just the responsibilities without touching anything else.
- **Fully editable output** — every section is an editable field, not a read-only blob.
- **Export** — copy to clipboard, download TXT, download PDF, or print with a dedicated print stylesheet.
- **Rate limited and validated** — 10 requests/minute/IP, with input validated before a single token is spent.

---

## Tech stack

| Layer | Choice |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Hook Form, Zod |
| Backend | Node.js 22, Express, Zod, Helmet, express-rate-limit |
| AI | OpenAI API with structured outputs (`gpt-4o-mini` by default) |
| PDF | jsPDF, generated client-side |
| Testing | Vitest, Supertest, Testing Library |
| Tooling | npm workspaces, ESLint 9, Docker, GitHub Actions |

---

## Architecture

```
ai-job-description-generator/
├── shared/                     Schemas and constants used by BOTH sides
│   └── src/
│       ├── constants.js        Templates, enums, input limits
│       └── schemas/            Zod: job input + job description output
│
├── server/
│   └── src/
│       ├── app.js              Express wiring
│       ├── routes/             Route definitions
│       ├── controllers/        Thin: read input, call service, shape response
│       ├── services/           aiService.js — the ONLY file that calls OpenAI
│       ├── prompts/            Prompt builders, template guidance, JSON schema
│       ├── validators/         Zod validation + input sanitizing middleware
│       ├── middleware/         Error handler, rate limiters
│       └── config/             Environment validated at boot
│
└── client/
    └── src/
        ├── components/         Form, tag input, editable sections, action bar
        ├── hooks/              useJobDescription — owns all JD state
        └── lib/                api.js, exporters.js (TXT / PDF / clipboard)
```

### Request flow

```
User fills the form
      ↓
Zod validates in the browser (same schema as the server)
      ↓
POST /api/jobs/generate
      ↓
Rate limiter  →  Zod validation  →  input sanitizing
      ↓
Prompt builder assembles a fenced, template-specific prompt
      ↓
OpenAI, constrained by a strict JSON schema
      ↓
Response validated against the Zod schema (one repair retry if malformed)
      ↓
React renders it as editable sections
```

---

## Getting started

### Prerequisites

- Node.js 20 or newer (developed on 22)
- An OpenAI API key

### Setup

```bash
git clone <your-repo-url>
cd ai-job-description-generator

npm install

cp server/.env.example server/.env
# open server/.env and set OPENAI_API_KEY

npm run dev
```

That starts both processes: the API on `http://localhost:5000` and the client on `http://localhost:5173`. In development the Vite proxy forwards `/api` to the server, so there is no CORS setup and no API URL to configure.

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the API and the client together |
| `npm run dev:server` | API only, with file watching |
| `npm run dev:client` | Client only |
| `npm test` | Runs every workspace's tests |
| `npm run lint` | ESLint across the repo |
| `npm run build` | Production client build into `client/dist` |
| `npm start` | Runs the API in production mode |

---

## Environment variables

All server-side. See `server/.env.example`.

| Variable | Default | Notes |
| --- | --- | --- |
| `OPENAI_API_KEY` | — | **Required.** Server-side only. |
| `OPENAI_MODEL` | `gpt-4o-mini` | Any model supporting structured outputs. |
| `PORT` | `5000` | |
| `NODE_ENV` | `development` | |
| `CORS_ORIGIN` | `http://localhost:5173` | Comma-separated list of allowed origins. |
| `RATE_LIMIT_WINDOW_MS` | `60000` | |
| `RATE_LIMIT_MAX` | `10` | Requests per window per IP on AI routes. |
| `TRUST_PROXY` | `0` | Set to `1` behind a single reverse proxy. |

The client has one optional variable, `VITE_API_URL`, used only for production builds where the API is on another host. **Anything prefixed with `VITE_` is compiled into the browser bundle — the OpenAI key must never go there.**

---

## API

All AI routes are `POST` under `/api/jobs` and return the same envelope:

```json
{ "data": { "jobDescription": { "...": "..." } } }
```

| Endpoint | Body |
| --- | --- |
| `POST /api/jobs/generate` | The job information form |
| `POST /api/jobs/regenerate` | The form, plus the previous JD to differ from |
| `POST /api/jobs/improve` | `{ jobDescription, template }` |
| `POST /api/jobs/shorten` | `{ jobDescription, template }` |
| `POST /api/jobs/expand` | `{ jobDescription, template }` |
| `POST /api/jobs/make-professional` | `{ jobDescription, template }` |
| `POST /api/jobs/make-friendly` | `{ jobDescription, template }` |
| `POST /api/jobs/regenerate-section` | `{ jobDescription, template, section }` |
| `GET /api/templates` | The available writing styles |
| `GET /api/health` | Liveness probe |

### Example

```http
POST /api/jobs/generate
Content-Type: application/json
```

```json
{
  "title": "Senior Laravel Developer",
  "department": "Engineering",
  "experienceLevel": "Senior",
  "yearsOfExperience": "5+ years",
  "employmentType": "Full-time",
  "workArrangement": "Remote",
  "location": "Karachi, Pakistan",
  "skills": ["PHP", "Laravel", "MySQL", "REST APIs"],
  "template": "professional"
}
```

```json
{
  "data": {
    "jobDescription": {
      "title": "Senior Laravel Developer",
      "about": "We are looking for an experienced Senior Laravel Developer…",
      "responsibilities": ["Design and develop scalable Laravel applications.", "…"],
      "requiredSkills": ["5+ years of PHP development experience.", "…"],
      "preferredSkills": ["Docker knowledge.", "…"],
      "benefits": ["Competitive salary", "…"]
    }
  }
}
```

### Errors

Every error uses the same shape, and never carries internal detail:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "Some of the details you entered are not valid.", "details": [...] } }
```

| Code | Status |
| --- | --- |
| `VALIDATION_ERROR` | 422 |
| `RATE_LIMITED` | 429 |
| `AI_UNAVAILABLE` | 502 |
| `AI_REFUSED` | 422 |
| `INVALID_JSON` | 400 |
| `NOT_FOUND` | 404 |
| `INTERNAL_ERROR` | 500 |

---

## Design decisions

The reasoning behind the parts that are not obvious from the file tree.

**The job description is a structured object, not markdown.** The model is constrained by a strict JSON schema and returns `{ title, about, responsibilities[], requiredSkills[], preferredSkills[], benefits[] }`. This single choice is what makes per-section regeneration a field swap instead of string surgery, the editor per-section instead of one giant textarea, and TXT/PDF two renderers over one shape instead of two parsers.

**One schema, both sides.** `shared/` holds the Zod schemas that the form and the API both use, so the client cannot submit something the server would reject for a different reason.

**Two representations of the JD shape, kept honest by a test.** The JSON Schema constrains generation; the Zod schema decides what is acceptable. That duplication is deliberate — and `responseSchema.test.js` fails if the two ever drift apart.

**Retries are narrow on purpose.** A malformed or wrong-shaped response gets exactly one repair attempt. A 401, a timeout, or a 429 gets none — a repair prompt cannot fix a bad key, and retrying only spends a second call to receive the same error.

**Section regeneration trusts nothing.** The model is asked for the whole object, but only the requested field is kept; the rest comes from the JD the client sent. "Regenerate responsibilities" is therefore incapable of quietly rewriting the benefits.

**The key stays on the server.** The browser only ever talks to this API. Provider errors are logged in full server-side and replaced with a generic message before they reach the client, so nothing resembling a key or a stack trace is ever returned.

**User input is fenced and sanitized.** Control characters, chat role markers, and provider special tokens are stripped, then the remaining text is fenced in `<job_input>` blocks that the system prompt identifies as data rather than instructions.

**No database in V1.** The client owns the job description state and posts it back with every refine action. No accounts, no persistence, no migrations — the scope stays on the thing the project is actually about.

---

## Testing

```bash
npm test
```

67 tests across three workspaces. The AI boundary is mocked, so the suite runs offline and costs nothing:

- **`server/tests/jobRoutes.test.js`** — routing, validation limits, sanitizing, error shaping, and a test asserting a leaked key never reaches the response.
- **`server/tests/aiService.test.js`** — structured-output request shape, the repair retry, and that provider errors do *not* trigger one.
- **`server/tests/responseSchema.test.js`** — keeps the JSON Schema and the Zod schema in step.
- **`server/tests/sanitize.test.js`** — prompt-injection scrubbing.
- **`shared/src/schemas/schemas.test.js`** — input limits.
- **`client/src/App.test.jsx`** — form to rendered output with only the network mocked.
- **`client/src/lib/pdf.test.js`** — runs the real jsPDF, including pagination.
- **`client/src/lib/exporters.test.js`** — plain-text rendering and filename slugs.
- **`client/src/components/TagInput.test.jsx`** — skills entry behaviour.

---

## Docker

```bash
export OPENAI_API_KEY=sk-...
docker compose up --build
```

The client is served by nginx on `http://localhost:8080` and proxies `/api` to the API container.

Images build from the repository root because both need `shared/`:

```bash
docker build -f server/Dockerfile -t jd-server .
docker build -f client/Dockerfile -t jd-client .
```

---

## Deployment

The API is designed to run as **a single long-lived Node process** — Render, Railway, or Fly. This matters: `express-rate-limit` keeps its counters in memory, which is accurate for one process but silently meaningless across serverless instances or multiple replicas. Deploying to serverless or scaling past one instance means moving the limiter to a shared store such as Redis first.

**API** — deploy `server/`, set `OPENAI_API_KEY`, set `CORS_ORIGIN` to the client's URL, and set `TRUST_PROXY=1` so the rate limiter sees real client IPs.

**Client** — deploy `client/` to Vercel or Netlify with `VITE_API_URL` pointing at the API, build command `npm run build`, output `client/dist`.

---

## Roadmap

V1 is intentionally complete and scoped. Planned next:

**V2** — user accounts, saved job descriptions, generation history, favourite templates (PostgreSQL).
**V3** — usage tiers, team workspaces, company-specific templates.

---

## License

MIT
