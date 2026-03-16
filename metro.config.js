const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Support des modèles 3D GLB/GLTF
config.resolver.assetExts.push('glb', 'gltf', 'bin');

module.exports = config;
