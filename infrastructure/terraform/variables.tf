variable "docker_image" {
  description = "Official Apache HTTP Server Docker image"
  type        = string
  default     = "httpd:2.4"
}

variable "container_name" {
  description = "Name of the Netscope Apache Docker container"
  type        = string
  default     = "netscope-webserver"
}

variable "network_name" {
  description = "Name of the isolated Docker bridge network for Netscope"
  type        = string
  default     = "netscope-network"
}

variable "host_port" {
  description = "Host port mapped to Apache (port 8080 is reserved for Jenkins)"
  type        = number
  default     = 8081

  validation {
    condition     = var.host_port != 8080
    error_message = "Port 8080 is reserved for Jenkins. Use 8081 or another free port."
  }
}

variable "container_port" {
  description = "Internal container port exposed by Apache httpd"
  type        = number
  default     = 80
}

variable "website_dir" {
  description = "Path to the production frontend build directory (e.g. ../../dist from Vite build)"
  type        = string
  default     = "../../dist"
}
