#!/bin/bash
# Perbarui aturan ufw + Nginx real_ip supaya port 80/443 hanya menerima trafik
# dari range IP Cloudflare, dan Nginx membaca IP asli pengunjung dari header
# CF-Connecting-IP. Dijadwalkan cron karena Cloudflare kadang mengubah range-nya.
set -e

COMMENT="cloudflare-managed"

# --- ufw ---
sudo ufw status numbered | grep "$COMMENT" | awk -F'[][]' '{print $2}' | sort -rn | while read -r n; do
  yes | sudo ufw delete "$n" >/dev/null 2>&1 || true
done

for ip in $(curl -s https://www.cloudflare.com/ips-v4/) $(curl -s https://www.cloudflare.com/ips-v6/); do
  sudo ufw allow from "$ip" to any port 80,443 proto tcp comment "$COMMENT"
done

sudo ufw reload

# --- Nginx real_ip ---
{
  for ip in $(curl -s https://www.cloudflare.com/ips-v4/); do echo "set_real_ip_from $ip;"; done
  for ip in $(curl -s https://www.cloudflare.com/ips-v6/); do echo "set_real_ip_from $ip;"; done
  echo 'real_ip_header CF-Connecting-IP;'
} | sudo tee /etc/nginx/conf.d/cloudflare-realip.conf > /dev/null

sudo nginx -t && sudo systemctl reload nginx
