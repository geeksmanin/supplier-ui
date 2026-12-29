package com.geeksman.coreui.push;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import java.util.HashMap;
import java.util.Map;
import org.junit.Test;

public class SamwadBackgroundSyncHandlerTest {

    @Test
    public void testIsSamwadPush() {
        Map<String, String> byType = new HashMap<>();
        byType.put("type", "samwad_message");
        assertTrue(SamwadBackgroundSyncHandler.isSamwadPush(byType));

        Map<String, String> byRoute = new HashMap<>();
        byRoute.put("link", "/samwad/threads/thr-abc");
        assertTrue(SamwadBackgroundSyncHandler.isSamwadPush(byRoute));

        Map<String, String> nonSamwad = new HashMap<>();
        nonSamwad.put("type", "stock_voucher");
        nonSamwad.put("link", "/inventory/vouchers/123");
        assertFalse(SamwadBackgroundSyncHandler.isSamwadPush(nonSamwad));
    }

    @Test
    public void testIsSilentEvent() {
        Map<String, String> silent = new HashMap<>();
        silent.put("type", "samwad_message_updated");
        silent.put("title", "Updated");
        assertTrue(SamwadBackgroundSyncHandler.isSilentEvent(silent));

        Map<String, String> silentFlag = new HashMap<>();
        silentFlag.put("type", "samwad_message");
        silentFlag.put("is_silent_sync", "true");
        silentFlag.put("title", "Hello");
        assertTrue(SamwadBackgroundSyncHandler.isSilentEvent(silentFlag));

        Map<String, String> emptyContent = new HashMap<>();
        emptyContent.put("type", "samwad_message");
        assertTrue(SamwadBackgroundSyncHandler.isSilentEvent(emptyContent));

        Map<String, String> visible = new HashMap<>();
        visible.put("type", "samwad_message");
        visible.put("title", "Alice");
        visible.put("body", "Hello there");
        assertFalse(SamwadBackgroundSyncHandler.isSilentEvent(visible));
    }

    @Test
    public void testExtractThreadId() {
        Map<String, String> direct = new HashMap<>();
        direct.put("thread_id", "thr-12345");
        assertEquals("12345", SamwadBackgroundSyncHandler.extractThreadId(direct));

        Map<String, String> fromLink = new HashMap<>();
        fromLink.put("link", "/samwad/threads/room-98765?tab=chat");
        assertEquals("98765", SamwadBackgroundSyncHandler.extractThreadId(fromLink));

        Map<String, String> fromQuery = new HashMap<>();
        fromQuery.put("route", "/samwad?conversation_id=tkt-555");
        assertEquals("555", SamwadBackgroundSyncHandler.extractThreadId(fromQuery));
    }
}
