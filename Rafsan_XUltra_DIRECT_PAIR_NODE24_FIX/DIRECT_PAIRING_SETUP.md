# Direct pairing configuration

- Telegram pairing is OFF by default. The Telegram pairing module is retained for later re-enabling.
- Direct WhatsApp number pairing is ON by default.
- Set `pairingNumber` in `config.js` to the WhatsApp number with country code, digits only (example: `8801XXXXXXXXX`).
- The main account's pairing code is printed in the Katabump console; terminal QR output is disabled.
- To disable direct pairing, set `ENABLE_LOCAL_PAIRING=false` in the environment.
- To re-enable Telegram pairing later, set `ENABLE_TELEGRAM_PAIRING=true` and configure the Telegram token/group/owner settings.
- Pair only a WhatsApp account you own or are authorized to link. WhatsApp may reject pairing due to account, network, or service-side limits.
