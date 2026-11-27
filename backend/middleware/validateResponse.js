/**
 * Validates outgoing API payloads against expected required keys
 * before returning JSON responses to clients.
 */
export function sendValidatedResponse(res, payload, requiredFields = [], statusCode = 200) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    const error = new Error('Invalid API response payload: expected an object.');
    error.statusCode = 500;
    throw error;
  }

  for (const field of requiredFields) {
    if (!(field in payload) || payload[field] === undefined) {
      const error = new Error(`API response validation failed: missing field "${field}".`);
      error.statusCode = 500;
      throw error;
    }
  }

  return res.status(statusCode).json({
    success: true,
    ...payload,
  });
}

export default sendValidatedResponse;
