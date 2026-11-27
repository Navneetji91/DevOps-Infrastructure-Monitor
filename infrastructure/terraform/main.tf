locals {
  resolved_website_dir = (
    can(regex("^([A-Za-z]:[/\\\\]|/)", var.website_dir))
    ? abspath(var.website_dir)
    : abspath("${path.module}/${var.website_dir}")
  )
}

resource "docker_network" "netscope_network" {
  name   = var.network_name
  driver = "bridge"
}

resource "docker_image" "apache" {
  name         = var.docker_image
  keep_locally = true
}

resource "docker_container" "apache_webserver" {
  name     = var.container_name
  image    = docker_image.apache.image_id
  restart  = "unless-stopped"
  must_run = true

  ports {
    internal = var.container_port
    external = var.host_port
  }

  networks_advanced {
    name = docker_network.netscope_network.name
  }

  volumes {
    host_path      = local.resolved_website_dir
    container_path = "/usr/local/apache2/htdocs/"
    read_only      = true
  }
}
