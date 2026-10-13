import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import os from 'os';

const homeDir = os.homedir();
const icloudBase = path.join(homeDir, 'Library/Mobile Documents/com~apple~CloudDocs/with Antigravity/MMO_Raw_Assets');
const projectRoot = process.cwd();

const localProjectsAssets = path.join(projectRoot, 'public/assets/projects/');
const localProjectsJson = path.join(projectRoot, 'src/data/projects.json');

const icloudProjectsAssets = path.join(icloudBase, 'projects/');
const icloudProjectsJson = path.join(icloudBase, 'data/projects.json');

const action = process.argv[2]; // 'push' or 'pull'

if (!fs.existsSync(icloudBase)) {
  console.error(`[Error] iCloud folder not found: ${icloudBase}`);
  process.exit(1);
}

if (action === 'push') {
  console.log('🚀 [Mac -> iCloud] Syncing local website assets and data to iCloud Drive...');
  // Sync assets
  execSync(`rsync -av --update "${localProjectsAssets}" "${icloudProjectsAssets}"`, { stdio: 'inherit' });
  // Copy json
  fs.copyFileSync(localProjectsJson, icloudProjectsJson);
  console.log('✅ [Mac -> iCloud] Successfully synced to iCloud MMO_Raw_Assets!');
} else if (action === 'pull') {
  console.log('📥 [iCloud -> Mac] Importing assets and data from iCloud Drive to local website...');
  // Sync assets from iCloud to local
  execSync(`rsync -av --update "${icloudProjectsAssets}" "${localProjectsAssets}"`, { stdio: 'inherit' });
  // Copy json
  if (fs.existsSync(icloudProjectsJson)) {
    fs.copyFileSync(icloudProjectsJson, localProjectsJson);
  }
  console.log('✅ [iCloud -> Mac] Successfully imported from iCloud to local website!');
} else {
  console.log('Usage: node scripts/sync-icloud.js [push|pull]');
}
