# Windsor-DTW Rides

A flat-rate booking app for ground transfers between Windsor / Essex County and Detroit Metropolitan Airport (DTW). Built to run entirely on Google Cloud: **Next.js on Cloud Run** + **Cloud SQL Postgres** + **Secret Manager** + **Resend** for email.

## Stack

- **Next.js 15** (App Router) + **TypeScript**, output `standalone` for a tiny Docker image
- **Tailwind CSS** + lightweight shadcn-style primitives
- **Cloud SQL Postgres** via the `postgres` driver (postgres-js)
- **Custom session auth**: bcryptjs + signed JWT in an httpOnly cookie (`jose`)
- **Resend** for transactional email
- **Cloud Run** for hosting; **Artifact Registry** for the image; **GitHub Actions + Workload Identity Federation** for CI/CD

## Pricing

Two-tier flat rate, in either direction, defined in [`lib/pricing.ts`](lib/pricing.ts):

| Tier | Conditions | Fare |
|---|---|---|
| Standard    | Up to 4 passengers and up to 2 large bags | **$85 CAD**  |
| Large group | 5+ passengers or more than 2 bags         | **$110 CAD** |

## Project layout

```
app/
  page.tsx                       # Marketing landing
  book/                          # Customer booking flow + confirmation
  admin/
    login/page.tsx               # Operator sign-in (outside the protected shell)
    (dashboard)/                 # Auth-gated admin shell
  actions/{auth,bookings,admin}.ts
components/
  ui/                            # button, input, card, badge, select, ...
  site/                          # public header + footer
  admin/                         # admin-only components
lib/
  db.ts                          # postgres-js client (server-only)
  auth.ts                        # bcrypt + JWT cookie session (server-only)
  auth-edge.ts                   # Edge-safe slice used by middleware
  email.ts                       # Resend wrapper + HTML templates
  pricing.ts                     # fare tiers (single source of truth)
  validations.ts                 # zod schemas
  types.ts                       # Booking / Direction / AdminUser
  utils.ts                       # cn, currency, date helpers
middleware.ts                    # protects /admin/** via JWT cookie
db/migrations/                   # plain .sql files
scripts/
  migrate.ts                     # idempotent migration runner
  create-admin.ts                # creates / resets an admin login
Dockerfile                       # Cloud Run image (multi-stage, ~150 MB)
.github/workflows/deploy.yml     # build, push, deploy on push to main
```

---

## Local development

### 1. Prereqs

- Node 20+
- Either a local Postgres, **or** the [Cloud SQL Auth Proxy](https://cloud.google.com/sql/docs/postgres/sql-proxy) pointed at your dev Cloud SQL instance.

### 2. Install

```bash
npm install
```

### 3. Configure env

```bash
cp .env.local.example .env.local
# Generate AUTH_SECRET:
openssl rand -hex 32
```

Fill in `DATABASE_URL`, `AUTH_SECRET`, `RESEND_*`, etc.

### 4. Run migrations + create an admin

```bash
npm run db:migrate
npm run db:create-admin -- you@example.com 'somePassword'
```

### 5. Start

```bash
npm run dev
```

Open <http://localhost:3000>. The admin lives at `/admin/login`.

---

## Deploy to Google Cloud (Cloud Run + Cloud SQL)

### One-time setup (CLI walkthrough)

```bash
# Pick your values
export PROJECT_ID=your-gcp-project
export REGION=us-central1
export SERVICE=windsor-dtw-rides
export REPO=apps                  # Artifact Registry repo name
export SQL_INSTANCE=windsor-dtw-db
export DB_NAME=windsor_dtw
export DB_USER=app_user

gcloud config set project "$PROJECT_ID"

# 1) Enable the required APIs
gcloud services enable \
  run.googleapis.com \
  sqladmin.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  iamcredentials.googleapis.com \
  cloudbuild.googleapis.com

# 2) Create an Artifact Registry repo for the Docker image
gcloud artifacts repositories create "$REPO" \
  --repository-format=docker --location="$REGION"

# 3) Provision Cloud SQL (smallest tier; bump in prod)
gcloud sql instances create "$SQL_INSTANCE" \
  --database-version=POSTGRES_16 \
  --tier=db-f1-micro \
  --region="$REGION" \
  --root-password="$(openssl rand -hex 16)"

gcloud sql databases create "$DB_NAME" --instance="$SQL_INSTANCE"

# DB user with a strong password (save this!)
DB_PASSWORD="$(openssl rand -hex 24)"
gcloud sql users create "$DB_USER" --instance="$SQL_INSTANCE" --password="$DB_PASSWORD"

# 4) Stash secrets in Secret Manager
INSTANCE_CONN="$PROJECT_ID:$REGION:$SQL_INSTANCE"
DB_URL="postgres://$DB_USER:$DB_PASSWORD@/$DB_NAME?host=/cloudsql/$INSTANCE_CONN"

printf %s "$DB_URL"                | gcloud secrets create DATABASE_URL    --data-file=-
printf %s "$(openssl rand -hex 32)" | gcloud secrets create AUTH_SECRET    --data-file=-
printf %s "re_xxx"                 | gcloud secrets create RESEND_API_KEY  --data-file=-
printf %s "Windsor-DTW Rides <bookings@yourdomain.com>" \
                                   | gcloud secrets create RESEND_FROM     --data-file=-
printf %s "ops@yourdomain.com"     | gcloud secrets create OPERATOR_EMAIL  --data-file=-

# 5) Service account for the Cloud Run service to read those secrets + connect SQL
gcloud iam service-accounts create cloud-run-runtime --display-name="Cloud Run runtime"
RUN_SA="cloud-run-runtime@$PROJECT_ID.iam.gserviceaccount.com"

for sec in DATABASE_URL AUTH_SECRET RESEND_API_KEY RESEND_FROM OPERATOR_EMAIL; do
  gcloud secrets add-iam-policy-binding "$sec" \
    --member="serviceAccount:$RUN_SA" --role=roles/secretmanager.secretAccessor
done

gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:$RUN_SA" --role=roles/cloudsql.client
```

### Apply migrations from your laptop

In one terminal, open a Cloud SQL Auth Proxy tunnel:

```bash
cloud-sql-proxy --port 5432 "$PROJECT_ID:$REGION:$SQL_INSTANCE"
```

In another, run:

```bash
DATABASE_URL="postgres://$DB_USER:$DB_PASSWORD@127.0.0.1:5432/$DB_NAME" \
  npm run db:migrate

DATABASE_URL="postgres://$DB_USER:$DB_PASSWORD@127.0.0.1:5432/$DB_NAME" \
  npm run db:create-admin -- ops@yourdomain.com 'somePassword'
```

### First manual deploy (no CI yet)

```bash
gcloud builds submit --tag "$REGION-docker.pkg.dev/$PROJECT_ID/$REPO/$SERVICE:manual"

gcloud run deploy "$SERVICE" \
  --image "$REGION-docker.pkg.dev/$PROJECT_ID/$REPO/$SERVICE:manual" \
  --region "$REGION" \
  --service-account "$RUN_SA" \
  --add-cloudsql-instances "$INSTANCE_CONN" \
  --set-secrets DATABASE_URL=DATABASE_URL:latest \
  --set-secrets AUTH_SECRET=AUTH_SECRET:latest \
  --set-secrets RESEND_API_KEY=RESEND_API_KEY:latest \
  --set-secrets RESEND_FROM=RESEND_FROM:latest \
  --set-secrets OPERATOR_EMAIL=OPERATOR_EMAIL:latest \
  --set-env-vars NEXT_PUBLIC_SITE_URL=https://YOUR-DOMAIN \
  --allow-unauthenticated \
  --min-instances 0 --max-instances 5
```

The output prints the Cloud Run URL. Set `NEXT_PUBLIC_SITE_URL` to that URL (or your custom domain) and re-deploy if you changed it.

### Continuous deploy via GitHub Actions

The provided workflow at [.github/workflows/deploy.yml](.github/workflows/deploy.yml) builds and deploys on every push to `main`. To wire it up:

#### 1. Create a deployer service account
```bash
gcloud iam service-accounts create gh-deployer --display-name="GitHub deployer"
DEPLOYER_SA="gh-deployer@$PROJECT_ID.iam.gserviceaccount.com"

for role in \
  roles/run.admin \
  roles/iam.serviceAccountUser \
  roles/artifactregistry.writer \
  roles/cloudsql.client; do
  gcloud projects add-iam-policy-binding "$PROJECT_ID" \
    --member="serviceAccount:$DEPLOYER_SA" --role="$role"
done
```

#### 2. Set up Workload Identity Federation
```bash
gcloud iam workload-identity-pools create github-pool \
  --location=global --display-name="GitHub Actions"

gcloud iam workload-identity-pools providers create-oidc github \
  --location=global \
  --workload-identity-pool=github-pool \
  --display-name="GitHub OIDC" \
  --attribute-mapping="google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref" \
  --attribute-condition="assertion.repository=='YOUR-ORG/YOUR-REPO'" \
  --issuer-uri="https://token.actions.githubusercontent.com"

# Let GitHub impersonate the deployer SA for your repo
gcloud iam service-accounts add-iam-policy-binding "$DEPLOYER_SA" \
  --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')/locations/global/workloadIdentityPools/github-pool/attribute.repository/YOUR-ORG/YOUR-REPO"
```

#### 3. Configure the GitHub repo

In **Settings → Secrets and variables → Actions**:

**Repository variables** (non-secret):

| Name | Example |
|---|---|
| `GCP_PROJECT_ID`         | `your-gcp-project` |
| `GCP_REGION`             | `us-central1` |
| `CLOUD_RUN_SERVICE`      | `windsor-dtw-rides` |
| `ARTIFACT_REGISTRY_REPO` | `apps` |
| `CLOUD_SQL_INSTANCE`     | `your-gcp-project:us-central1:windsor-dtw-db` |
| `SITE_URL`               | `https://YOUR-DOMAIN` |

**Repository secrets**:

| Name | Value |
|---|---|
| `GCP_DEPLOYER_SA` | `gh-deployer@your-gcp-project.iam.gserviceaccount.com` |
| `GCP_WORKLOAD_IDENTITY_PROVIDER` | `projects/PROJECT_NUMBER/locations/global/workloadIdentityPools/github-pool/providers/github` |

Push to `main` and the workflow will build, push to Artifact Registry, and roll out a new Cloud Run revision.

---

## Custom domain

Point your domain at Cloud Run:

```bash
gcloud beta run domain-mappings create \
  --service "$SERVICE" --domain rides.example.com --region "$REGION"
```

Follow the DNS records it prints, wait for TLS to provision, then update `NEXT_PUBLIC_SITE_URL` (Cloud Run env var) so the operator email's admin link uses the real URL.

---

## Notes & trade-offs

- **Sessions** are stateless JWTs in an httpOnly cookie. Rotating `AUTH_SECRET` invalidates everyone's session (intentional).
- **No RLS**: Cloud SQL is plain Postgres. Authorization is enforced in server actions via `requireSession()` before any write.
- **Booking is a request**: payment is collected by the driver. No Stripe integration in this scope.
- **Customer accounts**: none — every booking is a guest checkout.
- **Cost**: Cloud SQL has a minimum (~$10/mo for `db-f1-micro`). Cloud Run scales to zero, so app-side cost is near zero at idle.
