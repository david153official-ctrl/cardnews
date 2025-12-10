const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const inputImage = process.argv[2];
const outputDir = process.argv[3] || './public';

async function generateIcons() {
    try {
        // 앱 아이콘 다양한 크기 생성
        const sizes = [16, 32, 48, 64, 128, 192, 256, 512];

        for (const size of sizes) {
            await sharp(inputImage)
                .resize(size, size)
                .png()
                .toFile(path.join(outputDir, `icon-${size}x${size}.png`));
            console.log(`✓ Generated icon-${size}x${size}.png`);
        }

        // Apple Touch Icon
        await sharp(inputImage)
            .resize(180, 180)
            .png()
            .toFile(path.join(outputDir, 'apple-touch-icon.png'));
        console.log('✓ Generated apple-touch-icon.png');

        // Favicon ICO (32x32)
        await sharp(inputImage)
            .resize(32, 32)
            .toFile(path.join(outputDir, 'favicon.ico'));
        console.log('✓ Generated favicon.ico');

        console.log('\n✅ All icons generated successfully!');
    } catch (error) {
        console.error('❌ Error generating icons:', error);
        process.exit(1);
    }
}

generateIcons();
