/**
 * Normalize a Jitsi domain string (strips protocol & trailing slashes).
 */
export function normalizeJitsiDomain(rawDomain) {
  const cleaned = String(rawDomain || 'meet.jit.si')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/+$/, '');

  return cleaned || 'meet.jit.si';
}

/**
 * Generate a unique, URL-safe Jitsi room URL using the configured domain & prefix.
 */
export function generateJitsiRoomUrl({ domain = 'meet.jit.si', prefix = 'saad-school', type = 'meeting' } = {}) {
  const host = normalizeJitsiDomain(domain);
  const safePrefix = String(prefix || 'saad-school')
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'school';

  const safeType = type === 'training' ? 'training' : 'meeting';
  const randomPart =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 10)
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

  return `https://${host}/${safePrefix}-${safeType}-${randomPart}`;
}

/**
 * Inspect any meeting URL and classify how it should be opened.
 */
export function parseMeetingUrl(rawUrl, configuredJitsiDomain = 'meet.jit.si') {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return {
      originalUrl: '',
      embedUrl: '',
      provider: 'other',
      isJitsi: false,
      jitsiDomain: '',
      jitsiRoomName: '',
      blocksIframe: false,
    };
  }

  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  const expectedJitsiHost = normalizeJitsiDomain(configuredJitsiDomain).toLowerCase();

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase();
    const hostWithPort = parsed.port ? `${host}:${parsed.port}` : host;

    if (host.includes('meet.google.com')) {
      return {
        originalUrl: normalized,
        embedUrl: normalized,
        provider: 'Google Meet',
        isJitsi: false,
        jitsiDomain: '',
        jitsiRoomName: '',
        blocksIframe: true,
      };
    }

    if (host.includes('teams.microsoft.com') || host.includes('teams.live.com')) {
      return {
        originalUrl: normalized,
        embedUrl: normalized,
        provider: 'Microsoft Teams',
        isJitsi: false,
        jitsiDomain: '',
        jitsiRoomName: '',
        blocksIframe: true,
      };
    }

    if (host.includes('zoom.us')) {
      return {
        originalUrl: normalized,
        embedUrl: normalized,
        provider: 'Zoom',
        isJitsi: false,
        jitsiDomain: '',
        jitsiRoomName: '',
        blocksIframe: true,
      };
    }

    const isConfiguredJitsi =
      host === expectedJitsiHost || hostWithPort === expectedJitsiHost;
    const isKnownJitsi =
      isConfiguredJitsi ||
      host === 'meet.jit.si' ||
      host.includes('jitsi') ||
      host === '8x8.vc';

    if (isKnownJitsi) {
      const roomName = decodeURIComponent(parsed.pathname.replace(/^\/+|\/+$/g, ''));
      return {
        originalUrl: normalized,
        embedUrl: normalized,
        provider: isConfiguredJitsi && host !== 'meet.jit.si' ? 'قاعة المنصة (Jitsi)' : 'Jitsi Meet',
        isJitsi: Boolean(roomName),
        jitsiDomain: hostWithPort,
        jitsiRoomName: roomName,
        blocksIframe: false,
      };
    }

    return {
      originalUrl: normalized,
      embedUrl: normalized,
      provider: 'بث مباشر',
      isJitsi: false,
      jitsiDomain: '',
      jitsiRoomName: '',
      blocksIframe: false,
    };
  } catch {
    return {
      originalUrl: normalized,
      embedUrl: normalized,
      provider: 'بث مباشر',
      isJitsi: false,
      jitsiDomain: '',
      jitsiRoomName: '',
      blocksIframe: false,
    };
  }
}

const loadedJitsiScripts = new Map();

/**
 * Dynamically load Jitsi External API script from the target Jitsi server.
 */
export function loadJitsiExternalApi(domain) {
  const host = normalizeJitsiDomain(domain);
  const scriptSrc = `https://${host}/external_api.js`;

  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window is not available'));
  }

  if (window.JitsiMeetExternalAPI && loadedJitsiScripts.get(host) === 'loaded') {
    return Promise.resolve(window.JitsiMeetExternalAPI);
  }

  if (loadedJitsiScripts.has(host) && loadedJitsiScripts.get(host) instanceof Promise) {
    return loadedJitsiScripts.get(host);
  }

  const promise = new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-jitsi-domain="${host}"]`);
    if (existing) {
      existing.remove();
    }

    const script = document.createElement('script');
    script.src = scriptSrc;
    script.async = true;
    script.dataset.jitsiDomain = host;

    script.onload = () => {
      if (window.JitsiMeetExternalAPI) {
        loadedJitsiScripts.set(host, 'loaded');
        resolve(window.JitsiMeetExternalAPI);
      } else {
        loadedJitsiScripts.delete(host);
        reject(new Error('JitsiMeetExternalAPI not found after loading script'));
      }
    };

    script.onerror = () => {
      loadedJitsiScripts.delete(host);
      reject(new Error(`Failed to load ${scriptSrc}`));
    };

    document.head.appendChild(script);
  });

  loadedJitsiScripts.set(host, promise);
  return promise;
}
