# AI Conversation History (`prompts/`)

## 1. Purpose
This directory stores the actual AI conversation transcripts used during the development of the **Event Ticket Booking System**, as required for the software engineering assessment. All transcripts placed here must preserve the original user prompts and AI responses in chronological order without rewriting, summarizing, or fabricating content.

---

## 2. AI Tools Used
- **ChatGPT** (`prompts/chatgpt/`) — Planning, requirement breakdown, architecture/design discussions, and troubleshooting.
- **Antigravity** (`prompts/antigravity/`) — Codebase implementation, Test-Driven Development (TDD) workflows, debugging, verification, and documentation.

---

## 3. Directory Organization

```text
prompts/
├── README.md
├── chatgpt/        # Exported ChatGPT conversations (Markdown or JSON/text)
└── antigravity/    # Exported Antigravity conversations (Markdown or JSONL/text)
```

Use descriptive filenames based on the conversation subject (for example: `01-backend-initialization.md`, `02-prisma-schema-setup.md`, `03-auth-tdd.md`, `04-frontend-redesign.md`).

---

## 4. Current Status & Included Transcripts

- **Included Transcripts:**
  - `prompts/chatgpt/01-project-history.md` — Exported ChatGPT conversation history covering planning, setup, and architecture discussions.
  - `prompts/antigravity/01-project-history.md` — Exported Antigravity conversation history covering backend/frontend implementation, TDD, verification, and documentation.
- **Pending Manual Export:** None. Both `.gitkeep` files remain empty directory placeholders.

---

## 5. Privacy & Redaction Checklist
Before committing any exported transcript, review and redact **only** sensitive values:
- Database passwords and full `DATABASE_URL` connection strings with credentials
- `JWT_SECRET` values and signed JWT tokens
- Admin passwords (`ADMIN_PASSWORD`) and any API keys
- Personal email addresses or private personal information not intended for public repositories

Replace redacted values with clear placeholders such as `[REDACTED_DB_PASSWORD]` or `[REDACTED_JWT_SECRET]` without altering the surrounding technical discussion.
