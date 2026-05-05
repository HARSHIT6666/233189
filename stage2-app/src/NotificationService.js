import sampleNotifications from './notificationsMock';

const API_BASE = 'http://20.207.122.201/evaluation-service/notifications';
const STORAGE_KEY = 'stage2_viewed_notifications';

function getAuthHeaders() {
  const token = process.env.REACT_APP_NOTIFICATION_API_KEY || '';
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function normalizeNotification(notification) {
  const notificationType =
    notification.notification_type || notification.type || notification.category || 'event';

  const createdAt = notification.created_at
    ? new Date(notification.created_at).getTime()
    : notification.createdAt || Date.now();

  return {
    id: notification.id || notification.notification_id || `${notificationType}-${createdAt}`,
    title: notification.title || notification.subject || 'Notification',
    body: notification.body || notification.message || '',
    notificationType: notificationType.toLowerCase(),
    createdAt,
    original: notification,
  };
}

function parseApiResponse(raw) {
  if (!raw) {
    return { items: [] };
  }

  if (Array.isArray(raw)) {
    return { items: raw.map(normalizeNotification), total: raw.length };
  }

  if (Array.isArray(raw.data)) {
    return {
      items: raw.data.map(normalizeNotification),
      total: typeof raw.total === 'number' ? raw.total : raw.data.length,
    };
  }

  return { items: [normalizeNotification(raw)], total: 1 };
}

function getNotificationWeight(type) {
  const weights = {
    placement: 5,
    result: 3,
    event: 1,
  };
  return weights[type] || 1;
}

export function calculatePriority(notification) {
  const weight = getNotificationWeight(notification.notificationType);
  const ageHours = Math.max(0, (Date.now() - notification.createdAt) / 3_600_000);
  const recency = 1 / (1 + ageHours / 12);
  return weight * 10 + recency * 4;
}

export function getViewedNotificationIds() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || '[]';
    return new Set(JSON.parse(raw));
  } catch {
    return new Set();
  }
}

export function saveViewedNotificationIds(ids) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(ids)));
  } catch {
    // ignore storage failure
  }
}

function buildQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      query.append(key, String(value));
    }
  });
  return query.toString();
}

export async function fetchNotifications({ limit = 20, page = 1, notification_type } = {}) {
  const query = buildQuery({ limit, page, notification_type });
  const url = `${API_BASE}?${query}`;
  const response = await fetch(url, { headers: getAuthHeaders() });

  if (!response.ok) {
    const error = new Error(`Server returned ${response.status}`);
    error.status = response.status;
    throw error;
  }

  const raw = await response.json();
  return parseApiResponse(raw);
}

export async function fetchPriorityNotifications({ topN = 10, notification_type } = {}) {
  const { items } = await fetchNotifications({ limit: 50, page: 1, notification_type });
  const sorted = items
    .sort((a, b) => calculatePriority(b) - calculatePriority(a))
    .slice(0, topN);
  return { items: sorted, total: sorted.length };
}

export function fetchNotificationsWithFallback(params) {
  return fetchNotifications(params).catch((error) => {
    if (error.status === 401 || error.status === 403 || error instanceof TypeError) {
      const filtered = sampleNotifications
        .map(normalizeNotification)
        .filter((item) =>
          params.notification_type && params.notification_type !== 'all'
            ? item.notificationType === params.notification_type
            : true,
        );
      const total = filtered.length;
      const offset = (params.page - 1) * params.limit;
      return {
        items: filtered.slice(offset, offset + params.limit),
        total,
        fallback: true,
      };
    }
    throw error;
  });
}

export async function fetchPriorityNotificationsWithFallback(params) {
  return fetchPriorityNotifications(params).catch((error) => {
    if (error.status === 401 || error.status === 403 || error instanceof TypeError) {
      const normalized = sampleNotifications.map(normalizeNotification);
      const filtered = normalized.filter((item) =>
        params.notification_type && params.notification_type !== 'all'
          ? item.notificationType === params.notification_type
          : true,
      );
      const sorted = filtered
        .sort((a, b) => calculatePriority(b) - calculatePriority(a))
        .slice(0, params.topN || 10);
      return { items: sorted, total: sorted.length, fallback: true };
    }
    throw error;
  });
}
