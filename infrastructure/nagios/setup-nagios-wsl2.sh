#!/usr/bin/env bash
set -euo pipefail

# Lightweight Nagios Core 4 setup for Netscope on WSL2 Ubuntu
# - Serves Nagios Web UI on port 8082 (never touches Jenkins on 8080)
# - Monitors Netscope Apache container on port 8081
# - Enables Basic authentication without hardcoding passwords

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
NAGIOS_CONF_DIR="/etc/nagios4/conf.d"
APACHE_SITES_DIR="/etc/apache2/sites-available"
HTPASSWD_FILE="/etc/nagios4/htpasswd.users"

echo "==> [1/6] Installing lightweight Nagios Core 4, plugins, and Apache2..."
sudo apt-get update
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y \
  nagios4 \
  nagios-plugins-basic \
  apache2 \
  apache2-utils \
  curl

echo "==> [2/6] Checking reachability of Netscope Apache website (http://localhost:8081)..."
TARGET_HOST="127.0.0.1"
if curl -fsS --max-time 3 "http://127.0.0.1:8081" >/dev/null 2>&1; then
  echo "    Reachable at http://127.0.0.1:8081"
else
  WIN_HOST_IP="$(awk '/nameserver/ {print $2; exit}' /etc/resolv.conf || true)"
  if [[ -n "${WIN_HOST_IP}" ]] && curl -fsS --max-time 3 "http://${WIN_HOST_IP}:8081" >/dev/null 2>&1; then
    TARGET_HOST="${WIN_HOST_IP}"
    echo "    localhost:8081 unreachable from WSL2 NAT; using Windows host IP ${TARGET_HOST}:8081"
  else
    echo "    WARNING: http://127.0.0.1:8081 is not responding yet."
    echo "    Ensure Terraform provisioned 'netscope-webserver' on port 8081."
    echo "    Nagios will monitor 127.0.0.1:8081 and report CRITICAL until Apache is up."
  fi
fi

echo "==> [3/6] Installing Netscope Nagios host & service configs..."
sudo mkdir -p "${NAGIOS_CONF_DIR}"
sudo cp "${SCRIPT_DIR}/objects/netscope-host.cfg" "${NAGIOS_CONF_DIR}/netscope-host.cfg"
sudo cp "${SCRIPT_DIR}/objects/netscope-services.cfg" "${NAGIOS_CONF_DIR}/netscope-services.cfg"

if [[ "${TARGET_HOST}" != "127.0.0.1" ]]; then
  sudo sed -i "s/address                 127.0.0.1/address                 ${TARGET_HOST}/" \
    "${NAGIOS_CONF_DIR}/netscope-host.cfg"
fi

echo "==> [4/6] Configuring Apache2 for Nagios UI on port 8082 with authentication..."
sudo a2enmod cgi rewrite auth_basic authn_file authz_user >/dev/null

# Keep port 8080 untouched for Jenkins; listen only on 8082 for Nagios UI
echo "Listen 8082" | sudo tee /etc/apache2/ports.conf >/dev/null

if [[ -f /etc/apache2/sites-enabled/000-default.conf ]]; then
  sudo a2dissite 000-default >/dev/null
fi
if [[ -f /etc/apache2/conf-enabled/nagios4-cgi.conf ]]; then
  sudo a2disconf nagios4-cgi >/dev/null
fi

sudo cp "${SCRIPT_DIR}/apache/nagios-8082.conf" "${APACHE_SITES_DIR}/nagios4-netscope.conf"
sudo a2ensite nagios4-netscope >/dev/null

# Ensure Nagios CGI authentication is enabled for nagiosadmin
sudo sed -i 's/^use_authentication=.*/use_authentication=1/' /etc/nagios4/cgi.cfg
for key in \
  authorized_for_system_information \
  authorized_for_configuration_information \
  authorized_for_system_commands \
  authorized_for_all_services \
  authorized_for_all_hosts; do
  if sudo grep -q "^${key}=" /etc/nagios4/cgi.cfg; then
    sudo sed -i "s/^${key}=.*/${key}=nagiosadmin/" /etc/nagios4/cgi.cfg
  else
    echo "${key}=nagiosadmin" | sudo tee -a /etc/nagios4/cgi.cfg >/dev/null
  fi
done

if [[ ! -f "${HTPASSWD_FILE}" ]]; then
  echo ""
  echo "Create password for Nagios web dashboard user 'nagiosadmin':"
  sudo htpasswd -c "${HTPASSWD_FILE}" nagiosadmin
else
  echo "    Existing ${HTPASSWD_FILE} preserved. To reset password run:"
  echo "    sudo htpasswd ${HTPASSWD_FILE} nagiosadmin"
fi
sudo chmod 640 "${HTPASSWD_FILE}"
sudo chown root:www-data "${HTPASSWD_FILE}"

echo "==> [5/6] Validating Nagios and Apache configurations..."
sudo nagios4 -v /etc/nagios4/nagios.cfg
sudo apache2ctl configtest

echo "==> [6/6] Starting Nagios Core 4 and Apache2 (port 8082)..."
sudo service nagios4 restart
sudo service apache2 restart

echo ""
echo "Nagios Core setup complete!"
echo " - Nagios Dashboard: http://localhost:8082 (user: nagiosadmin)"
echo " - Monitoring target: http://${TARGET_HOST}:8081"
