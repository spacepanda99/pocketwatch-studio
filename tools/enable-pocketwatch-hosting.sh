#!/usr/bin/env bash
# One-time setup in Google Cloud Shell with a project administrator account.
# No service account key is created. All calls target the verified project ID.
set -euo pipefail

project=skillsprouts-f2787
number=672662248930
repo_id=1468620587
pool=pw-hosting
provider=github-main
account=pw-hosting-deploy
email="$account@$project.iam.gserviceaccount.com"
label='Pocket Watch Hosting deploy'
workflow='spacepanda99/pocketwatch-studio/.github/workflows/pocketwatch-hosting.yml@refs/heads/main'
condition="assertion.repository_id == '$repo_id' && assertion.repository_owner_id == '207943331' && assertion.ref == 'refs/heads/main' && assertion.workflow_ref == '$workflow' && assertion.event_name in ['push','workflow_dispatch']"
die() { echo "$*" >&2; exit 1; }
cloud() { gcloud --project="$project" "$@"; }
pools() { cloud iam workload-identity-pools "$@" --location=global; }
providers() { pools providers "$@" --workload-identity-pool="$pool"; }

[[ "$(cloud projects describe "$project" --format='value(projectNumber)')" == "$number" ]] || die 'Unexpected project number or insufficient access.'
echo "Configuring $email for $workflow"
cloud services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com firebasehosting.googleapis.com

# Resume partial setup only for resources bearing our labels and trust policy.
if ! pools describe "$pool" >/dev/null 2>&1; then
  pools create "$pool" --display-name="$label"
fi
[[ "$(pools describe "$pool" --format='value(displayName)')" == "$label" ]] || die 'Unexpected existing identity pool.'
if ! providers describe "$provider" >/dev/null 2>&1; then
  providers create-oidc "$provider" --display-name="$label" \
    --issuer-uri='https://token.actions.githubusercontent.com' \
    --attribute-mapping='google.subject=assertion.repository_id' \
    --attribute-condition="$condition"
fi
providers list --format=json | python3 -c '
import json, sys
rows = json.load(sys.stdin)
if len(rows) != 1:
    sys.exit("Expected a dedicated pool with one provider.")
p = rows[0]
if (not p["name"].endswith("/providers/github-main")
    or p.get("disabled") or p.get("state") != "ACTIVE"
    or p.get("oidc", {}).get("issuerUri") != "https://token.actions.githubusercontent.com"
    or p.get("attributeCondition") != sys.argv[1]
    or p.get("attributeMapping") != {"google.subject":"assertion.repository_id"}):
    sys.exit("Provider settings differ. No access granted.")
' "$condition"

if ! cloud iam service-accounts describe "$email" >/dev/null 2>&1; then
  cloud iam service-accounts create "$account" --display-name="$label"
fi
[[ "$(cloud iam service-accounts describe "$email" --format='value(displayName)')" == "$label" ]] || die 'Unexpected service account.'
# Limit authority to the Firebase Hosting CLI roles. Never grant project Editor.
for role in roles/firebasehosting.admin roles/serviceusage.apiKeysViewer; do
  cloud projects add-iam-policy-binding "$project" --member="serviceAccount:$email" \
    --role="$role" --condition=None --format=none
done
cloud iam service-accounts add-iam-policy-binding "$email" \
  --member="principal://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/$pool/subject/$repo_id" \
  --role=roles/iam.workloadIdentityUser --condition=None --format=none
echo 'Authorization configured. Allow a few minutes for IAM to propagate.'
echo 'Run Publish Pocket Watch Hosting on main in GitHub Actions to verify the first release.'
