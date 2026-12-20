import { proto, generateWAMessageFromContent } from '@whiskeysockets/baileys';

const MODE_BUTTON_GROUPS = [
    [
        { label: '❤️ PUBLIC', id: 'rafsan_mode_public' },
        { label: '🔒 PRIVATE', id: 'rafsan_mode_private' }
    ],
    [
        { label: '👥 GROUP', id: 'rafsan_mode_groups' },
        { label: '🛡️ ADMIN', id: 'rafsan_mode_admins' }
    ]
];

function createMixedNativeFlowBizNode() {
    const privacyModeTs = String(Math.floor(Date.now() / 1000) - 77980457);
    return {
        tag: 'biz',
        attrs: {
            actual_actors: '2',
            host_storage: '2',
            privacy_mode_ts: privacyModeTs
        },
        content: [
            {
                tag: 'interactive',
                attrs: { type: 'native_flow', v: '1' },
                content: [{ tag: 'native_flow', attrs: { v: '9', name: 'mixed' } }]
            },
            { tag: 'quality_control', attrs: { source_type: 'third_party' } }
        ]
    };
}

/**
 * Send the four owner mode controls as two supported two-button Native Flow
 * messages. The first card carries the supplied page/connection text.
 */
export async function sendModeControlPanel(sock, jid, bodyText) {
    if (!sock?.user?.id) throw new Error('WhatsApp socket is not connected.');
    // Baileys can expose direct chats as PN (@s.whatsapp.net) or LID
    // (@lid) JIDs depending on the account/session. Both are valid targets.
    const isDirectChat = typeof jid === 'string' &&
        (jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid'));
    const isGroup = typeof jid === 'string' && jid.endsWith('@g.us');
    if (!isDirectChat && !isGroup) {
        throw new Error(`Invalid WhatsApp destination for mode controls: ${String(jid)}`);
    }

    const userJid = sock.user.id;
    for (let index = 0; index < MODE_BUTTON_GROUPS.length; index++) {
        const bizNode = createMixedNativeFlowBizNode();
        const additionalNodes = isGroup
            ? [bizNode]
            : [{ tag: 'bot', attrs: { biz_bot: '1' } }, bizNode];
        const buttons = MODE_BUTTON_GROUPS[index];
        const cardText = index === 0
            ? String(bodyText || 'RAFSAN-X mode controls')
            : 'Choose the group access mode:';

        const interactiveMessage = proto.Message.InteractiveMessage.create({
            body: proto.Message.InteractiveMessage.Body.create({ text: cardText }),
            footer: proto.Message.InteractiveMessage.Footer.create({
                text: 'RAFSAN-X 2.0 • Tap a button to change mode'
            }),
            header: proto.Message.InteractiveMessage.Header.create({
                title: '⚙️ RAFSAN-X CONTROL PANEL',
                hasMediaAttachment: false
            }),
            nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
                buttons: buttons.map(({ label, id }) =>
                    proto.Message.InteractiveMessage.NativeFlowMessage.NativeFlowButton.create({
                        name: 'quick_reply',
                        buttonParamsJson: JSON.stringify({ display_text: label, id })
                    })
                ),
                messageParamsJson: '{}',
                messageVersion: 1
            })
        });

        // Native Flow must be the top-level message here; wrapping it in
        // viewOnceMessage can prevent clients from rendering the button UI.
        const generated = generateWAMessageFromContent(
            jid,
            { interactiveMessage },
            { userJid }
        );

        await sock.relayMessage(jid, generated.message, {
            messageId: generated.key.id,
            additionalNodes
        });
    }
}
