# Cloudflare Tunnel + Nginx

This setup exposes the local app to external users through Cloudflare Tunnel.
Cloudflare terminates public HTTPS, `cloudflared` forwards to local Nginx on
`127.0.0.1:8080`, and Nginx proxies to:

- Web: `127.0.0.1:3500`
- API: `127.0.0.1:8000`

## 1. Run app services

From the repo root:

```bash
bun dev
```

Or run separately:

```bash
bun --cwd apps/web run dev
apps/api/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
```

## 2. Install Nginx config

```bash
sudo cp deploy/nginx-cloudflare-tunnel.conf /etc/nginx/conf.d/fruitcheck-cloudflare-tunnel.conf
sudo nginx -t
sudo systemctl reload nginx
```

Edit `server_name fruitcheck.example.com;` if you want hostname matching in
Nginx logs/config. The tunnel itself uses `cloudflared-config.yml`.

## 3. Create and route Cloudflare Tunnel

```bash
cloudflared tunnel login
cloudflared tunnel create fruitcheck
cloudflared tunnel route dns fruitcheck fruitcheck.example.com
```

Update `deploy/cloudflared-config.yml`:

- Replace `<TUNNEL_UUID>`.
- Replace `<PUBLIC_HOSTNAME>`.
- Adjust `credentials-file` for your server user, for example `/root/.cloudflared/...`.

Then install/run:

```bash
mkdir -p ~/.cloudflared
cp deploy/cloudflared-config.yml ~/.cloudflared/config.yml
cloudflared tunnel ingress validate
cloudflared tunnel run fruitcheck
```

For systemd:

```bash
sudo cloudflared service install
sudo systemctl enable --now cloudflared
```

## Notes

- Keep Nginx bound to `127.0.0.1:8080`; external users should enter only through
  Cloudflare Tunnel.
- Do not configure public port `443` in this origin Nginx unless you also want
  direct public access.
- If production `next start` uses port `3000`, change `fruitcheck_web` from
  `127.0.0.1:3500` to `127.0.0.1:3000`.
