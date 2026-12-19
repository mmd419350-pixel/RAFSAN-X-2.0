import fs from 'fs';
import path from 'path';
import axios from 'axios';

/**
 * Resolve a session source using the MEGA generator's documented Gist owner.
 *
 * Supported formats:
 * 1. SESSION_URL: direct HTTPS URL returning a raw creds.json object.
 * 2. SESSION_ID: MEGA-MD generator format
 *    GlobalTechInfo/MEGA-MD_<gist-id> (the generator stores the Gist under stormfiber)
 *
 * A provider-specific opaque token is not a URL and cannot safely be guessed.
 */
function resolveSessionSource(value, explicitUrl = '') {
    const directUrl = String(explicitUrl || '').trim();
    if (directUrl) {
        let parsed;
        try { parsed = new URL(directUrl); } catch {
            throw new Error('SESSION_URL is not a valid URL.');
        }
        if (parsed.protocol !== 'https:') {
            throw new Error('SESSION_URL must use HTTPS.');
        }
        return directUrl;
    }

    const input = String(value || '').trim();
    if (!input) throw new Error('SESSION_ID is empty.');

    if (/^https:\/\//i.test(input)) {
        return input;
    }

    const legacyMatch = input.match(/^GlobalTechInfo\/MEGA-MD_([a-f0-9]{20,})$/i);
    const gistId = legacyMatch?.[1] || (/^[a-f0-9]{20,}$/i.test(input) ? input : '');
    if (!gistId) {
        throw new Error(
            'Unsupported SESSION_ID format. Use the MEGA generator format GlobalTechInfo/MEGA-MD_gistid, a raw Gist ID, or set SESSION_URL to a direct HTTPS creds.json URL. If your generator only gives an opaque provider token, use PAIRING_NUMBER pairing instead.'
        );
    }

    // The MEGA-MD session generator publishes creds.json under this Gist owner.
    return `https://gist.githubusercontent.com/stormfiber/${gistId}/raw/creds.json`;
}

/**
 * Download and validate WhatsApp credentials before replacing session/creds.json.
 */
async function SaveCreds(sessionId, sessionUrl = '') {
    const sourceUrl = resolveSessionSource(sessionId, sessionUrl);
    let response;
    try {
        response = await axios.get(sourceUrl, {
            timeout: 20000,
            responseType: 'text',
            maxContentLength: 2 * 1024 * 1024,
            headers: { accept: 'application/json,text/plain;q=0.9,*/*;q=0.8' }
        });
    } catch (error) {
        if (error.response?.status === 404) {
            throw new Error('Session source returned HTTP 404. The session ID may be mistyped, expired, or its Gist file may have been deleted. Use a valid session ID or clear SESSION_ID and pair directly with PAIRING_NUMBER.');
        }
        throw new Error(`Session download failed${error.response?.status ? ` (HTTP ${error.response.status})` : ''}: ${error.message}`);
    }

    const raw = typeof response.data === 'string'
        ? response.data
        : JSON.stringify(response.data);

    let credentials;
    try {
        credentials = JSON.parse(raw);
    } catch {
        throw new Error('Session source did not return valid JSON credentials.');
    }

    if (!credentials || typeof credentials !== 'object' ||
        !credentials.noiseKey || !credentials.signedIdentityKey || !credentials.signedPreKey) {
        throw new Error('Downloaded session JSON is missing required WhatsApp credential fields.');
    }

    const sessionDir = path.join(process.cwd(), 'session');
    fs.mkdirSync(sessionDir, { recursive: true });
    const credsPath = path.join(sessionDir, 'creds.json');
    const tempPath = `${credsPath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(credentials));
    fs.renameSync(tempPath, credsPath);
    return true;
}

export default SaveCreds;
