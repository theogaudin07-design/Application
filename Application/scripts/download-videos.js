#!/usr/bin/env node
/**
 * Télécharge des vidéos d'exemple pour la Classroom (hébergées dans l'app)
 * Source: Google Sample Videos (libre d'utilisation)
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const ASSETS_DIR = path.join(__dirname, '..', 'assets', 'videos');

const VIDEOS = [
  { name: 'intro-biochimie.mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' },
  { name: 'acides-amines.mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4' },
  { name: 'tableau-periodique.mp4', url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4' },
];

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks)));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  if (!fs.existsSync(ASSETS_DIR)) {
    fs.mkdirSync(ASSETS_DIR, { recursive: true });
  }

  for (const { name, url } of VIDEOS) {
    const filePath = path.join(ASSETS_DIR, name);
    try {
      console.log(`Téléchargement de ${name}...`);
      const data = await download(url);
      fs.writeFileSync(filePath, data);
      console.log(`  ✓ ${name} (${(data.length / 1024 / 1024).toFixed(2)} Mo)`);
    } catch (err) {
      console.error(`  ✗ ${name}:`, err.message);
    }
  }

  console.log('\nVidéos prêtes ! Tu peux remplacer ces fichiers par tes propres cours.');
}

main();
