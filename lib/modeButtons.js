import { proto, generateWAMessageFromContent, jidNormalizedUser } from '@whiskeysockets/baileys';

const MODE_BUTTONS = [
    { label: '❤️ PUBLIC', id: 'rafsan_mode_public' },
    { label: '🔒 PRIVATE', id: 'rafsan_mode_private' },
    { label: '👥 GROUP', id: 'rafsan_mode_groups' },
    { label: '🛡️ ADMIN', id: 'rafsan_mode_admins' }
];

function createMixedNativeFlowBizNode() {
    return {
        tag: 'biz',
        attrs: {
            actual_actors: '2',
            host_storage: '2',
            privacy_mode_ts: String(Math.floor(Date.now() / 1000) - 77980457)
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
 * Send one Native Flow card containing the connection notice and four
 * independent quick-reply mode buttons. If native-flow delivery fails,
 * callers can send the notice as plain text as a safe fallback.
 */
export async function sendModeControlPanel(sock, jid, bodyText = 'Choose the mode for this session:') {
    if (!sock?.user?.id) throw new Error('WhatsApp socket is not connected.');
    const isDirectChat = typeof jid === 'string' &&
        (jid.endsWith('@s.whatsapp.net') || jid.endsWith('@lid'));
    const isGroup = typeof jid === 'string' && jid.endsWith('@g.us');
    if (!isDirectChat && !isGroup) {
        throw new Error(`Invalid WhatsApp destination for mode controls: ${String(jid)}`);
    }

    const userJid = jidNormalizedUser(sock.user.id);
    const interactiveMessage = proto.Message.InteractiveMessage.create({
        body: proto.Message.InteractiveMessage.Body.create({
            text: String(bodyText)
        }),
        footer: proto.Message.InteractiveMessage.Footer.create({
            text: 'RAFSAN-X 2.0 • Mode Control'
        }),
        header: proto.Message.InteractiveMessage.Header.create({
            title: '⚙️ RAFSAN-X CONTROL PANEL',
            hasMediaAttachment: false
        }),
        nativeFlowMessage: proto.Message.InteractiveMessage.NativeFlowMessage.create({
            buttons: MODE_BUTTONS.map(({ label, id }) =>
                proto.Message.InteractiveMessage.NativeFlowMessage.NativeFlowButton.create({
                    name: 'quick_reply',
                    buttonParamsJson: JSON.stringify({ display_text: label, id })
                })
            ),
            messageParamsJson: '{}',
            messageVersion: 1
        })
    });

    const generated = generateWAMessageFromContent(
        jid,
        { interactiveMessage },
        { userJid }
    );
    const additionalNodes = isGroup
        ? [createMixedNativeFlowBizNode()]
        : [
            { tag: 'bot', attrs: { biz_bot: '1' } },
            createMixedNativeFlowBizNode()
        ];
    await sock.relayMessage(jid, generated.message, {
        messageId: generated.key.id,
        additionalNodes
    });
}
