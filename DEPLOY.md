# Deploying Women Aflame TV

The site is a single Node/Express app that serves both the API and the built
React front-end, and stores uploaded audio/images on disk under `data/`.
**Because there are file uploads, you need a host with a persistent disk** —
otherwise uploaded sermons and quote images disappear on every redeploy.

## Which host? (quick guide)

| Option | Cost | Effort | Best for |
|---|---|---|---|
| **Render** (recommended) | ~$7/mo | Click-based, auto-deploys from GitHub | Easiest reliable option with uploads |
| **VPS** (Hetzner/DigitalOcean) | ~$5/mo | Run a few commands | Cheapest, full control |
| Railway / Fly.io | usage-based | Medium | If you already use them |

If unsure, use **Render** — it reads the included `render.yaml` and sets almost
everything up for you.

---

## Option A — Render (recommended)

1. Push this repo to GitHub (already done).
2. Create an account at https://render.com and connect your GitHub.
3. Click **New → Blueprint**, pick the `womenaflametv` repo. Render reads
   `render.yaml` and proposes a web service with a 5 GB persistent disk.
4. Before the first deploy, set the **`ADMIN_EMAILS`** environment variable to
   the email address you will log in with (e.g. `womenaflametv@gmail.com`).
   `AUTH_SECRET` is generated for you.
5. Click **Apply**. Render runs `npm install --include=dev && npm run build`
   then `npm start`. First build takes a few minutes.
6. When it's live, open the Render URL, **create your account with the same
   email** you put in `ADMIN_EMAILS`, then open **Admin dashboard** from the
   account menu and start uploading.
7. (Optional) Add your custom domain under the service's **Settings → Custom
   Domains**; Render issues free SSL.

Every future `git push` to `main` auto-deploys. Uploads persist on the disk.

---

## Option B — VPS (cheapest)

On a fresh Ubuntu server:

```bash
# 1. Install Node 20 + git
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs git

# 2. Clone and build
git clone https://github.com/kezieodike-dotcom/womenaflametv.git
cd womenaflametv
npm install
npm run build

# 3. Configure admin + secret
echo "ADMIN_EMAILS=womenaflametv@gmail.com" >> .env
echo "AUTH_SECRET=$(openssl rand -hex 32)" >> .env

# 4. Run it kept-alive with pm2
sudo npm install -g pm2
NODE_ENV=production pm2 start "npm start" --name women-aflame
pm2 save && pm2 startup   # follow the printed command to survive reboots
```

Then put nginx in front of it for a domain + HTTPS (I can provide that config).
The `data/` folder on the server holds all uploads and content — back it up.

---

## Notes

- **Admin access:** the first account to register is admin; or set
  `ADMIN_EMAILS` to grant specific emails.
- **Backups:** everything editable lives in `data/` (accounts, content JSON,
  uploaded media). Copy that folder to back up the whole site's content.
- **Scaling storage later:** to move audio/images off the server disk to cloud
  object storage (S3 / Cloudflare R2), only `mediaStore.ts` needs to change.
