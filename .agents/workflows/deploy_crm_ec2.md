---
description: Deploy Next.js CRM project to an AWS EC2 instance
---

# Deployment Workflow for CRM on AWS EC2

## Prerequisites
- An AWS EC2 instance (Linux, e.g., Amazon Linux 2 or Ubuntu 22.04) with at least 2 GB RAM.
- SSH access to the instance (key pair).
- Domain (optional) and a DNS record pointing to the instance IP.
- Node.js 20 (or latest LTS) installed on the EC2.
- Git installed on the EC2.
- Port 3000 (or your chosen port) open in the security group (inbound TCP).
- `pm2` (or systemd) for process management.
- SQLite installed (or use the bundled SQLite binary).

## Steps
1. **Connect to EC2**
   ```bash
   ssh -i /path/to/your-key.pem ec2-user@<EC2_PUBLIC_IP>
   ```
2. **Update system and install dependencies**
   ```bash
   sudo apt-get update && sudo apt-get upgrade -y   # Ubuntu
   # or for Amazon Linux
   sudo yum update -y
   sudo yum install -y git curl
   ```
3. **Install Node.js (LTS)**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
   sudo apt-get install -y nodejs   # Ubuntu
   # Amazon Linux alternative:
   # sudo yum install -y nodejs
   node -v   # verify
   ```
4. **Install PM2 globally** (process manager)
   ```bash
   sudo npm install -g pm2
   ```
5. **Clone the repository**
   ```bash
   git clone <REPO_URL> crm-project
   cd crm-project
   ```
   *(If the repo is private, add the SSH key to the EC2 or use HTTPS with a token.)*
6. **Install project dependencies**
   ```bash
   npm ci   # clean install based on package-lock.json
   ```
7. **Configure environment variables**
   - Copy the local `.env` (adjust paths for Linux) to the EC2:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env`:
     - `DATABASE_URL=file:./db/custom.db` (SQLite file will be created in the project root).
     - Update any absolute Windows paths to relative Linux paths.
     - Set `NEXT_PUBLIC_BASE_URL=http://<EC2_PUBLIC_IP>:3000` if needed.
   ```bash
   nano .env   # edit accordingly
   ```
8. **Run Prisma migrations / generate** (if any)
   ```bash
   npx prisma migrate deploy   # applies any pending migrations
   npx prisma generate
   ```
9. **Build the Next.js app** (optional for production)
   ```bash
   npm run build
   ```
10. **Start the app with PM2**
    ```bash
    pm2 start npm --name crm -- run dev   # for development
    # or for production:
    # pm2 start npm --name crm -- start
    pm2 save   # persist across reboots
    ```
11. **Configure a reverse proxy (optional but recommended)**
    - Install Nginx:
      ```bash
      sudo apt-get install -y nginx
      ```
    - Create a server block `/etc/nginx/sites-available/crm`:
      ```nginx
      server {
          listen 80;
          server_name <YOUR_DOMAIN_OR_IP>;

          location / {
              proxy_pass http://127.0.0.1:3000;
              proxy_http_version 1.1;
              proxy_set_header Upgrade $http_upgrade;
              proxy_set_header Connection 'upgrade';
              proxy_set_header Host $host;
              proxy_cache_bypass $http_upgrade;
          }
      }
      ```
    - Enable and restart Nginx:
      ```bash
      sudo ln -s /etc/nginx/sites-available/crm /etc/nginx/sites-enabled/
      sudo nginx -t && sudo systemctl restart nginx
      ```
12. **Verify deployment**
    - Open a browser and navigate to `http://<EC2_PUBLIC_IP>` (or your domain). The CRM should load.
    - Test the WhatsApp Desk: link a device, send a message, and confirm real‑time sync works.
13. **Set up automatic start on reboot**
    ```bash
    pm2 startup systemd
    sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u $(whoami) --hp $(echo $HOME)
    ```
14. **Security hardening (optional)**
    - Enable HTTPS with Let’s Encrypt (certbot) if you have a domain.
    - Restrict inbound traffic to only ports 22 (SSH), 80/443 (HTTP/HTTPS).

---
**Notes**
- The project uses SQLite, which stores the DB file locally. Ensure the EC2 has write permission to the `db/` directory.
- If you prefer PostgreSQL/MySQL, update `DATABASE_URL` and run the appropriate Prisma migration.
- For continuous deployment, you can hook this workflow into a CI/CD pipeline (GitHub Actions) that SSHes into the EC2 and runs steps 5‑12.
---
