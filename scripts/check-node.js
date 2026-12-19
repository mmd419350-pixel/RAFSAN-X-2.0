// Katabump currently reports Node 26, but this project includes better-sqlite3
// whose published engine range in the lockfile is Node 20/22/23/24/25.
const major = Number(process.versions.node.split('.')[0]);
if (!Number.isFinite(major) || major < 22 || major >= 26) {
  console.error(`\\n❌ Unsupported Node.js ${process.versions.node}.`);
  console.error('Rafsan-XUltra supports Node.js 22 through 25 (recommended: 24).');
  console.error('In Katabump, change the server runtime / Node version to 24,');
  console.error('then remove node_modules and run npm install again.\\n');
  process.exit(1);
}
console.log(`✓ Node.js ${process.versions.node} is supported.`);
