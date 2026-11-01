# ArphaxTrade Test Dashboard

A Next.js test-user dashboard for read-only forecast outputs from ArphaxTrade's Databricks Unity Catalog pipeline. It renders the actual source table columns and rows instead of inventing a forecast schema.

## Vercel environment variables

- TEST_USER_EMAIL — test account email
- TEST_USER_PASSWORD — test account password; keep it in Vercel settings, never in Git
- SESSION_SECRET — random secret, at least 32 characters
- DATABRICKS_HOST — workspace URL
- DATABRICKS_HTTP_PATH — SQL warehouse HTTP path
- DATABRICKS_TOKEN — server-side Databricks token
- ARPHAX_FORECAST_TABLE — fully qualified Unity Catalog table name

Use a dedicated Databricks service principal with SELECT-only permission on the forecast table. The token is used only in server-side route handlers and is never sent to the browser.

## Deploy

Import the repository into Vercel and set Root Directory to dashboard. Add the environment variables, then deploy. Do not expose a public deployment until test credentials, session secret, Databricks credentials and the real forecast table are configured.

## Scope

Signed HTTP-only 8-hour test session, read-only Databricks query, no broker integration, no order placement, no fabricated predictions. This is a test research dashboard, not a production trading system or investment advice.

## Local

Run npm install and npm run dev from this directory after creating .env.local with the required variables.
