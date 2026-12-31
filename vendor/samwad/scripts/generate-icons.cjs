const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const { chromium } = require('@playwright/test');

async function generateIcons() {
  const rootDir = path.resolve(__dirname, '..');
  const browser = await chromium.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();

  // Load the authentic 3D Blue & Green borderless icon from commit dcec3a9
  const icon3dPath = path.join(rootDir, 'public/samwad-icon-3d.png');
  const icon3dBuffer = fs.readFileSync(icon3dPath);
  const icon3dDataUrl = 'data:image/png;base64,' + icon3dBuffer.toString('base64');

  console.log('Generating Android app launcher icons from authentic 3D Blue & Green logo with verified safe-zone bounds...');

  const xxxhdpiDir = path.join(rootDir, 'android/app/src/main/res/mipmap-xxxhdpi');
  if (!fs.existsSync(xxxhdpiDir)) {
    fs.mkdirSync(xxxhdpiDir, { recursive: true });
  }

  // 1. Master Squircle Legacy Icon (192x192, 22% squircle border-radius)
  const masterSize = 192;
  const masterRadius = Math.round(masterSize * 0.22);
  await page.setViewportSize({ width: masterSize, height: masterSize });
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { width: ${masterSize}px; height: ${masterSize}px; overflow: hidden; background: transparent; display: flex; align-items: center; justify-content: center; }
          .tile {
            width: ${masterSize}px;
            height: ${masterSize}px;
            border-radius: ${masterRadius}px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          img { width: 100%; height: 100%; object-fit: cover; }
        </style>
      </head>
      <body>
        <div class="tile"><img src="${icon3dDataUrl}" /></div>
      </body>
    </html>
  `);
  const masterIconBuffer = await page.screenshot({ omitBackground: true });
  const masterIconPath = path.join(xxxhdpiDir, 'ic_launcher.png');
  fs.writeFileSync(masterIconPath, masterIconBuffer);

  // 2. Master Round Legacy Icon (192x192, circular clip with transparent corners)
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { width: ${masterSize}px; height: ${masterSize}px; overflow: hidden; background: transparent; display: flex; align-items: center; justify-content: center; }
          .round-tile {
            width: ${masterSize - 4}px;
            height: ${masterSize - 4}px;
            border-radius: 50%;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          img { width: 100%; height: 100%; object-fit: cover; }
        </style>
      </head>
      <body>
        <div class="round-tile"><img src="${icon3dDataUrl}" /></div>
      </body>
    </html>
  `);
  const masterRoundBuffer = await page.screenshot({ omitBackground: true });
  const masterRoundPath = path.join(xxxhdpiDir, 'ic_launcher_round.png');
  fs.writeFileSync(masterRoundPath, masterRoundBuffer);

  // 3. Master Android 8+ Adaptive Icon Foreground (432x432, 100% transparent background)
  // Card size 194px keeps maxDistFromCenter <= 132px (fits 100% inside Android 66dp safe zone)
  const masterFgSize = 432;
  const fgCardSize = 194;
  const fgRadius = Math.round(fgCardSize * 0.22);
  await page.setViewportSize({ width: masterFgSize, height: masterFgSize });
  await page.setContent(`
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { width: ${masterFgSize}px; height: ${masterFgSize}px; overflow: hidden; background: transparent; display: flex; align-items: center; justify-content: center; }
          .tile {
            width: ${fgCardSize}px;
            height: ${fgCardSize}px;
            border-radius: ${fgRadius}px;
            overflow: hidden;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          }
          img { width: 100%; height: 100%; object-fit: cover; }
        </style>
      </head>
      <body>
        <div class="tile"><img src="${icon3dDataUrl}" /></div>
      </body>
    </html>
  `);
  const masterFgBuffer = await page.screenshot({ omitBackground: true });
  const masterFgPath = path.join(xxxhdpiDir, 'ic_launcher_foreground.png');
  fs.writeFileSync(masterFgPath, masterFgBuffer);

  console.log('  ✓ Generated master 3D Blue & Green icons in mipmap-xxxhdpi');

  // Downsample to lower densities using sips
  const lowerDensities = [
    { dir: 'mipmap-xxhdpi', size: 144, fgSize: 324 },
    { dir: 'mipmap-xhdpi', size: 96, fgSize: 216 },
    { dir: 'mipmap-hdpi', size: 72, fgSize: 162 },
    { dir: 'mipmap-mdpi', size: 48, fgSize: 108 },
  ];

  for (const { dir, size, fgSize } of lowerDensities) {
    const resDir = path.join(rootDir, 'android/app/src/main/res', dir);
    if (!fs.existsSync(resDir)) {
      fs.mkdirSync(resDir, { recursive: true });
    }

    const iconOut = path.join(resDir, 'ic_launcher.png');
    const roundOut = path.join(resDir, 'ic_launcher_round.png');
    const fgOut = path.join(resDir, 'ic_launcher_foreground.png');

    execSync(`sips -z ${size} ${size} "${masterIconPath}" --out "${iconOut}" > /dev/null`);
    execSync(`sips -z ${size} ${size} "${masterRoundPath}" --out "${roundOut}" > /dev/null`);
    execSync(`sips -z ${fgSize} ${fgSize} "${masterFgPath}" --out "${fgOut}" > /dev/null`);

    console.log(`  ✓ Generated ${dir} via high-precision downsampling (${size}x${size}, fg: ${fgSize}x${fgSize})`);
  }

  // 4. Sync authentic 3D Blue & Green logo assets to android assets folder
  const androidAssetsDir = path.join(rootDir, 'android/app/src/main/assets/public');
  if (fs.existsSync(androidAssetsDir)) {
    fs.copyFileSync(path.join(rootDir, 'public/logo.png'), path.join(androidAssetsDir, 'logo.png'));
    fs.copyFileSync(path.join(rootDir, 'public/favicon.png'), path.join(androidAssetsDir, 'favicon.png'));
    fs.copyFileSync(path.join(rootDir, 'public/samwad-logo-3d.png'), path.join(androidAssetsDir, 'samwad-logo-3d.png'));
    fs.copyFileSync(path.join(rootDir, 'public/samwad-icon-3d.png'), path.join(androidAssetsDir, 'samwad-icon-3d.png'));
    console.log('  ✓ Synced authentic 3D Blue & Green logo assets to android/app/src/main/assets/public');
  }

  await browser.close();
  console.log('All 3D Blue & Green icons generated successfully!');
}

generateIcons().catch((err) => {
  console.error('Failed to generate icons:', err);
  process.exit(1);
});
