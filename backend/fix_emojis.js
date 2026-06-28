const fs = require('fs');
const path = require('path');

const replacements = {
  'Chá» n': 'Chọn',
  'lá» c': 'lọc',
  'đŸ“±': '📱',
  'đŸ” ': '🔍',
  'đŸ”': '🔐',
  'đŸ”¬': '🔬',
  'đŸ“‹': '📋',
  'âœ“': '✓',
  'đŸ“§': '📧',
  'đŸ“ž': '📞',
  'đŸ“ ': '📍',
  'đŸ ¯': '🍯',
  'đŸ µ': '🍵',
  'đŸŒ¶ï¸ ': '🌶️',
  'đŸŒ±': '🌱',
  'đŸ—ºï¸ ': '🗺️',
  'đŸ–¨': '🖨️',
  'đŸ“„': '📄',
  'â—‹': '○',
  'âœ—': '✗',
  'Ä ': 'Đ',
  'Bá»Š': 'BỊ',
  'Ä ': 'Đ',
  'đŸšš': '🚚',
  'đŸš«': '🚫',
  'âš ï¸ ': '⚠️',
  'âš ': '⚠️',
  'â °': '⏰',
  'â€”': '—',
  'â€“': '–',
  'Â©': '©',
  'â†’': '→',
  'â‚«': '₫',
  'ngưá» i': 'người',
  'đá» u': 'đều',
  'Giá» ': 'Giỏ ',
  'giá» ': 'giỏ ',
  'trá» n': 'trọn',
  'Vá» ': 'Về ',
  'phá» ng': 'phỏng',
  'â€¢': '•'
};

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
      content = content.split(k).join(replacements[k]);
    }
    // Also remove the "Lô đã xác minh" badge from products.html and traceability.html if it still exists
    // actually, let's just let the string replacement run
    if (content !== orig) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Fixed:', filePath);
      count++;
    }
  }
});
console.log('Total fixed:', count);
