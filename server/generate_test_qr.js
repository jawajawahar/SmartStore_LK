const fs = require('fs');
const https = require('https');
const path = require('path');

const sampleProduct1 = {
  name: "Anchor Milk Powder 400g",
  category: "Grocery",
  buyingPrice: 1050,
  sellingPrice: 1250,
  bulkPrice: 1200,
  stock: 50,
  barcode: "8901052004501",
  unit: "pcs",
  expiryDate: "2026-11-20"
};

const sampleProduct2 = {
  name: "Signal Toothpaste 120g",
  category: "Cosmetics",
  buyingPrice: 220,
  sellingPrice: 280,
  stock: 100,
  barcode: "8901234567890",
  expiryDate: "2026-10-25"
};

function downloadQR(dataObj, filepath) {
  const jsonString = JSON.stringify(dataObj);
  const encodedData = encodeURIComponent(jsonString);
  const url = `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodedData}`;

  const file = fs.createWriteStream(filepath);
  https.get(url, (response) => {
    response.pipe(file);
    file.on('finish', () => {
      file.close();
      console.log('Successfully saved QR code image to:', filepath);
    });
  }).on('error', (err) => {
    fs.unlink(filepath, () => {});
    console.error('Error downloading QR code:', err.message);
  });
}

const artifactsDir = "C:\\Users\\Jawahar\\.gemini\\antigravity-ide\\brain\\edc3924e-33e4-41d0-9b51-acff696f864e";

downloadQR(sampleProduct1, path.join(__dirname, 'test_product_anchor_milk.png'));
downloadQR(sampleProduct2, path.join(__dirname, 'test_product_signal_toothpaste.png'));

if (fs.existsSync(artifactsDir)) {
  downloadQR(sampleProduct1, path.join(artifactsDir, 'test_product_anchor_milk.png'));
  downloadQR(sampleProduct2, path.join(artifactsDir, 'test_product_signal_toothpaste.png'));
}
