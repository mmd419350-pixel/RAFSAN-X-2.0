import fs from 'fs';
import path from 'path';
import axios from 'axios';

/**
 * Resolve a session source without relying on the unrelated stormfiber gist.
 *
 * Supported formats:
 * 1. SESSION_URL: direct HTTPS URL returning a raw creds.json object.
 * 2. SESSION_ID: documented GitHub format
 *    owner/repository_<gist-id>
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

    const match = input.match(/^([^/]+)\/([^/]+)_([a-f0-9]{20,})$/i);
    if (!match) {
        throw new Error(
            'Unsupported SESSION_ID format. This build accepts a raw HTTPS SESSION_URL or a GitHub Gist reference like owner/repository_gistid. For a provider-issued token, use direct PAIRING_NUMBER pairing instead.'
        );
    }

    const [, owner, , gistId] = match;
    return `https://gist.githubusercontent.com/${owner}/${gistId}/raw/creds.json`;
}

/**
 * Download and validate WhatsApp credentials before replacing session/creds.json.
 */
async function SaveCreds(sessionId, sessionUrl = '') {
    const sourceUrl = resolveSessionSource(sessionId, sessionUrl);
    const response = await axios.get(sourceUrl, {
        timeout: 20000,
        responseType: 'text',
        maxContentLength: 2 * 1024 * 1024,
        headers: { accept: 'application/json,text/plain;q=0.9,*/*;q=0.8' }
    });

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
