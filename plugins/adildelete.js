import store from '../lib/lightweight_store.js';

async function readState() {
    return (await store.getSetting('global', 'antiGroupStatus')) || {};
}
async function writeState(state) {
    await store.saveSetting('global', 'antiGroupStatus', state);
}
export default {
    command: 'adildelete',
    aliases: ['adldlt'],
    category: 'admin',
    description: 'Delete WhatsApp group Status/Story mention cards',
    usage: '.adildelete on|off|status',
    groupOnly: true,
    adminOnly: true,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const quotedContext = message?.message?.extendedTextMessage?.contextInfo
            || message?.message?.imageMessage?.contextInfo
            || message?.message?.videoMessage?.contextInfo
            || message?.message?.documentMessage?.contextInfo
            || {};
        const action = String(args[0] || (quotedContext.stanzaId ? 'delete' : 'status')).toLowerCase();
        if (['delete', 'del', 'remove'].includes(action)) {
            if (!quotedContext.stanzaId || !quotedContext.quotedMessage) {
                return sock.sendMessage(chatId, {
                    text: '🧹 Reply directly to the Group Status/Story post, then use `.adildelete` or `.adldlt`.'
                }, { quoted: message });
            }
            const targetKey = {
                remoteJid: chatId,
                fromMe: false,
                id: quotedContext.stanzaId,
                participant: quotedContext.participant || undefined
            };
            try {
                await sock.sendMessage(chatId, { delete: targetKey });
                return sock.sendMessage(chatId, {
                    text: '⚠️ WhatsApp delete request was submitted, but this bot cannot confirm that the Status/Story item was actually removed. WhatsApp may reject deletion of Status items.'
                }, { quoted: message });
            } catch (error) {
                return sock.sendMessage(chatId, {
                    text: `❌ Could not delete the replied post. Make sure the bot is a group admin and the quoted post is still available.\\n\\n${error?.message || 'Delete failed.'}`
                }, { quoted: message });
            }
        }
        if (!['on', 'off', 'status'].includes(action)) {
            return sock.sendMessage(chatId, { text: '🧹 Use `.adildelete on`, `.adildelete off` or `.adildelete status`.' }, { quoted: message });
        }
        const state = await readState();
        if (action === 'status') {
            return sock.sendMessage(chatId, { text: `🧹 *ADILDELETE:* ${state[chatId] ? '🟢 ON' : '🔴 OFF'}` }, { quoted: message });
        }
        state[chatId] = action === 'on';
        await writeState(state);
        return sock.sendMessage(chatId, {
            text: `🧹 *ADILDELETE ${action === 'on' ? 'ON 🟢' : 'OFF 🔴'}*\n${action === 'on' ? 'WhatsApp Status/Story group-mention cards posted in this group will be deleted automatically.' : 'Status/Story mention deletion is disabled.'}`
        }, { quoted: message });
    }
};
