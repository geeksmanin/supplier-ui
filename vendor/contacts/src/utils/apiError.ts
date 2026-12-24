/**
 * Extracts a human-readable error message from standard Geeksman API error envelopes
 * (`{ status, message: "Error", error: { code, message } }`), avoiding the generic "Error" wrapper.
 */
export function extractApiErrorMessage(err: any, fallback: string): string {
  const detailMsg = err?.response?.data?.error?.message;
  if (typeof detailMsg === 'string' && detailMsg.trim() !== '') {
    return detailMsg;
  }
  const topMsg = err?.response?.data?.message;
  if (typeof topMsg === 'string' && topMsg.trim() !== '' && topMsg.trim() !== 'Error') {
    return topMsg;
  }
  const errMsg = err?.message;
  if (typeof errMsg === 'string' && errMsg.trim() !== '') {
    return errMsg;
  }
  return fallback;
}

