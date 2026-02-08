const path = require('path');
const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const pak = require('../package.json');

const root = path.resolve(__dirname, '..');

// Get the library source path from builder-bob config
const libSource = pak['react-native-builder-bob']?.source || 'src';
const libSrcPath = path.join(root, libSource);

// Modules that must be resolved from the example's node_modules
// to avoid duplicate instances
const sharedModules = ['react', 'react-native'];

/**
 * Metro configuration for the example app in a monorepo setup.
 * Uses resolveRequest to ensure React is a singleton across the app.
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const defaultConfig = getDefaultConfig(__dirname);

const config = mergeConfig(defaultConfig, {
  projectRoot: __dirname,
  watchFolders: [root],
  resolver: {
    // Custom resolution to ensure single React instance
    resolveRequest: (context, moduleName, platform) => {
      // Redirect the library package to source
      if (moduleName === pak.name) {
        return {
          filePath: path.join(libSrcPath, 'index.tsx'),
          type: 'sourceFile',
        };
      }

      // Force shared modules to resolve from example's node_modules
      if (sharedModules.includes(moduleName)) {
        return context.resolveRequest(
          {
            ...context,
            originModulePath: path.join(__dirname, 'package.json'),
          },
          moduleName,
          platform
        );
      }

      // Default resolution for everything else
      return context.resolveRequest(context, moduleName, platform);
    },
    nodeModulesPaths: [
      path.resolve(__dirname, 'node_modules'),
      path.resolve(root, 'node_modules'),
    ],
  },
});

module.exports = config;
