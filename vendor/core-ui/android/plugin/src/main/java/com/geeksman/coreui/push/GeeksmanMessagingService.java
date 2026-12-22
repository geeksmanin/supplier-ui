package com.geeksman.coreui.push;

import androidx.annotation.NonNull;
import com.capacitorjs.plugins.pushnotifications.PushNotificationsPlugin;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;

/**
 * Shared FirebaseMessagingService for all Geeksman Capacitor apps.
 * Preserves standard Capacitor PushNotificationsPlugin forwarding while enabling
 * background/killed data-only push handling to sync Samwad SQLite before notifying.
 */
public class GeeksmanMessagingService extends FirebaseMessagingService {

    @Override
    public void onMessageReceived(@NonNull RemoteMessage remoteMessage) {
        super.onMessageReceived(remoteMessage);

        // Forward to Capacitor PushNotificationsPlugin so foreground JS listeners continue to work
        PushNotificationsPlugin.sendRemoteMessage(remoteMessage);

        // When FCM payload is data-only (no notification block), Android always invokes
        // onMessageReceived even when backgrounded or killed. Sync SQLite then notify locally.
        if (remoteMessage.getNotification() == null && !remoteMessage.getData().isEmpty()) {
            SamwadBackgroundSyncHandler.handleDataMessage(getApplicationContext(), remoteMessage.getData());
        }
    }

    @Override
    public void onNewToken(@NonNull String token) {
        super.onNewToken(token);
        PushNotificationsPlugin.onNewToken(token);
    }
}
