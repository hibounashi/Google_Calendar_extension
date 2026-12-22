import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExtensionZipBytes, getExtensionEntries } from './extensionBundle';
import { generateChronaIconPng } from './zipBuilder';

test('generateChronaIconPng emits valid PNG signatures for 16, 48, and 128px icons', () => {
  for (const size of [16, 48, 128]) {
    const bytes = generateChronaIconPng(size);
    assert.ok(bytes.length > 50, `Expected icon${size}.png to have real content`);
    // PNG signature: 137 80 78 71 13 10 26 10
    assert.deepEqual(Array.from(bytes.subarray(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
  }
});

test('extension bundle includes manifest.json, all referenced scripts, and PNG icons', () => {
  const entries = getExtensionEntries();
  const names = new Set(entries.map((e) => e.name));

  const manifestEntry = entries.find((e) => e.name === 'manifest.json');
  assert.ok(manifestEntry && typeof manifestEntry.content === 'string');
  const manifest = JSON.parse(manifestEntry.content) as {
    manifest_version: number;
    icons: Record<string, string>;
    action: { default_popup: string; default_icon: Record<string, string> };
    background: { service_worker: string };
    content_scripts: Array<{ css: string[]; js: string[] }>;
  };

  assert.equal(manifest.manifest_version, 3);
  assert.ok(names.has(manifest.action.default_popup));
  assert.ok(names.has(manifest.background.service_worker));
  for (const iconPath of Object.values(manifest.icons)) {
    assert.ok(names.has(iconPath), `Missing icon referenced by manifest: ${iconPath}`);
  }
  for (const script of manifest.content_scripts[0].js) {
    assert.ok(names.has(script), `Missing content script: ${script}`);
  }
  for (const css of manifest.content_scripts[0].css) {
    assert.ok(names.has(css), `Missing stylesheet: ${css}`);
  }
});

test('buildExtensionZipBytes produces a valid ZIP archive with PK header and EOCD', () => {
  const zip = buildExtensionZipBytes();
  assert.ok(zip.length > 5000);
  // Local file header PK\x03\x04
  assert.deepEqual(Array.from(zip.subarray(0, 4)), [0x50, 0x4b, 0x03, 0x04]);
  // End of central directory PK\x05\x06 at last 22 bytes
  assert.deepEqual(Array.from(zip.subarray(zip.length - 22, zip.length - 18)), [0x50, 0x4b, 0x05, 0x06]);
});

test('extension v1.4.1 includes scroll preservation, Layout adapter helpers, and version parity', () => {
  const entries = getExtensionEntries();
  const byName = new Map(entries.map((e) => [e.name, e.content]));

  const manifest = JSON.parse(String(byName.get('manifest.json'))) as { version: string };
  assert.equal(manifest.version, '1.4.1');

  const studioUi = String(byName.get('content/studio-ui.js'));
  assert.match(studioUi, /lastBodyScrollTop/);
  assert.match(studioUi, /bodyEl\.scrollTop\s*=\s*lastBodyScrollTop/);
  assert.match(studioUi, /Grid lines/);
  assert.match(studioUi, /Alt \+ wheel zoom/);
  assert.match(studioUi, /setStorageError/);

  const adapter = String(byName.get('content/calendar-adapter.js'));
  assert.match(adapter, /decodeDateKey\s*\(/);
  assert.match(adapter, /tagWeekendColumns\s*\(/);
  assert.match(adapter, /tagPastEvents\s*\(/);
  assert.match(adapter, /tagCurrentTimeLine\s*\(/);
  assert.match(adapter, /syncHourHeight\s*\(/);

  // Ensure no accidental literal backspace (\x08) instead of \b in any JS file
  for (const [name, content] of byName.entries()) {
    if (name.endsWith('.js')) {
      assert.equal(String(content).includes('\x08'), false, `Unexpected backspace char in ${name}`);
    }
  }

  const styleManager = String(byName.get('content/style-manager.js'));
  assert.match(styleManager, /--chrona-grid-line/);
  assert.match(styleManager, /data-chrona-past/);
  assert.match(styleManager, /data-chrona-now-line/);
  assert.match(styleManager, /data-chrona-now-dot/);

  const indexJs = String(byName.get('content/index.js'));
  assert.match(indexJs, /syncHourHeight/);
  assert.match(indexJs, /setStorageError/);
  assert.match(indexJs, /isSyncing/);
});

