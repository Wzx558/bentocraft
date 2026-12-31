export function sanitizeUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function sanitizeIconUrl(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
  } catch {
    // ignore invalid icon url
  }
  return '';
}

export function sanitizeAvatar(raw, maxDataBytes = 180000) {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) &&
    trimmed.length <= maxDataBytes
  ) {
    return trimmed;
  }
  if (trimmed.length <= 1000) {
    return sanitizeIconUrl(trimmed);
  }
  return '';
}
