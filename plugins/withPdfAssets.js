const fs = require('fs');
const path = require('path');
const { withDangerousMod } = require('@expo/config-plugins');

function withPdfAssets(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const sourceDir = path.join(modConfig.modRequest.projectRoot, 'pdfs');
      const assetsDir = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'assets'
      );

      fs.mkdirSync(assetsDir, { recursive: true });

      for (const filename of fs.readdirSync(sourceDir)) {
        if (filename.toLowerCase().endsWith('.pdf')) {
          fs.copyFileSync(path.join(sourceDir, filename), path.join(assetsDir, filename));
        }
      }

      return modConfig;
    },
  ]);
}

module.exports = withPdfAssets;
