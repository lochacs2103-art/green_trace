const fs = require('fs');
const path = require('path');

const correctStrings = [
  'lọc', '🍯', '🍵', '🌶️', '🌱', '🔬', '🚫', '📍', '📷', '📧', '📞', '📱', '🔍', '🔐', '🖨️', '📄', '🗺️', '⭐', '✓', '⚠️', '○', '✗', '⏰', '—', '–', '©', '→', '₫', '•', 'Giỏ', 'giỏ', 'Đồ', 'đề', 'Đã', 'ĐÃ', 'Địa', 'thời', 'chọn', 'Họ', 'SĐT', 'điều', 'người', 'đều', 'trọn', 'Về', 'phỏng', 'BỊ', 'Đ', 'Chọn', '🚚', '📦', '✅'
];

// Generate replacements mapping
const replacements = {};
correctStrings.forEach(str => {
  const corrupted = Buffer.from(str, 'utf8').toString('binary');
  // Only add if the corrupted version is actually different
  if (corrupted !== str) {
    replacements[corrupted] = str;
  }
});

// We need to sort keys by length descending to replace larger chunks first
const sortedKeys = Object.keys(replacements).sort((a, b) => b.length - a.length);

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    if (fs.statSync(dirPath).isDirectory()) {
      walk(dirPath, callback);
    } else {
      callback(dirPath);
    }
  });
}

let count = 0;
walk('c:/thi/web_cho_nhi/green-trace/frontend', (filePath) => {
  if (filePath.endsWith('.html') || filePath.endsWith('.js') || filePath.endsWith('.css')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let orig = content;
    
    for (let k of sortedKeys) {
      // split and join is a fast way to do global replace
      content = content.split(k).join(replacements[k]);
    }
    
    if (content !== orig) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Fixed:', filePath);
      count++;
    }
  }
});
console.log('Total fixed:', count);
