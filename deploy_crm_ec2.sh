#!/usr/bin/env bash

# deploy_crm_ec2.sh
# ------------------------------------------------------------
# Automated deployment script for the Next.js CRM project on a Linux EC2 instance.
# ------------------------------------------------------------
# Prerequisites (must be satisfied on the EC2 before running this script):
#   - SSH access with a user that has sudo privileges (e.g., ec2-user or ubuntu)
#   - Git installed (the script will install it if missing)
#   - A domain name (optional) and DNS record pointing to the instance IP
#   - Open inbound TCP ports 22 (SSH) and 80/443 (HTTP/HTTPS) in the security group
#   - If you want HTTPS, you will need a domain and certbot (installed later)
# ------------------------------------------------------------

set -euo pipefail

# ---- Configuration ------------------------------------------------
# Edit these variables as needed before running the script.
REPO_URL="<REPLACE_WITH_YOUR_GIT_REPO_URL>"   # e.g., git@github.com:youruser/crm-project.git
PROJECT_DIR="crm-project"
NODE_VERSION="20"   # LTS version to install
APP_PORT=3000        # Port the Next.js app will listen on
PM2_PROCESS_NAME="crm"
# ------------------------------------------------------------

# Helper function for logging
log() {
  echo -e "\033[1;34[DEPLOY]\033[0m $*"
}

log "Updating package lists"
if command -v apt-get >/dev/null; then
  sudo apt-get update -y
  sudo apt-get upgrade -y
elif command -v yum >/dev/null; then
  sudo yum update -y
else
  echo "Unsupported package manager. Install updates manually."; exit 1
fi

log "Installing required packages"
if command -v apt-get >/dev/null; then
  sudo apt-get install -y git curl build-essential
elif command -v yum >/dev/null; then
  sudo yum install -y git curl gcc gcc-c++ make
fi

log "Installing Node.js $NODE_VERSION (LTS)"
curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | sudo -E bash -
if command -v apt-get >/dev/null; then
  sudo apt-get install -y nodejs
else
  # Amazon Linux 2 uses yum
  sudo yum install -y nodejs
fi
node -v
npm -v

log "Installing PM2 globally"
sudo npm install -g pm2

log "Cloning repository"
if [ -d "$PROJECT_DIR" ]; then
  log "Directory $PROJECT_DIR already exists – pulling latest changes"
  cd "$PROJECT_DIR"
  git pull
else
  git clone "$REPO_URL" "$PROJECT_DIR"
  cd "$PROJECT_DIR"
fi

log "Installing project dependencies"
npm ci

log "Setting up environment variables"
if [ -f .env.example ]; then
  cp .env.example .env
fi
# Adjust Windows paths to Linux relative paths if needed
sed -i "s|\\\\|/|g" .env
# Ensure SQLite DB path is relative
sed -i "s|DATABASE_URL=.*|DATABASE_URL=file:./db/custom.db|" .env

log "Running Prisma migrations (if any)"
# If you use Prisma, ensure the binary is installed
npx prisma migrate deploy || true
npx prisma generate

log "Building the Next.js app (optional for production)"
npm run build

log "Starting the app with PM2"
# Use dev mode for quick start; replace with "start" for production
pm2 start npm --name "$PM2_PROCESS_NAME" -- run dev
pm2 save

log "Configuring Nginx reverse proxy (optional)"
if command -v nginx >/dev/null; then
  sudo apt-get install -y nginx || sudo yum install -y nginx
  sudo tee /etc/nginx/sites-available/crm <<EOF
server {
    listen 80;
    server_name _;  # replace with your domain or leave as default
    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF
  sudo ln -sf /etc/nginx/sites-available/crm /etc/nginx/sites-enabled/crm
  sudo nginx -t && sudo systemctl restart nginx
  log "Nginx configured and restarted"
else
  log "Nginx not installed – skipping reverse proxy setup"
fi

log "Deployment complete. Access the app at http://<EC2_PUBLIC_IP> (or your domain)."

# End of script
