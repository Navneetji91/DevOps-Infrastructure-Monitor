const MAX_EVENTS = 25;

const events = [
  {
    id: 'evt-startup',
    tool: 'Backend',
    category: 'system',
    event: 'Netscope Express API server initialized',
    status: 'healthy',
    timestamp: new Date().toISOString(),
  },
];

export function recordActivity({ tool, category, event, status, signature = null }) {
  const now = new Date().toISOString();
  const latest = events[0];

  // Update timestamp in place if the latest event has the same tool and signature
  if (latest && signature && latest.signature === signature) {
    latest.timestamp = now;
    latest.event = event;
    latest.status = status;
    return latest;
  }

  const entry = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tool,
    category,
    event,
    status,
    timestamp: now,
    signature,
  };

  events.unshift(entry);
  if (events.length > MAX_EVENTS) {
    events.length = MAX_EVENTS;
  }

  return entry;
}

export function getRecentActivity() {
  return {
    events: events.map(({ signature, ...publicEntry }) => publicEntry),
    count: events.length,
    timestamp: new Date().toISOString(),
  };
}
