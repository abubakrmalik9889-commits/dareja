const http = require('http');
const fs = require('fs');
const path = require('path');

function loadDotEnv() {
    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) return;

    const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq === -1) continue;
        const key = trimmed.slice(0, eq).trim();
        const value = trimmed.slice(eq + 1).trim();
        if (!process.env[key]) process.env[key] = value;
    }
}

loadDotEnv();

const PORT = Number(process.env.PORT || 3000);
const API_KEY = process.env.ANTHROPIC_API_KEY;
const HTML_PATH = path.join(__dirname, 'darija-ai-premium.html');

function sendJson(res, statusCode, body) {
    const payload = JSON.stringify(body);
    res.writeHead(statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Length': Buffer.byteLength(payload),
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end(payload);
}

function serveHtml(res) {
    fs.readFile(HTML_PATH, 'utf8', (err, data) => {
        if (err) {
            sendJson(res, 500, { error: 'Failed to load HTML file' });
            return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(data);
    });
}

async function handleClaude(req, res) {
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    if (req.method !== 'POST') {
        sendJson(res, 405, { error: 'Method not allowed' });
        return;
    }

    if (!API_KEY) {
        sendJson(res, 500, { error: 'Missing ANTHROPIC_API_KEY on server' });
        return;
    }

    let raw = '';
    req.on('data', chunk => {
        raw += chunk;
        if (raw.length > 1_000_000) {
            req.destroy();
        }
    });

    req.on('end', async () => {
        try {
            const parsed = JSON.parse(raw || '{}');
            const systemPrompt = String(parsed.systemPrompt || '').trim();
            const userContent = String(parsed.userContent || '').trim();

            if (!systemPrompt || !userContent) {
                sendJson(res, 400, { error: 'systemPrompt and userContent are required' });
                return;
            }

            const upstream = await fetch('https://api.anthropic.com/v1/messages', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-api-key': API_KEY,
                    'anthropic-version': '2023-06-01'
                },
                body: JSON.stringify({
                    model: 'claude-sonnet-4-20250514',
                    max_tokens: 1000,
                    system: systemPrompt,
                    messages: [{ role: 'user', content: userContent }]
                })
            });

            const upstreamData = await upstream.json().catch(() => ({}));
            if (!upstream.ok) {
                sendJson(res, upstream.status, {
                    error: upstreamData.error && upstreamData.error.message
                        ? upstreamData.error.message
                        : 'Upstream API error'
                });
                return;
            }

            const text =
                upstreamData && upstreamData.content && upstreamData.content[0] && upstreamData.content[0].text
                    ? upstreamData.content[0].text
                    : '';

            if (!text) {
                sendJson(res, 502, { error: 'No text returned from Anthropic' });
                return;
            }

            sendJson(res, 200, { text });
        } catch (err) {
            sendJson(res, 500, { error: 'Invalid request or server failure' });
        }
    });
}

const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === '/') {
        serveHtml(res);
        return;
    }

    if (url.pathname === '/api/claude') {
        handleClaude(req, res);
        return;
    }

    sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
    console.log(`Darija AI server running on http://localhost:${PORT}`);
});
