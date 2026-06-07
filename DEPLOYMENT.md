# VPS Deployment Guide

This guide deploys ImageConvert to a Linux VPS (Ubuntu 22.04/24.04) using Docker
and an Nginx reverse proxy with HTTPS. The app processes images on the server
with Sharp, so a VPS with at least **1 vCPU / 2 GB RAM** is recommended (more
RAM/CPU improves batch throughput).

---

## 1. Provision the server

Point your domain's DNS **A record** at the VPS public IP. Then SSH in:

```bash
ssh root@YOUR_SERVER_IP
```

Create a non-root sudo user (recommended) and a basic firewall:

```bash
adduser deploy && usermod -aG sudo deploy
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw enable
```

## 2. Install Docker

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER     # log out/in to apply
```

This includes the Docker Compose plugin (`docker compose`).

## 3. Get the code

```bash
git clone https://github.com/your-org/image-converter.git
cd image-converter
```

## 4. Configure environment

```bash
cp .env.example .env
nano .env
```

Set at minimum:

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

Add analytics IDs if you use them. `docker-compose.yml` automatically reads `.env`.

## 5. Build & run

```bash
docker compose up -d --build
```

Verify it's healthy:

```bash
docker compose ps
curl -I http://localhost:3000        # expect HTTP 200
```

The container listens on `127.0.0.1:3000` (mapped). Nginx will sit in front of it.

## 6. Nginx reverse proxy

Install Nginx:

```bash
sudo apt update && sudo apt install -y nginx
```

Create `/etc/nginx/sites-available/imageconvert`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    # Allow large uploads (must be >= the app's 50MB per-file limit, with headroom
    # for batches). Match or exceed proxyClientMaxBodySize in next.config.ts.
    client_max_body_size 60M;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Streaming downloads (ZIP / converted files) — don't buffer.
        proxy_buffering off;
        proxy_read_timeout 300s;
    }
}
```

> **Important:** `client_max_body_size 60M` is required, otherwise Nginx rejects
> large uploads with a 413 before they reach the app. The `X-Forwarded-For`
> header is what the in-app rate limiter uses to identify clients.

Enable and reload:

```bash
sudo ln -s /etc/nginx/sites-available/imageconvert /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

## 7. HTTPS with Let's Encrypt

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

Certbot edits the Nginx config for TLS and sets up auto-renewal (verify with
`sudo certbot renew --dry-run`).

## 8. Updates

```bash
cd image-converter
git pull
docker compose up -d --build
docker image prune -f          # reclaim old layers
```

## 9. Operations

**Logs**

```bash
docker compose logs -f web
```

**Resource limits** (optional) — add to the `web` service in `docker-compose.yml`:

```yaml
    deploy:
      resources:
        limits:
          cpus: "2.0"
          memory: 2g
```

**Temp file storage** — converted files live in the container's `/tmp` (mounted
as a 2 GB `tmpfs`) and are auto-deleted after 24 hours by the app. For very large
batches, raise the `tmpfs` size in `docker-compose.yml`.

**Scaling** — the bundled rate limiter and temp storage are per-instance. To run
multiple instances behind a load balancer, switch the limiter to Redis and use a
shared volume (or object storage) for outputs.

---

## Alternative: bare-metal (without Docker)

```bash
# Install Node.js 20.9+ and build tooling for sharp
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs build-essential

npm ci
npm run build

# Run under a process manager
sudo npm i -g pm2
NEXT_PUBLIC_SITE_URL=https://yourdomain.com pm2 start npm --name imageconvert -- start
pm2 save && pm2 startup
```

Then put Nginx + Certbot in front exactly as in steps 6–7.
