# Deploys and Netlify credits

Netlify builds and publishes the site on every push to `main`, and each build uses Netlify credits, which are limited.

- Commit and push all work to the `dev` branch, not `main`.
- Do not push to `main`, merge into `main`, or open pull requests unless the user explicitly asks to deploy. Pull requests can trigger Netlify Deploy Previews, which also use credits.
- Batch related changes so one deploy covers them, and tell the user when `dev` has changes waiting to go live.
- To deploy when asked: merge `dev` into `main` and push `main`.
