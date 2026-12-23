<!-- markdownlint-configure-file
{
  "MD043": {
    "headings": [
      "# JSONPath Development Dependency Update",
      "## Server Deployment Setup",
      "## Follow-Up Workspace Setup And Testing"
    ]
  }
}
-->

# JSONPath Development Dependency Update

Owner: Version Deployment chat, Stratus PR #910, targeting `master`.

## Server Deployment Setup

None. JSONPath is a transitive development dependency of BFJ. No published
`@stratusjs` package version, production configuration, schema, cache operation
or activation changes are required. Do not publish packages for this update.

The original dependency update accidentally removed Tailwind's nested YAML
lock entry. Restore that entry from the target branch so the pinned
Node 18.19.1/npm 9.2.0 clean installation remains valid.

## Follow-Up Workspace Setup And Testing

Run `npm ci --install-links=true` and `npm test` with the pinned tools, and
verify JSONPath queries and BFJ parsing. Review dependency and lockfile scope
before human merge. Stop on installation, build or regression failures.

Rollback is a reviewed revert of the dependency lockfile change; no customer
or server state needs restoration. Keep the existing PR checkout until merge
verification, then remove its own build scratch and retire the checkout.
Validation receipts are consolidated in the release chat's private
`dev/task-ledgers/unmerged-main-repos/stratus-910.json` record.
