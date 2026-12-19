import yts from 'yt-search';

export default {
  command: 'play',
  aliases: ['plays', 'music'],
  category: 'music',
  description: 'Search for a song and share its official source link',
  usage: '.play <song name>',
  cooldown: 3000,
  async handler(sock, message, args, context) {
    const chatId = context.chatId || message.key.remoteJid;
    const query = args.join(' ').trim();
    if (!query) {
      return sock.sendMessage(chatId, {
        text: '🎵 *PLAY SEARCH*\n\nUsage: `.play <song name>`\nI will find the song and share its source link.'
      }, { quoted: message });
    }

    try {
      await sock.sendMessage(chatId, { react: { text: '🔎', key: message.key } });
      const result = await yts(query);
      const videos = (result?.videos || []).slice(0, 5);
      if (!videos.length) {
        return sock.sendMessage(chatId, { text: '❌ No matching songs found.' }, { quoted: message });
      }

      const lines = videos.map((video, index) => [
        `*${index + 1}. ${video.title}*`,
        video.timestamp ? `⏱️ ${video.timestamp}` : '',
        video.author?.name ? `🎤 ${video.author.name}` : '',
        video.url
      ].filter(Boolean).join('\n'));

      const text = '🎶 *PLAY SEARCH RESULTS*\n\n' +
        lines.join('\n\n──────────────────\n\n') +
        '\n\nℹ️ Open the official source to listen. Only share or download audio you own or have permission to use.';
      await sock.sendMessage(chatId, { text }, { quoted: message });
    } catch (error) {
      console.error('[PLAY SEARCH]', error);
      await sock.sendMessage(chatId, {
        text: '❌ Song search failed. Please try again later.'
      }, { quoted: message });
    }
  }
};
