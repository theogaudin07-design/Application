#!/usr/bin/env node
/**
 * Télécharge des modèles 3D de créatures (CC0) pour l'app
 * Sources: Khronos glTF Sample Models, Quaternius (poly.pizza)
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const ASSETS_DIR = path.join(__dirname, '..', 'assets', 'creatures');

const MODELS = [
  { name: 'duck.glb', url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Duck/glTF-Binary/Duck.glb' },
  { name: 'fox.glb', url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/Fox/glTF-Binary/Fox.glb' },
  { name: 'dragon.glb', url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/DragonAttenuation/glTF-Binary/DragonAttenuation.glb' },
  { name: 'character.glb', url: 'https://cdn.jsdelivr.net/gh/KhronosGroup/glTF-Sample-Models@master/2.0/CesiumMan/glTF-Binary/CesiumMan.glb' },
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

  for (const { name, url } of MODELS) {
    const filePath = path.join(ASSETS_DIR, name);
    try {
      console.log(`Téléchargement de ${name}...`);
      const data = await download(url);
      fs.writeFileSync(filePath, data);
      console.log(`  ✓ ${name} (${(data.length / 1024).toFixed(1)} Ko)`);
    } catch (err) {
      console.error(`  ✗ ${name}:`, err.message);
    }
  }

  console.log('\nPour des créatures plus qualitatives (dragon, œuf, etc.):');
  console.log('1. Va sur https://poly.pizza/u/Quaternius (CC0)');
  console.log('2. Télécharge "Ultimate Monsters" ou "Animated Animals"');
  console.log('3. Place les .glb dans assets/creatures/');
  console.log('4. Mets à jour MODELS_BY_LEVEL dans Creature3D.tsx');
}

main();
