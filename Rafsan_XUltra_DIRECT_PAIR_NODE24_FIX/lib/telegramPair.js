import config from '../config.js';
import { requestPairing, unpairSession, getPairedSessions } from './cloneManager.js';

const TOKEN = (config.telegramBotToken || '').trim();
const TOKEN_PLACEHOLDER = 'PASTE_YOUR_BOTFATHER_TOKEN_HERE';
const GROUP_ID = String(config.telegramPairGroupId || '').trim();
const OWNER_ID = String(config.telegramOwnerId || '').trim();
const API = TOKEN ? `https://api.telegram.org/bot${TOKEN}` : '';
let running = false;
let offset = 0;
const inFlight = new Set();

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const esc = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const normalizeNumber = (value) => String(value || '').replace(/\D/g, '');
const validNumber = (n) => /^\d{8,15}$/.test(n);

async function telegram(method, body = {}) {
    if (!API || TOKEN === TOKEN_PLACEHOLDER) throw new Error('Telegram bot token is not configured.');
    const response = await fetch(`${API}/${method}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.description || `Telegram API ${response.status}`);
    return data.result;
}

async function send(chatId, text, extra = {}) {
    return telegram('sendMessage', { chat_id: chatId, text, parse_mode: 'HTML', disable_web_page_preview: true, ...extra });
}

async function setCommands() {
    await telegram('setMyCommands', {
        commands: [
            { command: 'start', description: 'Start the pairing bot' },
            { command: 'help', description: 'Show pairing instructions' },
            { command: 'pair', description: 'Generate a WhatsApp pairing code' },
            { command: 'status', description: 'Show pairing status' },
            { command: 'unpair', description: 'Unpair a WhatsApp session (owner)' }
        ]
    });
}

function allowedGroup(chat) {
    return String(chat?.id) === GROUP_ID;
}
function owner(user) {
    return String(user?.id) === OWNER_ID;
}
function usage() {
    return `╭━━〔 ⚡ RAFSAN-X TELEGRAM PAIR 〕━━╮\n│\n│ <b>/pair 8801XXXXXXXXX</b>\n│\n│ 1️⃣ Use your own WhatsApp number.\n│ 2️⃣ Receive the pairing code here.\n│ 3️⃣ WhatsApp → Linked Devices\n│ 4️⃣ Link with phone number instead\n│ 5️⃣ Enter the code.\n│\n│ 🔐 Each number gets an independent session.\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━━━╯`;
}

async function handleMessage(message) {
    const chat = message.chat;
    const text = String(message.text || '').trim();
    if (!text || !allowedGroup(chat)) return;

    const pairMatch = text.match(/^\/pair(?:@\w+)?(?:\s+([+\d][\d\s-]{7,20}))?$/i);
    if (pairMatch) {
        const number = normalizeNumber(pairMatch[1]);
        if (!number) return send(chat.id, usage());
        if (!validNumber(number)) return send(chat.id, '❌ <b>Invalid number.</b>\nUse country code without <code>+</code>, spaces or dashes.');
        if (inFlight.has(number)) return send(chat.id, '⏳ This number is already being paired. Please wait for the current request.');

        inFlight.add(number);
        try {
            const startedMessage = await send(chat.id, `╭━━〔 🔐 PAIRING STARTED 〕━━╮\n│ 📱 Number: <code>${esc(number)}</code>\n│ ⚡ Preparing a private session...\n╰━━━━━━━━━━━━━━━━━━━━╯`);
            const result = await requestPairing(number, {
                kind: 'telegram',
                chatId: String(chat.id),
                telegramUserId: String(message.from?.id || ''),
                onLinked: async ({ number: linkedNumber, botName }) => {
                    await send(chat.id, `╭━━〔 🟢 LINKED SUCCESSFULLY 〕━━╮\n│ 📱 Number: <code>${esc(linkedNumber)}</code>\n│ 🤖 Bot: <b>${esc(botName)}</b>\n│ 💾 Session: <b>INDEPENDENT</b>\n│ ⚡ Status: <b>ONLINE</b>\n╰━━━━━━━━━━━━━━━━━━━━━━━━━━╯`);
                }
            });
            if (result.alreadyLinked) {
                await send(chat.id, `⚠️ <b>This number is already linked.</b>\n📱 <code>${esc(number)}</code>`);
            } else if (result.code) {
                // Remove the temporary 'PAIRING STARTED' notice once the actual code is ready.
                try {
                    if (startedMessage?.message_id) {
                        await telegram('deleteMessage', { chat_id: chat.id, message_id: startedMessage.message_id });
                    }
                } catch {}
                const code = String(result.code);
                const keyboard = { inline_keyboard: [[{ text: '📋 Copy Pairing Code', copy_text: { text: code } }]] };
                try {
                    await send(chat.id, `╭━━〔 🔑 PAIRING CODE 〕━━╮\n│ 📱 <code>${esc(number)}</code>\n│\n│ <code>${esc(code)}</code>\n│\n│ 🟢 Session: <b>INDEPENDENT</b>\n╰━━━━━━━━━━━━━━━━━━━━╯\n\n<i>Long-press the code to copy it, or use the Copy button.</i>`, { reply_markup: keyboard });
                } catch {
                    await send(chat.id, `╭━━〔 🔑 PAIRING CODE 〕━━╮\n│ 📱 <code>${esc(number)}</code>\n│\n│ <code>${esc(code)}</code>\n╰━━━━━━━━━━━━━━━━━━━━╯`);
                }
            }
        } catch (error) {
            try {
                if (startedMessage?.message_id) await telegram('deleteMessage', { chat_id: chat.id, message_id: startedMessage.message_id });
            } catch {}
            await send(chat.id, `❌ <b>Pairing failed.</b>\n\n<code>${esc(error.message || 'Unknown error')}</code>`).catch(() => {});
        } finally {
            inFlight.delete(number);
        }
        return;
    }

    if (/^\/start(?:@\w+)?$/i.test(text)) return send(chat.id, usage());
    if (/^\/help(?:@\w+)?$/i.test(text)) return send(chat.id, usage());

    if (/^\/status(?:@\w+)?$/i.test(text)) {
        if (!owner(message.from)) return send(chat.id, '⛔ <b>Owner only.</b>');
        const sessions = getPairedSessions();
        return send(chat.id, `📊 <b>Pairing Status</b>\n\n🟢 Active sessions: <b>${sessions.length}</b>\n🔐 Session isolation: <b>ON</b>`);
    }

    const unpairMatch = text.match(/^\/unpair(?:@\w+)?(?:\s+([+\d][\d\s-]{7,20}))?$/i);
    if (unpairMatch) {
        if (!owner(message.from)) return send(chat.id, '⛔ <b>Owner only.</b>');
        const number = normalizeNumber(unpairMatch[1]);
        if (!validNumber(number)) return send(chat.id, 'Usage: <code>/unpair 8801XXXXXXXXX</code>');
        try {
            await unpairSession(number);
            return send(chat.id, `✅ <b>Session unpaired.</b>\n📱 <code>${esc(number)}</code>\n\nOnly this session was removed.`);
        } catch (error) {
            return send(chat.id, `❌ <b>Unpair failed.</b>\n<code>${esc(error.message)}</code>`);
        }
    }
}

async function poll() {
    while (running) {
        try {
            const updates = await telegram('getUpdates', { offset, timeout: 25, allowed_updates: ['message'] });
            for (const update of updates || []) {
                offset = Math.max(offset, Number(update.update_id) + 1);
                if (update.message) await handleMessage(update.message).catch(() => {});
            }
        } catch (error) {
            console.error('[TELEGRAM PAIR]', error.message);
            await sleep(2500);
        }
    }
}

export async function startTelegramPairBot() {
    if (running) return true;
    if (!TOKEN || TOKEN === TOKEN_PLACEHOLDER) {
        console.log('[TELEGRAM PAIR] Disabled: add your BotFather token in config.js (telegramBotToken) or TELEGRAM_BOT_TOKEN in .env');
        return false;
    }
    try {
        const me = await telegram('getMe');
        await telegram('deleteWebhook', { drop_pending_updates: false });
        await setCommands();
        running = true;
        console.log(`[TELEGRAM PAIR] @${me.username || me.first_name} started for group ${GROUP_ID}`);
        poll();
        return true;
    } catch (error) {
        console.error('[TELEGRAM PAIR] Startup failed:', error.message);
        return false;
    }
}

export function stopTelegramPairBot() {
    running = false;
}
