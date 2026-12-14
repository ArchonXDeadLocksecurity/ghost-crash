// language: JavaScript, file: lib/deliver.js, target: Termux / Node 18+

const { execFileSync } = require('child_process');
const qrcode = require('qrcode-terminal');

function have(cmd) {
  try {
    execFileSync('command', ['-v', cmd], { stdio: 'ignore', shell: true });
    return true;
  } catch { return false; }
}

/**
 * Open the URL with the system default handler.
 * On Termux this is `termux-open`. The browser fires the intent; if WhatsApp
 * is installed it typically intercepts api.whatsapp.com/* and wa.me/*.
 */
function openInBrowser(url) {
  if (!have('termux-open')) throw new Error('termux-open not found (pkg install termux-tools)');
  execFileSync('termux-open', [url], { stdio: 'inherit' });
  return { method: 'termux-open' };
}

/**
 * Open the URL via ADB on the same device (requires adb server reachable,
 * e.g. over wireless debugging).
 */
function sendViaAdb(url) {
  if (!have('adb')) throw new Error('adb not found');
  execFileSync(
    'adb',
    ['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url],
    { stdio: 'inherit' }
  );
  return { method: 'adb' };
}

/**
 * Print the URL as a QR — useful if you want to deliver to a DIFFERENT
 * Android device (target phone scans the QR with its own camera → browser →
 * WhatsApp). For testing on your own device this is mostly unnecessary.
 */
function printQr(url) {
  qrcode.generate(url, { small: true });
  return { method: 'qr' };
}

/**
 * Copy the URL to the Termux clipboard so you can paste it into SMS or
 * any other channel.
 */
function copyClipboard(url) {
  if (!have('termux-clipboard-set')) {
    throw new Error('termux-clipboard-set not found (pkg install termux-api)');
  }
  execFileSync('termux-clipboard-set', [url], { stdio: 'inherit' });
  return { method: 'clipboard' };
}

/**
 * Write the URL to a file — for staging via PC, sideloading, or manual
 * delivery later.
 */
function writeFile(url, file) {
  require('fs').writeFileSync(file, url, 'utf8');
  return { method: 'file', file };
}

/**
 * Attempt a live intent straight into WhatsApp's view activity.
 * Works on many builds; some recent versions block the direct activity.
 */
function sendDirectIntent(url) {
  if (!have('adb')) throw new Error('adb not found');
  execFileSync(
    'adb',
    [
      'shell', 'am', 'start',
      '-n', 'com.whatsapp/.Main',
      '-a', 'android.intent.action.VIEW',
      '-d', url,
    ],
    { stdio: 'inherit' }
  );
  return { method: 'adb-direct-intent' };
}

module.exports = {
  openInBrowser,
  sendViaAdb,
  sendDirectIntent,
  printQr,
  copyClipboard,
  writeFile,
};
