import config from '../config.js';

function normalizeJid(value = '') {
    if (!value) return '';
    if (value.includes('@')) return value;
    const digits = value.replace(/\D/g, '');
    return digits ? digits + '@s.whatsapp.net' : '';
}

function getTarget(message, args) {
    const context = message?.message?.extendedTextMessage?.contextInfo
        || message?.message?.imageMessage?.contextInfo
        || message?.message?.videoMessage?.contextInfo
        || message?.message?.documentMessage?.contextInfo
        || {};
    if (context.mentionedJid?.[0]) return context.mentionedJid[0];
    if (context.participant) return context.participant;
    return normalizeJid(args[0] || '');
}

export default {
    command: 'x',
    aliases: ['bugreport', 'report', 'reportuser', 'complain'],
    category: 'group',
    description: 'Report inappropriate group content to admins and the bot owner',
    usage: '.x (reply to a message) | .bugreport (reply to a message)',
    groupOnly: true,
    cooldown: 5000,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const quotedContext = message?.message?.extendedTextMessage?.contextInfo
            || message?.message?.imageMessage?.contextInfo
            || message?.message?.videoMessage?.contextInfo
            || message?.message?.documentMessage?.contextInfo
            || {};
        const target = getTarget(message, args);
        const sender = message.key.participant || message.key.remoteJid;
        const reason = args.join(' ').trim()
            || 'Potentially inappropriate, adult, abusive, or otherwise harmful group content.';
        if (!target) {
            return sock.sendMessage(chatId, {
                text: 'X / BUG REPORT\n\nReply directly to the concerning group message and use .x or .bugreport. Group admins and the bot owner will receive the report.'
            }, { quoted: message });
        }

        let groupName = chatId;
        let adminJids = [];
        try {
            const metadata = await sock.groupMetadata(chatId);
            groupName = metadata.subject || chatId;
            adminJids = (metadata.participants || [])
                .filter(participant => participant.admin === 'admin' || participant.admin === 'superadmin')
                .map(participant => participant.id)
                .filter(Boolean);
        } catch (error) {
            console.warn('[X-REPORT] Could not load group admins:', error?.message || error);
        }

        const ownerNumber = String(config.ownerNumber || '').replace(/\D/g, '');
        const recipients = [...new Set([
            ...adminJids,
            ...(ownerNumber ? [ownerNumber + '@s.whatsapp.net'] : [])
        ])].filter(jid => jid && jid !== sender);

        if (!recipients.length) {
            return sock.sendMessage(chatId, {
                text: 'No report recipients are available. Check the group admin list and bot owner configuration.'
            }, { quoted: message });
        }

        const reportText =
            'X — GROUP CONTENT REPORT\n\n' +
            'Reported account: @' + target.split('@')[0] + '\n' +
            'Reason: ' + reason + '\n' +
            'Reported by: @' + String(sender).split('@')[0] + '\n' +
            'Group: ' + groupName + '\n' +
            'Group ID: ' + chatId + '\n' +
            'Message ID: ' + (quotedContext.stanzaId || 'Not available') + '\n\n' +
            'Review the original group message and take appropriate action under the group rules.';

        const mentions = [...new Set([target, sender])];
        const results = await Promise.allSettled(recipients.map(jid =>
            sock.sendMessage(jid, { text: reportText, mentions })
        ));
        const sent = results.filter(result => result.status === 'fulfilled').length;
        if (!sent) {
            return sock.sendMessage(chatId, {
                text: 'The report could not be delivered to the group admins or bot owner.'
            }, { quoted: message });
        }
        return sock.sendMessage(chatId, {
            text: 'Report sent.\n\nReported account: @' + target.split('@')[0] + '\nDelivered to ' + sent + ' admin/owner recipient(s).',
            mentions: [target]
        }, { quoted: message });
    }
};
