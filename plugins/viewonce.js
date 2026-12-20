export default {
    command: 'viewonce',
    aliases: ['viewmedia', 'vv'],
    category: 'general',
    description: 'Explains WhatsApp View Once privacy behavior.',
    usage: '.vv',
    cooldown: 5000,
    async handler(sock, message, args, context) {
        const chatId = context.chatId || message.key.remoteJid;
        return sock.sendMessage(chatId, {
            text: '👁️ *WhatsApp View Once*\n\nView Once media is designed to be viewed privately and is not available for this bot to retrieve or repost. Please ask the sender to share it again as a normal photo or video if you need to keep a copy.'
        }, { quoted: message });
    }
};
