const VAPID_PUBLIC_KEY =
  'BC4MgBodJ18udkvrc9VkP459PqoFn51JKpxwLjG5sYMa3nuaTDTc2BGpm7eKDy045etcIDKPd0aPs7Qmca1l5EI';

export const urlBase64ToUint8Array = (base64String: string): Uint8Array => {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
};

export const registerPushSubscriptionWithApi = async (api: any, userId?: string): Promise<void> => {
  if (!userId || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    return;
  }

  try {
    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
    });

    const subJson = subscription.toJSON();
    if (!subJson.keys || !subJson.keys.p256dh || !subJson.keys.auth) {
      return;
    }

    await api.post('/subscribe', {
      endpoint: subJson.endpoint,
      p256dh: subJson.keys.p256dh,
      auth: subJson.keys.auth,
    });
  } catch (err) {
    console.error('Failed to subscribe to Web Push:', err);
  }
};

export const unsubscribePushWithApi = async (api: any): Promise<void> => {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
    return;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    const subscription = await reg.pushManager.getSubscription();
    if (subscription) {
      try {
        await api.post('/unsubscribe', { endpoint: subscription.endpoint });
      } catch (apiErr) {
        console.warn('Failed to call /unsubscribe on server:', apiErr);
      }
      await subscription.unsubscribe().catch(() => {});
    }
  } catch (err) {
    console.error('Failed to unsubscribe from Web Push:', err);
  }
};

export const registerPushDeviceWithApi = async (
  api: any,
  payload: Record<string, any>,
  headers?: Record<string, string>,
): Promise<void> => {
  await api.post('/notification/devices/register', payload, headers ? { headers } : undefined);
};

export const unregisterPushDeviceWithApi = async (
  api: any,
  deviceToken: string,
  headers?: Record<string, string>,
): Promise<void> => {
  await api.post(
    '/notification/devices/unregister',
    { device_token: deviceToken },
    headers ? { headers } : undefined,
  );
};
