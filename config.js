import 'dotenv/config';
let _prefixes = process.env.PREFIXES ? process.env.PREFIXES.split(',') : ['.'];
try {
    const fs = await import('fs');
    const saved = JSON.parse(fs.readFileSync('./data/prefix.json', 'utf8'));
    if (Array.isArray(saved.prefixes) && saved.prefixes.length) _prefixes = saved.prefixes;
} catch {}
const ownerNumber = String(process.env.OWNER_NUMBER || '').replace(/[^0-9]/g, '');
const config = {
    // Bot Identity
    botName: process.env.BOT_NAME || 'RAFSAN-X-2.0',
    botOwner: process.env.BOT_OWNER || 'Rafsan Talukder',
    // Keep personal phone numbers in the hosting panel's private environment variables.
    ownerNumber,
    sudoNumbers: (process.env.SUDO_NUMBERS || ownerNumber).split(',').map(n => n.replace(/\D/g, '')).filter(Boolean),
    author: process.env.AUTHOR || 'Rafsan Talukder',
    packname: process.env.PACKNAME || 'RAFSAN-X-2.0',
    description: process.env.DESCRIPTION || 'RAFSAN-X-2.0 multi-device WhatsApp bot',
    version: '7.1.0',
    // Bot Config
    prefixes: _prefixes,
    prefix: _prefixes[0],
    commandMode: process.env.COMMAND_MODE || 'public',
    timeZone: process.env.TIMEZONE || 'Asia/Dhaka',
    // Support links
    channelLink: process.env.CHANNEL_LINK || 'https://whatsapp.com/channel/0029VbEAzeGBKfi1KRoYGM36',
    whatsappSupportLink: process.env.WHATSAPP_SUPPORT_LINK || 'https://whatsapp.com/channel/0029VbEAzeGBKfi1KRoYGM36',
    telegramSupportLink: process.env.TELEGRAM_SUPPORT_LINK || 'https://t.me/rafsanXath',
    // Keep the Telegram pairing group separate from the Telegram support channel.
    // Telegram pairing is intentionally disabled; WhatsApp direct pairing remains enabled.
    enableTelegramPairing: false,
    telegramPairLink: process.env.TELEGRAM_PAIR_LINK || '',
    telegramPairGroupId: process.env.TELEGRAM_PAIR_GROUP_ID || '',
    telegramOwnerId: process.env.TELEGRAM_OWNER_ID || '',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || 'PASTE_YOUR_BOTFATHER_TOKEN_HERE',
    qasimApiKey: process.env.QASIM_API_KEY || '',
    yoinkuApiKey: process.env.YOINKU_API_KEY || '',
    enableLocalPairing: String(process.env.ENABLE_LOCAL_PAIRING || 'true').toLowerCase() === 'true',
    updateZipUrl: process.env.UPDATE_URL || '',
    ytChannel: process.env.YT_CHANNEL || 'xafsan',
    sessionId: String(process.env.SESSION_ID || '').trim(),
    sessionUrl: String(process.env.SESSION_URL || '').trim(),
    // WhatsApp link-device number: prefer PAIRING_NUMBER, then OWNER_NUMBER.
    pairNumber: String(process.env.PAIRING_NUMBER || ownerNumber).replace(/[^0-9]/g, ''),
    pairingNumber: String(process.env.PAIRING_NUMBER || ownerNumber).replace(/[^0-9]/g, ''),
    // Performance
    port: Number(process.env.PORT) || 5000,
    maxStoreMessages: Number(process.env.MAX_STORE_MESSAGES) || 20,
    tempCleanupInterval: Number(process.env.CLEANUP_INTERVAL) || 1 * 60 * 60 * 1000,
    storeWriteInterval: Number(process.env.STORE_WRITE_INTERVAL) || 10000,
    // API Keys
    giphyApiKey: process.env.GIPHY_API_KEY || '',
    removeBgKey: process.env.REMOVEBG_KEY || '',
    warnCount: 3,
    APIs: {
        xteam: 'https://api.xteam.xyz',
        dzx: 'https://api.dhamzxploit.my.id',
        lol: 'https://api.lolhuman.xyz',
        violetics: 'https://violetics.pw',
        neoxr: 'https://api.neoxr.my.id',
        zenzapis: 'https://zenzapis.xyz',
        akuari: 'https://api.akuari.my.id',
        akuari2: 'https://apimu.my.id',
        nrtm: 'https://fg-nrtm.ddns.net',
        bg: 'http://bochil.ddns.net',
        fgmods: 'https://api-fgmods.ddns.net'
    },
    APIKeys: {
        'https://api.xteam.xyz': process.env.XTEAM_KEY || '',
        'https://api.lolhuman.xyz': process.env.LOLHUMAN_KEY || '',
        'https://api.neoxr.my.id': process.env.NEOXR_KEY || 'yourkey',
        'https://violetics.pw': process.env.VIOLETICS_KEY || '',
        'https://zenzapis.xyz': process.env.ZENZAPIS_KEY || 'yourkey',
        'https://api-fgmods.ddns.net': process.env.FGMODS_KEY || ''
    },
    mediaApis: {
        youtubeAudio: process.env.YOUTUBE_AUDIO_API || 'https://api.neosoft.best/api/downloader/youtube',
        tiktok: process.env.TIKTOK_API || 'https://api.siputzx.my.id/api/d/tiktok',
        facebook: process.env.FACEBOOK_API || 'https://api.hanggts.xyz/download/facebook',
        facebookFallback: process.env.FACEBOOK_FALLBACK_API || 'https://gtech-api-xtp1.onrender.com/api/download/fb',
        snapchat: process.env.SNAPCHAT_API || 'https://discardapi.dpdns.org/api/dl/snapchat'
    },
    mediaApiKeys: {
        facebook: process.env.FACEBOOK_API_KEY || 'APIKEY',
        snapchat: process.env.SNAPCHAT_API_KEY || 'guru'
    }
};
export default config;
