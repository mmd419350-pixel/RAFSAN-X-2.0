export default {
    command: 'bot',
    aliases: [],
    category: 'general',
    description: 'Show the bot activation and quick-start information',
    usage: '.bot',
    isPrefixless: true,
    cooldown: 1000,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        const config = context?.config || {};
        const botName = config.botName || 'RAFSAN-X-2.0';
        const ownerName = config.botOwner || 'Rafsan Talukder';
        const ownerNumber = String(config.ownerNumber || '').replace(/[^0-9]/g, '');
        const contact = ownerNumber ? '+' + ownerNumber : 'Not configured';
        const timeZone = config.timeZone || 'Asia/Dhaka';
        const now = new Date().toLocaleString('en-BD', {
            timeZone,
            year: 'numeric', month: '2-digit', day: '2-digit',
            hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        });
        const prefix = config.prefix || '.';
        const mode = String(config.commandMode || 'public').toUpperCase();
        const whatsappSupport = config.whatsappSupportLink || config.channelLink || '';
        const telegramSupport = config.telegramSupportLink || '';
        const telegramPair = config.telegramPairLink || '';
        const links = [
            whatsappSupport ? '💬 *WhatsApp Support:* ' + whatsappSupport : '',
            telegramSupport ? '✈️ *Telegram Support:* ' + telegramSupport : '',
            telegramPair ? '🔐 *Telegram Pair Group:* ' + telegramPair : ''
        ].filter(Boolean).join('\n');
        const text = `╭──❍「 *BOT ACTIVATED* 」❍
├• 📅 ${now}
├• 🌏 Timezone: Bangladesh (Asia/Dhaka)
├• ✅ Status: ONLINE & READY
├• 💻 Version: ${config.version || '7.1.0'}
├• 🤖 Bot: ${botName}
├• 👤 Owner: ${ownerName}
├• 📞 Contact: ${contact}
├• 🌐 Prefix: ${prefix}
├• 💻 Mode: ${mode}
╰─┬─★─☆─♪♪─❍
╭─┴❍「 *QUICK START* 」❍
◈ • ${prefix}menu - All commands
◈ • ${prefix}help - Bot guide
◈ • ${prefix}owner - Contact owner
◈ • ${prefix}settings - Settings
◈ • ${prefix}ping - Check speed
╰─┬─★─☆─♪♪─❍
${links}

🤖 ${botName} • Ready`;
        await sock.sendMessage(chatId, { text }, { quoted: message });
    }
};
