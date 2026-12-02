# Google Tag Manager — container, workspaces, environments (T-4590)

GTM is the single easiest place to break sales: a broken GA4 Configuration tag
means zero analytics on a fully live site. The container is therefore treated
like code — exported here, reviewed in a PR, promoted by environment.

## Ownership

The founder owns the Google accounts (same rule as the rest of the
infrastructure). CI has no Google access, so importing a container is a manual,
reviewed step and never automatic.

## Container

One Web Container `Fade Web (fade.com.ua)` serves the public host
`fade.com.ua`, including `/booking` (T-053). `admin.fade.com.ua` is not in this
container; a separate container appears only when `shop.fade.com.ua` or another
public host appears (ADR 0017). One GA4 measurement ID per container, with a
different ID per environment.

## Workspace and environments

- Every change goes Workspace → Review → publish. Publishing straight to live
  without a workspace diff is not allowed.
- `Staging` (`staging.fade.com.ua`, own `G-` ID) and `Live` (`fade.com.ua`,
  working `G-` ID). Promotion is Staging → Live as a separate step with the
  diff in the PR.
- Each environment is its own GTM version that supplies its measurement ID
  through a Variable default value — not through two duplicated tag sets.

## Files in this directory

| File | Contents |
|------|----------|
| `container.json` | Workspace export of the container (tags, triggers, variables) |
| `environments.json` | `Staging` / `Live` environments with their GA4 IDs |

Both files are exported from GTM Admin → Export Container and committed
whenever a tag changes. They do not exist yet: the container itself is created
in the GTM UI by the owner (T-4590 acceptance), and the first export is
committed right after.

## Export

1. GTM → Admin → Container → Export Container, choose the workspace.
2. Save as `container.json` in this directory.
3. Admin → Environments → Export as `environments.json`.
4. Commit both with the tag change they describe.

## Import and rollback

1. Open the exported JSON in the PR diff — that is the review.
2. GTM → Admin → Import Container into the target workspace; preview, then
   publish.
3. Rollback is a version rollback in GTM (Admin → Versions → the previous
   version → Publish), followed by restoring the matching `container.json` so
   the repository never disagrees with live.

## Environment variables (public, not secrets)

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_GTM_ID` | Container ID, e.g. `GTM-XXXXXXX` |
| `NEXT_PUBLIC_GA4_MEASUREMENT_ID` | `G-XXXXXXX`; staging and live differ |
| `GA4_API_SECRET` | Server-only, Measurement Protocol (T-4597); never `NEXT_PUBLIC_` |
