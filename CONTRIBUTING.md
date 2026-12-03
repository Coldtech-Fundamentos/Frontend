# Contributing to Frigora Frontend

## Setup and tests

Follow the [README](README.md) to start the Gateway and Angular. Run npm
commands from `Frigora-Frontend-main/` and keep `package-lock.json` up to date
when changing dependencies.

```bash
npm ci
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

Unit tests use Jasmine and Karma. Set `CHROME_BIN` if Chrome is installed in a
nonstandard location. Use test doubles for component and HTTP client tests.
Verify integration workflows in a browser against the local Gateway using
synthetic data.

Before opening an integration PR, verify these workflows:

1. Register and sign in as both `Owner` and `Provider`.
2. As the `Owner`, create a site and equipment with an initial reading, then
   check the equipment details and the temperature chart.
3. Create a request and check **Service List** as two distinct providers.
   Both should see the listing without customer, site, equipment, or
   description data. Only the first provider to accept it can open the details.
4. As the provider who accepted the request, assign a technician, record an
   intervention with an end time, and complete the request. As the `Owner`,
   submit a review.

## Code conventions

- Keep the existing domain layout and responsibilities: `infrastructure` for
  HTTP and mapping, `application` for state and workflows, `domain` for models,
  and `presentation` for views.
- Check the Gateway's OpenAPI contract before changing a client. Use IDs and
  names from the authorized resource without broadening access to populate a view.
- Use the configured `/api/v1` base URL. The interceptor only adds the session
  JWT to authenticated API requests. The Vercel presentation build targets the
  local Gateway; do not add secrets or application data to any browser build.
  Use synthetic test data and keep environment files and local dumps out of Git.
- Follow `.editorconfig` and `.prettierrc`. Write code identifiers, comments,
  tests, documentation, and commit messages in English. Update both
  `public/i18n/en.json` and `public/i18n/es.json` when changing translated UI text.

## Branches and commits

Use `develop` for integration and `main` for published releases. Create
`feature/<topic>` or `fix/<topic>` branches from `develop` and open pull requests
against `develop`. Use `release/vX.Y.Z` to promote a release to `main`, then
merge the result back into `develop`.

Group related changes and write
[Conventional Commits](https://www.conventionalcommits.org/) in English:

```text
fix(integration): use the gateway for local API requests
test(integration): cover request visibility by actor
docs: document local setup and contribution workflow
```

In the pull request, describe what changed, how you verified it, and any
configuration changes or known limitations. Request review before merging.
