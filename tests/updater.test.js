import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { useTemporaryDataDir } from './helpers.js';

const { dataDir, remove } = await useTemporaryDataDir();
const publishedFile = Buffer.alloc(300_000, 'published update');
const validDigest = `sha256:${createHash('sha256').update(publishedFile).digest('hex')}`;
const updatesDir = path.join(dataDir, 'updates');
const release = { digest: validDigest, servedFile: publishedFile, version: '' };
const getAssetName = () => `HoYo-Build-Hub-${release.version}-x86_64.AppImage`;
const getFinalPath = () => path.join(updatesDir, getAssetName());

const server = http.createServer((req, res) => {
  if (req.url !== '/release') return res.end(release.servedFile);
  const assetUrl = `http://127.0.0.1:${server.address().port}/asset`;
  const name = getAssetName();
  // Both assets are served so that the test does not depend on the operating system
  const assets = [name, name.replace('.AppImage', '.exe')].map((assetName) => ({
    name: assetName, size: publishedFile.length, digest: release.digest, browser_download_url: assetUrl
  }));
  res.end(JSON.stringify({ tag_name: `v${release.version}`, assets }));
});

before(async () => {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  process.env.HOYO_UPDATE_API_URL = `http://127.0.0.1:${server.address().port}/release`;
  process.env.HOYO_APP_VERSION = '1.0.0';
});
after(async () => {
  server.close();
  await remove();
});

let instanceCount = 0;
/** The updater keeps its state in the module: a fresh import behaves like an app restart. */
async function loadUpdater(version, overrides = {}) {
  Object.assign(release, { digest: validDigest, servedFile: publishedFile, version }, overrides);
  instanceCount += 1;
  return import(`../server/updater.js?instance=${instanceCount}`);
}

async function downloadUpdate(updater) {
  await updater.startUpdateDownload();
  let status;
  do {
    await new Promise((resolve) => setTimeout(resolve, 10));
    status = await updater.getUpdateStatus();
  } while (status.state === 'downloading');
  return status;
}

const isLinux = { skip: process.platform !== 'linux' && 'uses the AppImage asset' };

test('an update matching the published checksum becomes ready', isLinux, async () => {
  const updater = await loadUpdater('2.0.0');
  assert.equal((await updater.checkForUpdates()).state, 'available');
  const status = await downloadUpdate(updater);
  assert.equal(status.state, 'ready', status.error);
  assert.equal(status.downloadedBytes, publishedFile.length);
  assert.deepEqual(await fs.readFile(getFinalPath()), publishedFile);
});

test('a tampered download of the same size is rejected and deleted', isLinux, async () => {
  const tamperedFile = Buffer.from(publishedFile);
  tamperedFile[1000] ^= 1;
  const updater = await loadUpdater('2.1.0', { servedFile: tamperedFile });
  await updater.checkForUpdates();
  const status = await downloadUpdate(updater);
  assert.equal(status.state, 'error');
  assert.match(status.error, /SHA-256/);
  assert.ok(!(await fs.readdir(updatesDir)).some((name) => name.includes('2.1.0')));
  await assert.rejects(updater.installDownloadedUpdate(), /No completed update/);
});

test('a release without a checksum is announced but not downloaded', isLinux, async () => {
  for (const digest of [undefined, '', 'sha512:abc', 'sha256:123']) {
    const updater = await loadUpdater('2.2.0', { digest });
    assert.equal((await updater.checkForUpdates()).state, 'available');
    await assert.rejects(updater.startUpdateDownload(), /no SHA-256 checksum/);
  }
});

test('a file left by a previous session is reused only when intact', isLinux, async () => {
  let updater = await loadUpdater('2.3.0');
  await fs.mkdir(updatesDir, { recursive: true });
  await fs.writeFile(getFinalPath(), publishedFile);
  assert.equal((await updater.checkForUpdates()).state, 'ready');
  await fs.writeFile(getFinalPath(), Buffer.alloc(publishedFile.length, 'other'));
  updater = await loadUpdater('2.3.0');
  assert.equal((await updater.checkForUpdates()).state, 'available');
});

test('a file modified after the download is not installed', isLinux, async () => {
  const updater = await loadUpdater('2.4.0');
  await updater.checkForUpdates();
  await downloadUpdate(updater);
  await fs.appendFile(getFinalPath(), 'x');
  await assert.rejects(updater.installDownloadedUpdate(), /modified/);
  assert.equal((await updater.getUpdateStatus()).state, 'available');
  await assert.rejects(fs.access(getFinalPath()));
});

test('a disk write failure is reported without terminating the process', isLinux, async () => {
  const updater = await loadUpdater('2.5.0');
  await updater.checkForUpdates();
  await fs.mkdir(`${getFinalPath()}.part`, { recursive: true });
  const status = await downloadUpdate(updater);
  assert.equal(status.state, 'error');
});
