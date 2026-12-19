# Katabump Node.js runtime fix

The supplied console screenshot shows Node.js v26.12.1. The locked
`better-sqlite3@12.6.2` package declares support for Node 20, 22, 23, 24
and 25, but not Node 26. This can prevent native dependency installation
from completing reliably before `index.js` ever starts.

## Required panel change
1. Open the Katabump server settings / Startup or Runtime settings.
2. Select **Node.js 24.x** (22.x is also within the package's declared range).
3. Stop the server.
4. Remove the old `node_modules` directory (do not delete `session` or `data`).
5. Run `npm install` and then start the server.

This archive includes `.nvmrc`, `.node-version`, a Node engine declaration,
and a preinstall check so unsupported Node versions fail with a clear message.
These files cannot force Katabump to change its runtime; that must be selected
in the panel.

A successful npm install is not proof that WhatsApp pairing will succeed:
pairing still depends on WhatsApp's current service response, account limits,
network connectivity, and valid account ownership.
