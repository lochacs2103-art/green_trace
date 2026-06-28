const fs = require('fs');
const path = require('path');
const db = require('./config/db');

// Revert DB
db.prepare('UPDATE products SET image = NULL').run();

// Revert seed.js
let seedPath = path.join(__dirname, 'data/seed.js');
let seedContent = fs.readFileSync(seedPath, 'utf8');
seedContent = seedContent.replace(/image: 'https:\/\/images\.unsplash\.com[^']+'/g, 'image: null');
fs.writeFileSync(seedPath, seedContent, 'utf8');

const frontendDir = path.join(__dirname, '../frontend');

// Revert index.html hero
let indexFile = path.join(frontendDir, 'index.html');
let indexHTML = fs.readFileSync(indexFile, 'utf8');
indexHTML = indexHTML.replace(/<img src="https:\/\/images\.unsplash\.com[^>]+alt="Mật ong Ea Sol">/, '<div class="hero__image-placeholder">🍯</div>');
fs.writeFileSync(indexFile, indexHTML, 'utf8');

// Revert HTML templates
function revertPlaceholders(filePath, varName) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  let orig = content;

  // product-card
  let regexProd = new RegExp(`\\$\\{${varName}\\.image \\? \\\`<img src="\\\$\\{${varName}\\.image\\}" class="product-card__img" alt="\\\$\\{${varName}\\.name\\}">\\\` : \\\`<div class="product-card__image-placeholder" style="background: linear-gradient\\(135deg, \\\$\\{c1\\} 0%, \\\$\\{c2\\} 100%\\)">\\\$\\{emoji\\}</div>\\\`\\}`, 'g');
  content = content.replace(regexProd, `<div class="product-card__image-placeholder" style="background: linear-gradient(135deg, \${c1} 0%, \${c2} 100%)">\${emoji}</div>`);

  let regexProd2 = new RegExp(`\\$\\{${varName}\\.image \\? \\\`<img src="\\\$\\{${varName}\\.image\\}" class="product-card__img" alt="\\\$\\{${varName}\\.name\\}">\\\` : \\\`<div class="product-card__image-placeholder" style="background:linear-gradient\\(135deg,\\\$\\{c1\\} 0%,\\\$\\{c2\\} 100%\\)">\\\$\\{emoji\\}</div>\\\`\\}`, 'g');
  content = content.replace(regexProd2, `<div class="product-card__image-placeholder" style="background:linear-gradient(135deg,\${c1} 0%,\${c2} 100%)">\${emoji}</div>`);

  let regexProd3 = new RegExp(`\\$\\{${varName}\\.image \\? \\\`<img src="\\\$\\{${varName}\\.image\\}" class="product-card__img" alt="\\\$\\{${varName}\\.name\\}">\\\` : \\\`<div class="product-card__image-placeholder" style="background:linear-gradient\\(135deg, \\\$\\{c1\\} 0%, \\\$\\{c2\\} 100%\\)">\\\$\\{emoji\\}</div>\\\`\\}`, 'g');
  content = content.replace(regexProd3, `<div class="product-card__image-placeholder" style="background:linear-gradient(135deg,\${c1} 0%,\${c2} 100%)">\${emoji}</div>`);


  // cart-item
  let regexCart = new RegExp(`\\$\\{${varName}\\.image \\? \\\`<img src="\\\$\\{${varName}\\.image\\}" class="cart-item__img" style="object-fit:cover;" alt="\\\$\\{${varName}\\.name\\}">\\\` : \\\`<div class="cart-item__img" style="background:linear-gradient\\(135deg,\\\$\\{c1\\} 0%,\\\$\\{c2\\} 100%\\);">\\\$\\{emoji\\}</div>\\\`\\}`, 'g');
  content = content.replace(regexCart, `<div class="cart-item__img" style="background:linear-gradient(135deg,\${c1} 0%,\${c2} 100%);">\${emoji}</div>`);

  // checkout-item
  let regexCheckout = new RegExp(`\\$\\{${varName}\\.image \\? \\\`<img src="\\\$\\{${varName}\\.image\\}" class="checkout-summary__item-img" style="object-fit:cover;" alt="\\\$\\{${varName}\\.name\\}">\\\` : \\\`<div class="checkout-summary__item-img" style="background:linear-gradient\\(135deg,\\\$\\{c1\\} 0%,\\\$\\{c2\\} 100%\\);">\\\$\\{emoji\\}</div>\\\`\\}`, 'g');
  content = content.replace(regexCheckout, `<div class="checkout-summary__item-img" style="background:linear-gradient(135deg,\${c1} 0%,\${c2} 100%);">\${emoji}</div>`);

  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Reverted placeholders in:', filePath);
  }
}

revertPlaceholders(path.join(frontendDir, 'index.html'), 'p');
revertPlaceholders(path.join(frontendDir, 'products.html'), 'p');
revertPlaceholders(path.join(frontendDir, 'product-detail.html'), 'p');
revertPlaceholders(path.join(frontendDir, 'cart.html'), 'item');
revertPlaceholders(path.join(frontendDir, 'checkout.html'), 'item');

// Revert product-detail main image
const pdPath = path.join(frontendDir, 'product-detail.html');
if (fs.existsSync(pdPath)) {
  let content = fs.readFileSync(pdPath, 'utf8');
  let regexMain = /if\s*\(p\.image\)\s*\{\s*document\.getElementById\('main-image'\)\.innerHTML\s*=\s*`<img src="\$\{p\.image\}"[^>]+>`;\s*\}\s*else\s*\{\s*document\.getElementById\('main-image'\)\.innerHTML\s*=\s*`<div[^>]+>\$\{emoji\}<\/div>`;\s*\}/;
  if (regexMain.test(content)) {
    content = content.replace(regexMain, "document.getElementById('main-image').innerHTML = `<div style=\"width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:5rem;color:#fff;background:linear-gradient(135deg, \\${c1} 0%, \\${c2} 100%);border-radius:var(--r-lg);\">\\${emoji}</div>`;");
    fs.writeFileSync(pdPath, content, 'utf8');
    console.log('Reverted main image in product-detail.html');
  }
}

// Revert cart.js
let cartJsPath = path.join(frontendDir, 'assets/js/cart.js');
let cartJsContent = fs.readFileSync(cartJsPath, 'utf8');
cartJsContent = cartJsContent.replace(/function buildProductImagePlaceholder\(slug, emoji = '🌿', image = null\) \{\s*if \(image\) return `<img src="\$\{image\}" class="product-card__img" alt="\$\{slug\}">`;\s*const \[c1, c2\] = getProductColor\(slug\);\s*return `<div class="product-card__image-placeholder"[^>]*>\$\{emoji\}<\/div>`;\s*\}/, 
`function buildProductImagePlaceholder(slug, emoji = '🌿') {
  const [c1, c2] = getProductColor(slug);
  return \`<div class="product-card__image-placeholder" style="background: linear-gradient(135deg, \${c1} 0%, \${c2} 100%)\">\${emoji}</div>\`;
}`);
fs.writeFileSync(cartJsPath, cartJsContent, 'utf8');
console.log('Reverted cart.js');

console.log('All reverted!');
