export function getHealthStatus() {
  return {
    status: 'healthy',
    serverRunning: true,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}
