# Setup Guide: Granting the Portal Access to GitHub Billing Data

This guide walks you through creating the GitHub access token the portal needs and installing it securely. No developer experience is required — follow each step in order.

---

## Who must do this

You must be a **GitHub organization owner**. The billing usage endpoints the portal reads from are restricted to organization administrators. If you see a 403 error after setting up the token, verify your owner status at:
`https://github.com/orgs/YOUR-ORG/people?query=role:owner`

---

## Step 1 — Create a fine-grained personal access token

Fine-grained tokens are more secure than classic tokens because you can limit them to a single organization and a specific set of permissions.

1. Go to **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens**
   (direct link: https://github.com/settings/tokens?type=beta)

2. Click **Generate new token**.

3. Fill in:
   | Field | What to enter |
   |---|---|
   | **Token name** | `copilot-billing-portal` (or any descriptive name) |
   | **Expiration** | 90 days (calendar a reminder to rotate before it expires) |
   | **Resource owner** | Select your **organization** from the dropdown — not your personal account |

4. Under **Organization permissions**, find **Administration** and set it to **Read-only**.
   This single permission covers all the Copilot billing and usage-summary endpoints the portal needs.

5. Click **Generate token** at the bottom of the page.

6. **Copy the token immediately** — GitHub only shows it once. It starts with `github_pat_`.

> **Alternative: classic personal access token**
> If your organization does not yet support fine-grained tokens, create a classic token
> (https://github.com/settings/tokens) with the scopes:
> `manage_billing:copilot` and `read:org`.

---

## Step 2 — Add the token to the portal

Open (or create) the `.env` file in the root of the portal project:

```
GITHUB_TOKEN=github_pat_YOUR_TOKEN_HERE
GITHUB_ORG=your-org-name
```

Replace:
- `github_pat_YOUR_TOKEN_HERE` with the token you just copied
- `your-org-name` with your organization's login name (the part in the URL: `github.com/YOUR-ORG-NAME`)

**Important safety rules:**
- Never paste the token into JavaScript, HTML, or any file that is committed to git.
- Never share it in Slack, email screenshots, or chat.
- The `.env` file is listed in `.gitignore` and will not be committed.
- If you use Docker or a hosting platform, inject the value as an environment secret, not a build argument.

---

## Step 3 — Verify the token works

Run this command in a terminal (replace `YOUR-TOKEN` and `YOUR-ORG`):

```bash
curl -L \
  -H "Accept: application/vnd.github+json" \
  -H "Authorization: Bearer YOUR-TOKEN" \
  -H "X-GitHub-Api-Version: 2026-03-10" \
  https://api.github.com/orgs/YOUR-ORG/copilot/billing
```

**What a healthy response looks like:**
```json
{
  "seat_breakdown": {
    "total": 42,
    "active_this_cycle": 39,
    "inactive_this_cycle": 3,
    ...
  },
  "seat_management_setting": "assign_selected",
  ...
}
```

**Common errors:**

| HTTP status | Meaning | Fix |
|---|---|---|
| **401 Unauthorized** | Token is invalid, expired, or mistyped | Regenerate the token and paste it again |
| **403 Forbidden** | Token lacks permission, or you are not an org owner | Confirm you are an owner; check the token has Administration: Read |
| **404 Not Found** | Organization name is wrong, or the org has no Copilot subscription | Check the org login name in the URL; confirm Copilot Business is enabled |

---

## Step 4 — Start the portal

```bash
# Development
cd backend && npm run dev
# Open a second terminal
cd frontend && npm run dev
# Visit http://localhost:5173

# Or with Docker (single command)
docker compose up --build
# Visit http://localhost:3001
```

---

## Step 5 — Security and maintenance

- **Treat the token like a password.** Anyone who has it can read your organization's billing data.
- **Rotate on schedule.** Set a calendar reminder for 2 weeks before the token expires. Regenerate, update the `.env`, and restart the portal.
- **Revoke immediately if leaked.** Go to GitHub → Settings → Developer settings → Personal access tokens, find the token, and click **Delete**. Then generate a new one.
- The portal only issues GET requests. It cannot modify seats, settings, or any GitHub data.
