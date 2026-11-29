// installer/build-ota-patch.mjs
// Builds a checksummed OTA patch .zip (gateway/src + gateway/public) and release manifest.json
// Supports --min-supported <semver> for Force Update Gate (no external deps).

import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const GATEWAY_DIR = path.join(ROOT_DIR, 'gateway');

const MAX_ENTRIES = 1000;
const MAX_TOTAL_BYTES = 25 * 1024 * 1024;
const SKIP_NAME_RE = /\.(?:bak|bak\.\d+|test\.mjs|test\.js)$/i;
const SKIP_EXACT = new Set(['.DS_Store', 'Thumbs.db']);
const SEMVER_RE = /^\d+(?:\.\d+){1,2}(?:[-+][A-Za-z0-9.-]+)?$/;

const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createZipBuffer(entries) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name.replace(/\\/g, '/'), 'utf8');
    const rawBuf = Buffer.isBuffer(entry.data) ? entry.data : Buffer.from(entry.data);
    const compBuf = zlib.deflateRawSync(rawBuf, { level: 6 });
    const crc = crc32(rawBuf);

    const lfh = Buffer.alloc(30);
    lfh.writeUInt32LE(0x04034b50, 0);
    lfh.writeUInt16LE(20, 4);
    lfh.writeUInt16LE(0x0800, 6);
    lfh.writeUInt16LE(8, 8);
    lfh.writeUInt32LE(crc, 14);
    lfh.writeUInt32LE(compBuf.length, 18);
    lfh.writeUInt32LE(rawBuf.length, 22);
    lfh.writeUInt16LE(nameBuf.length, 26);

    localParts.push(lfh, nameBuf, compBuf);

    const cdh = Buffer.alloc(46);
    cdh.writeUInt32LE(0x02014b50, 0);
    cdh.writeUInt16LE(20, 4);
    cdh.writeUInt16LE(20, 6);
    cdh.writeUInt16LE(0x0800, 8);
    cdh.writeUInt16LE(8, 10);
    cdh.writeUInt32LE(crc, 16);
    cdh.writeUInt32LE(compBuf.length, 20);
    cdh.writeUInt32LE(rawBuf.length, 24);
    cdh.writeUInt16LE(nameBuf.length, 28);
    cdh.writeUInt32LE(offset, 42);

    centralParts.push(cdh, nameBuf);
    offset += lfh.length + nameBuf.length + compBuf.length;
  }

  const cdBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(cdBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);

  return Buffer.concat([...localParts, cdBuf, eocd]);
}

function parseArgs(argv) {
  const opts = {
    version: '',
    minSupportedVersion: '',
    repo: process.env.OTA_GITHUB_REPO || 'cirrus2026-dev/omniflow-ota-releases',
    branch: 'main',
    channel: 'stable',
    changelog: 'OmniFlow Gateway OTA patch release',
    gatewayDir: '',
    outDir: path.join(ROOT_DIR, 'build', 'ota-release')
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--version' && argv[i + 1]) opts.version = argv[++i].trim();
    else if ((arg === '--min-supported' || arg === '--min-supported-version') && argv[i + 1]) {
      opts.minSupportedVersion = argv[++i].trim();
    } else if (arg === '--repo' && argv[i + 1]) opts.repo = argv[++i].trim();
    else if (arg === '--branch' && argv[i + 1]) opts.branch = argv[++i].trim();
    else if (arg === '--channel' && argv[i + 1]) opts.channel = argv[++i].trim();
    else if (arg === '--changelog' && argv[i + 1]) opts.changelog = argv[++i].trim();
    else if (arg === '--gateway-dir' && argv[i + 1]) opts.gatewayDir = path.resolve(argv[++i]);
    else if (arg === '--out' && argv[i + 1]) opts.outDir = path.resolve(argv[++i]);
  }
  return opts;
}

async function collectGatewayFiles(baseDir, relPrefix) {
  const out = [];
  if (!existsSync(baseDir)) return out;
  const items = await fs.readdir(baseDir, { withFileTypes: true });
  items.sort((a, b) => a.name.localeCompare(b.name));

  for (const item of items) {
    if (SKIP_EXACT.has(item.name) || SKIP_NAME_RE.test(item.name)) continue;
    const abs = path.join(baseDir, item.name);
    const rel = `${relPrefix}/${item.name}`;
    if (item.isDirectory()) {
      out.push(...(await collectGatewayFiles(abs, rel)));
    } else if (item.isFile()) {
      out.push({ name: rel, data: await fs.readFile(abs) });
    }
  }
  return out;
}

async function resolveDefaultVersion() {
  const cfgPath = path.join(GATEWAY_DIR, 'data', 'gateway-config.json');
  if (!existsSync(cfgPath)) return '1.0.1';
  try {
    const raw = (await fs.readFile(cfgPath, 'utf8')).replace(/^\uFEFF/, '');
    const cfg = JSON.parse(raw);
    return String(cfg.version || '1.0.1').trim();
  } catch {
    return '1.0.1';
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const version = (opts.version || (await resolveDefaultVersion())).replace(/^v/i, '');
  const minSupportedVersion = String(opts.minSupportedVersion || '').trim().replace(/^v/i, '');
  if (minSupportedVersion && !SEMVER_RE.test(minSupportedVersion)) {
    throw new Error(`Invalid --min-supported version: "${opts.minSupportedVersion}" (expected semver e.g. 1.0.2)`);
  }

  const releaseDate = new Date().toISOString().slice(0, 10);
  const changelog = opts.changelog.split('|').map((s) => s.trim()).filter(Boolean);

  const sourceGatewayDir = opts.gatewayDir
    || (existsSync(path.join(ROOT_DIR, 'build', 'protected-gateway', 'src', 'integrity-seal.json'))
      ? path.join(ROOT_DIR, 'build', 'protected-gateway')
      : GATEWAY_DIR);
  const srcFiles = await collectGatewayFiles(path.join(sourceGatewayDir, 'src'), 'src');
  const pubFiles = await collectGatewayFiles(path.join(sourceGatewayDir, 'public'), 'public');
  const innerManifest = {
    product: 'OmniFlow Standalone',
    version,
    minSupportedVersion,
    channel: opts.channel,
    releaseDate,
    changelog
  };
  const entries = [
    { name: 'manifest.json', data: Buffer.from(JSON.stringify(innerManifest, null, 2), 'utf8') },
    ...srcFiles,
    ...pubFiles
  ];

  if (entries.length > MAX_ENTRIES) {
    throw new Error(`Entry count (${entries.length}) exceeds MAX_ZIP_ENTRIES (${MAX_ENTRIES})`);
  }
  const totalBytes = entries.reduce((sum, e) => sum + e.data.length, 0);
  if (totalBytes > MAX_TOTAL_BYTES) {
    throw new Error(`Total payload (${totalBytes} bytes) exceeds MAX_ZIP_OUTPUT_BYTES (${MAX_TOTAL_BYTES})`);
  }

  const zipBuffer = createZipBuffer(entries);
  const sha256 = crypto.createHash('sha256').update(zipBuffer).digest('hex');
  const zipRelPath = `patches/omniflow-patch-v${version}.zip`;
  const rawBase = `https://raw.githubusercontent.com/${opts.repo}/${opts.branch}`;
  const releaseManifest = { ...innerManifest, patchUrl: `${rawBase}/${zipRelPath}`, sha256 };

  const patchDest = path.join(opts.outDir, zipRelPath);
  await fs.mkdir(path.dirname(patchDest), { recursive: true });
  await fs.writeFile(patchDest, zipBuffer);
  await fs.writeFile(path.join(opts.outDir, 'manifest.json'), JSON.stringify(releaseManifest, null, 2) + '\n', 'utf8');
  const minVerLine = minSupportedVersion ? `- Min Supported Version: \`v${minSupportedVersion}\`\n` : '';
  await fs.writeFile(
    path.join(opts.outDir, 'README.md'),
    `# OmniFlow OTA Updates\n\nPublic OTA release manifest & checksummed patch bundles for OmniFlow Standalone.\n\n- Manifest: \`${rawBase}/manifest.json\`\n- Latest Version: \`v${version}\`\n${minVerLine}`,
    'utf8'
  );

  console.log(JSON.stringify({
    ok: true,
    version,
    minSupportedVersion,
    entries: entries.length,
    uncompressedBytes: totalBytes,
    zipBytes: zipBuffer.length,
    sha256,
    manifestUrl: `${rawBase}/manifest.json`,
    patchUrl: releaseManifest.patchUrl,
    outDir: opts.outDir
  }, null, 2));
}

main().catch((err) => {
  console.error('[build-ota-patch] ERROR:', err.message);
  process.exit(1);
});
