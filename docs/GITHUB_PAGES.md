# GitHub Pages

This project is a static Vite app. GitHub should publish it with a **GitHub Actions** workflow, not Jekyll from `/` or `/docs`.

Official docs:

- [Configuring a publishing source](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Using custom workflows with GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)

## Expected URL

Repository: `Plugin-factory-fl/TheChic_Spreadsheet_Labeler_Portal`

Project site:

```
https://plugin-factory-fl.github.io/TheChic_Spreadsheet_Labeler_Portal/
```

The Vite `base` path is injected at build time from `actions/configure-pages` (`BASE_PATH`). Local `npm run dev` stays at `/`.

## One-time enablement

1. Open the GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Ensure GitHub Actions is allowed for the repo (**Settings → Actions → General**).
5. Push to `main`, or open **Actions → Deploy GitHub Pages → Run workflow**.

The first successful run creates the `github-pages` environment and prints the live URL on the workflow summary.

## What the workflow does

File: [`.github/workflows/deploy-github-pages.yml`](../.github/workflows/deploy-github-pages.yml)

On every push to `main` (and on manual dispatch):

1. Check out the repo.
2. Install Node 22 and `npm ci`.
3. Run `npm run build` with `BASE_PATH` set to the Pages subpath.
4. Upload `dist/` with `actions/upload-pages-artifact`.
5. Publish with `actions/deploy-pages`.

Required `GITHUB_TOKEN` permissions are declared in the workflow:

- `contents: read`
- `pages: write`
- `id-token: write`

## Files that matter for Pages

| Path | Why it is here |
| --- | --- |
| `.github/workflows/deploy-github-pages.yml` | Official Actions publishing source |
| `public/.nojekyll` | Stops Jekyll from ignoring underscored Vite assets if someone later publishes from a branch |
| `vite.config.ts` | Reads `BASE_PATH` so CSS/JS URLs work on a project site |
| `README.md` | Points staff and operators at the live URL and enablement steps |

Do **not** point Pages at `/docs` or the repo root. Those sources expect finished HTML (or Jekyll), not this Vite `src/` tree.

The nested `BridalLiveHelper_CE SOURCE CODE/` folder is design reference only. It is not part of the Pages artifact.

## Troubleshooting

**Workflow fails with “Get Pages site failed” or missing environment**  
Pages source is still “Deploy from a branch”. Switch it to **GitHub Actions**.

**Site loads but CSS/JS 404**  
The build ran without `BASE_PATH`. Confirm `actions/configure-pages` ran and that `vite.config.ts` still reads `process.env.BASE_PATH`.

**Blank page after a custom domain change**  
Set the domain in **Settings → Pages**. A `CNAME` file in the repo does not, by itself, attach or remove a custom domain.

**Private repo Pages**  
GitHub Pages for private repositories requires a paid GitHub plan. The workflow can still build; the site will not be public until Pages is available on the account.
