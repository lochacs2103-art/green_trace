const fs = require('fs');
const path = require('path');

function replacePlaceholder(filePath, regexStr, varName) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  let orig = content;

  // For product cards
  content = content.replace(/<div class="product-card__image-placeholder" style="background:\s*linear-gradient\(135deg,\s*\$\{c1\}\s*0%,\s*\$\{c2\}\s*100%\)">\$\{emoji\}<\/div>/g, 
    `\${${varName}.image ? \`<img src="\${${varName}.image}" class="product-card__img" alt="\${${varName}.name}">\` : \`<div class="product-card__image-placeholder" style="background: linear-gradient(135deg, \${c1} 0%, \${c2} 100%)">\${emoji}</div>\`}`);
    
  content = content.replace(/<div class="product-card__image-placeholder" style="background:linear-gradient\(135deg,\s*\$\{c1\}\s*0%,\s*\$\{c2\}\s*100%\)">\$\{emoji\}<\/div>/g, 
    `\${${varName}.image ? \`<img src="\${${varName}.image}" class="product-card__img" alt="\${${varName}.name}">\` : \`<div class="product-card__image-placeholder" style="background: linear-gradient(135deg, \${c1} 0%, \${c2} 100%)">\${emoji}</div>\`}`);

  // For cart items
  content = content.replace(/<div class="cart-item__img" style="background:linear-gradient\(135deg,\$\{c1\}\ 0%,\$\{c2\}\ 100%\);">\$\{emoji\}<\/div>/g,
    `\${${varName}.image ? \`<img src="\${${varName}.image}" class="cart-item__img" style="object-fit:cover;" alt="\${${varName}.name}">\` : \`<div class="cart-item__img" style="background:linear-gradient(135deg,\${c1} 0%,\${c2} 100%);">\${emoji}</div>\`}`);
    
  // For checkout items
  content = content.replace(/<div class="checkout-item__img" style="background:linear-gradient\(135deg,\$\{c1\}\ 0%,\$\{c2\}\ 100%\);">\$\{emoji\}<\/div>/g,
    `\${${varName}.image ? \`<img src="\${${varName}.image}" class="checkout-item__img" style="object-fit:cover;" alt="\${${varName}.name}">\` : \`<div class="checkout-item__img" style="background:linear-gradient(135deg,\${c1} 0%,\${c2} 100%);">\${emoji}</div>\`}`);

  if (content !== orig) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Fixed placeholders in:', filePath);
  }
}

const dir = path.join(__dirname, '../frontend');
replacePlaceholder(path.join(dir, 'index.html'), null, 'p');
replacePlaceholder(path.join(dir, 'products.html'), null, 'p');
replacePlaceholder(path.join(dir, 'product-detail.html'), null, 'p');
replacePlaceholder(path.join(dir, 'cart.html'), null, 'item');
replacePlaceholder(path.join(dir, 'checkout.html'), null, 'item');

// Update product-detail main image
const pdPath = path.join(dir, 'product-detail.html');
if (fs.existsSync(pdPath)) {
  let content = fs.readFileSync(pdPath, 'utf8');
  content = content.replace(/document\.getElementById\('main-image'\)\.innerHTML = `.*?`;/s, `
    if (p.image) {
      document.getElementById('main-image').innerHTML = \`<img src="\${p.image}" style="width:100%;height:100%;object-fit:cover;border-radius:var(--r-lg);" alt="\${p.name}">\`;
    } else {
      document.getElementById('main-image').innerHTML = \`<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:5rem;color:#fff;background:linear-gradient(135deg, \${c1} 0%, \${c2} 100%);border-radius:var(--r-lg);">\${emoji}</div>\`;
    }
  `);
  fs.writeFileSync(pdPath, content, 'utf8');
  console.log('Fixed main image in product-detail.html');
}
