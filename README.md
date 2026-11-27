# Netscope — Infrastructure Automation & Monitoring Platform

**See Your Infrastructure. Control Everything.**

Netscope is an academic DevOps infrastructure automation and monitoring platform that brings together **Terraform**, **Ansible**, **Docker**, **Apache HTTP Server**, **Nagios Core**, **Node.js (Express.js)**, and **React (Vite + Tailwind CSS)** into a clean operational dashboard.

---

## Project Overview

Netscope demonstrates an end-to-end DevOps lifecycle on a single laptop (Windows + WSL2 Ubuntu) without interfering with an existing Jenkins installation on port `8080`:

1. **Provision (`Terraform + Docker`)**: Creates the `netscope-network` bridge network and runs the `netscope-webserver` (`httpd:2.4`) Apache container on host port `8081`.
2. **Deploy (`Ansible` in WSL2)**: Builds the React + Vite production bundle (`dist/`), validates the container bind mount (`/usr/local/apache2/htdocs/`), verifies HTTP `200` and built JS/CSS assets, and writes `deployment-status.json`.
3. **Monitor (`Nagios Core 4` in WSL2 + Express API)**: Runs Nagios Core on port `8082` with HTTP Basic Authentication and active `check_http` checks against port `8081`, while the Node.js backend combines live HTTP probes with real Nagios `statusjson.cgi` telemetry.

---

## Architecture Diagram

```text
+-------------------------------------------------------------------+
|                        User Browser                               |
|   React + Vite UI (:5173)        Netscope Production Site (:8081) |
+-------------+------------------------------------+----------------+
              | REST API (CORS)                    | HTTP GET
              v                                    v
+----------------------------------+   +----------------------------+
|  Node.js + Express API (:5000)   |   |  Docker: netscope-webserver |
|  - /api/health                   |-->|  httpd:2.4 (8081 -> 80)    |
|  - /api/infrastructure/status    |   |  Mount: dist/ -> htdocs/   |
|  - /api/deployment/status        |   |  Network: netscope-network |
|  - /api/monitoring/status        |   +-------------+--------------+
|  - /api/nagios/status            |                 ^
|  - /api/activity                 |                 | check_http (-p 8081)
+-------------+--------------------+                 |
              | Basic Auth (statusjson.cgi)          |
              v                                      |
+----------------------------------------------------+--------------+
|  WSL2 Ubuntu — Nagios Core 4 + Apache2 (:8082)                    |
|  - Host: netscope-webserver                                       |
|  - Services: Website HTTP Availability, Apache Server, Latency    |
+-------------------------------------------------------------------+

Existing Jenkins remains untouched on port 8080 (http://localhost:8080)
```

---

## Technologies Used

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Lucide React |
| Backend API | Node.js, Express.js, CORS, dotenv |
| Infrastructure Provisioning | Terraform (`kreuzwerker/docker ~> 3.0`), Docker, Apache HTTP Server (`httpd:2.4`) |
| Configuration & Deployment | Ansible (WSL2 Ubuntu local connection), Jinja2 templates |
| Monitoring | Nagios Core 4, Nagios Plugins (`check_http`), Apache2 (`port 8082`, Basic Auth) |

---

## Port Configuration

Port `8080` is reserved for an existing **Jenkins** installation. All Netscope services use dedicated ports:

| Service | Port | URL | Notes |
| --- | --- | --- | --- |
| React Frontend (Vite Dev) | `5173` | `http://localhost:5173` | Landing page & Netscope dashboard |
| Node.js Backend (Express) | `5000` | `http://localhost:5000` | REST API, Docker/Terraform & Nagios integration |
| Existing Jenkins | `8080` | `http://localhost:8080` | Kept running & unmodified |
| Netscope Apache Web Server | `8081` | `http://localhost:8081` | Docker host port `8081 -> 80` |
| Nagios Core Web Interface | `8082` | `http://localhost:8082` | Redirects to `/nagios/` (Basic Auth required) |

---

## Project Structure

```text
DevOps Infrastructure Monitor/
├── backend/                          # Node.js + Express REST API (port 5000)
│   ├── config/env.js                 # Environment & path configuration
│   ├── controllers/                  # Request handlers & response validation
│   ├── middleware/                   # Error, 404 & response validation middleware
│   ├── routes/                       # Express Router endpoints (/api/*)
│   ├── services/                     # Health, Terraform/Docker, Ansible, Nagios & HTTP probe
│   ├── .env.example                  # Backend environment template
│   ├── .gitignore
│   ├── package.json
│   └── server.js
├── infrastructure/
│   ├── ansible/                      # Stage 4: Ansible website deployment (WSL2)
│   │   ├── ansible.cfg               # Ansible defaults & Python interpreter
│   │   ├── inventory.ini             # Local WSL2 inventory (ansible_connection=local)
│   │   ├── deploy.yml                # Idempotent build, verify & deployment playbook
│   │   ├── group_vars/all.yml        # Shared paths, container & URL variables
│   │   ├── templates/                # Jinja2 template for deployment-status.json
│   │   └── .gitignore
│   ├── nagios/                       # Stage 5: Lightweight Nagios Core 4 (WSL2)
│   │   ├── apache/nagios-8082.conf   # Apache2 vhost on port 8082 with Basic Auth
│   │   ├── objects/
│   │   │   ├── netscope-host.cfg     # Host & check_netscope_http command (port 8081)
│   │   │   └── netscope-services.cfg # Website HTTP, Apache & latency checks
│   │   ├── setup-nagios-wsl2.sh      # Automated WSL2 Nagios Core 4 installer
│   │   └── .gitignore
│   └── terraform/                    # Stage 3: Terraform + Docker Apache provisioning
│       ├── main.tf                   # Docker network, httpd:2.4 image & container
│       ├── providers.tf              # kreuzwerker/docker provider (~> 3.0)
│       ├── variables.tf              # Configurable image, names, ports & website_dir
│       ├── outputs.tf                # Container ID, name, network & website_url
│       ├── terraform.tfvars.example
│       └── .gitignore                # Ignores local state & .terraform/
├── src/                              # React + Vite frontend (port 5173)
│   ├── components/                   # Reusable UI & layout components
│   ├── pages/                        # Landing page & 4 dashboard pages
│   └── services/api.js               # Backend API client
├── .env.example                      # Frontend environment template
├── .gitignore
├── package.json
└── README.md
```

---

## Backend API Endpoints

| Method & Endpoint | Purpose | Key Response Fields |
| --- | --- | --- |
| `GET /api/health` | Verifies Express backend availability | `status`, `serverRunning`, `uptimeSeconds`, `timestamp` |
| `GET /api/infrastructure/status` | Reads `terraform.tfstate` and runs read-only `docker inspect` | `terraformStatus`, `dockerNetworkName`, `apacheContainerName`, `containerStatus`, `websitePort`, `verified` |
| `GET /api/deployment/status` | Reads Ansible `deployment-status.json` | `playbookName`, `playbookStatus`, `deploymentTimestamp`, `targetDirectory`, `executionResult`, `websiteUrl` |
| `GET /api/monitoring/status` | Runs live HTTP check (`:8081`) + queries Nagios status | `available`, `httpStatusCode`, `responseTimeMs`, `status` (`UP`/`DOWN`), `nagiosStatus`, `apacheServiceState`, `serviceState`, `lastChecked` |
| `GET /api/nagios/status` | Queries Nagios `statusjson.cgi` (with Basic Auth) or `status.dat` | `connected`, `nagiosStatus`, `serviceSummary`, `services`, `lastCheck` |
| `GET /api/activity` | Returns recent observed system, infra, deploy & monitor events | `events[]`, `count`, `timestamp` |

---

## Setup & Execution Instructions

### 1. Prerequisites

- **Node.js** (v18+) and **npm**
- **Docker Desktop** (with WSL2 integration enabled)
- **Terraform** (`>= 1.5.0`)
- **WSL2 Ubuntu** with `ansible`, `nagios4`, `nagios-plugins-basic`, `apache2`, and `curl`

### 2. Start the Node.js Backend (`port 5000`)

```cmd
cd backend
copy .env.example .env
npm install
npm run dev
```

Update `backend/.env` locally (never commit this file) with your Nagios password after setting up Nagios:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173,http://localhost:8081
MONITOR_TARGET_URL=http://localhost:8081
TERRAFORM_STATE_PATH=../infrastructure/terraform/terraform.tfstate
DEPLOYMENT_STATUS_PATH=../infrastructure/ansible/deployment-status.json
NAGIOS_URL=http://localhost:8082
NAGIOS_DASHBOARD_URL=http://localhost:8082
NAGIOS_HOST_NAME=netscope-webserver
NAGIOS_USERNAME=nagiosadmin
NAGIOS_PASSWORD=<your-nagiosadmin-password>
```

### 3. Start the React Frontend (`port 5173`)

In a second terminal from the project root:

```cmd
npm install
npm run dev
```

Open `http://localhost:5173` and click **Open Dashboard** (`/dashboard`).

### 4. Provision Infrastructure with Terraform (`port 8081`)

Build the production bundle first so `dist/` exists before mounting into Apache:

```cmd
npm run build
```

Then run Terraform (either in Windows or WSL2):

```bash
cd infrastructure/terraform
terraform init
terraform fmt
terraform validate
terraform plan
terraform apply
```

### 5. Deploy Website with Ansible (WSL2 Ubuntu)

```bash
cd "/mnt/c/Users/navne/OneDrive/Desktop/DevOps Infrastructure Monitor/infrastructure/ansible"
ANSIBLE_CONFIG=./ansible.cfg ansible-playbook -i inventory.ini deploy.yml
```

### 6. Install & Start Nagios Core Monitoring (WSL2 Ubuntu, `port 8082`)

```bash
cd "/mnt/c/Users/navne/OneDrive/Desktop/DevOps Infrastructure Monitor/infrastructure/nagios"
sed -i 's/\r$//' setup-nagios-wsl2.sh
chmod +x setup-nagios-wsl2.sh
./setup-nagios-wsl2.sh
```

---

## Testing & Verification Commands

### Windows PowerShell

```powershell
# 1. Confirm Jenkins remains untouched on 8080
curl.exe -I http://localhost:8080

# 2. Confirm Netscope Apache serves production build on 8081
curl.exe -I http://localhost:8081

# 3. Confirm Nagios UI responds on 8082 (302 -> /nagios/ or 401 Basic Auth)
curl.exe -i http://localhost:8082

# 4. Verify all backend API endpoints on 5000
curl.exe http://localhost:5000/api/health
curl.exe http://localhost:5000/api/infrastructure/status
curl.exe http://localhost:5000/api/deployment/status
curl.exe http://localhost:5000/api/nagios/status
curl.exe http://localhost:5000/api/monitoring/status
curl.exe http://localhost:5000/api/activity
```

### WSL2 Ubuntu

```bash
docker ps --filter "name=netscope-webserver"
docker network ls | grep netscope-network
sudo nagios4 -v /etc/nagios4/nagios.cfg
sudo service nagios4 status
sudo service apache2 status
/usr/lib/nagios/plugins/check_http -H 127.0.0.1 -p 8081 -w 1 -c 3
```

---

## Screenshots

Add screenshots captured from your running environment into a `docs/screenshots/` folder before academic submission:

1. **Landing Page (`http://localhost:5173`)** — Hero section, About Netscope, and Terraform/Ansible/Nagios cards (`docs/screenshots/01-landing-page.png`)
2. **Dashboard Overview (`http://localhost:5173/dashboard`)** — 4 summary status cards and live Recent Activity feed (`docs/screenshots/02-dashboard-overview.png`)
3. **Infrastructure Page (`http://localhost:5173/dashboard/infrastructure`)** — Verified Terraform `Provisioned` and Docker `netscope-webserver` `Running` status (`docs/screenshots/03-infrastructure.png`)
4. **Deployment Page (`http://localhost:5173/dashboard/deployment`)** — Ansible `deploy.yml` execution timestamp and `Success` status (`docs/screenshots/04-deployment.png`)
5. **Monitoring Page (`http://localhost:5173/dashboard/monitoring`)** — Nagios Core status, Apache Service status, Website HTTP status, Response Time, and Check Now (`docs/screenshots/05-monitoring.png`)
6. **Nagios Core Web UI (`http://localhost:8082`)** — Authenticated Nagios dashboard showing all 3 checks on `netscope-webserver` (`docs/screenshots/06-nagios-ui.png`)
