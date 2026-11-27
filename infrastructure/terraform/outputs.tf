output "container_id" {
  description = "ID of the provisioned Apache Docker container"
  value       = docker_container.apache_webserver.id
}

output "container_name" {
  description = "Name of the provisioned Apache Docker container"
  value       = docker_container.apache_webserver.name
}

output "network_name" {
  description = "Name of the provisioned Docker network"
  value       = docker_network.netscope_network.name
}

output "website_url" {
  description = "Local URL where the Netscope Apache website is served"
  value       = "http://localhost:${var.host_port}"
}
