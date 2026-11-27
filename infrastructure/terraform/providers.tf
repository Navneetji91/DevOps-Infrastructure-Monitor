terraform {
  required_version = ">= 1.5.0"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

# Connects to the local Docker daemon (Docker Desktop on Windows or /var/run/docker.sock on Linux)
provider "docker" {}
