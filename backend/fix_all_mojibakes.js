const fs = require('fs');
const path = require('path');

const replacements = {
  'đŸ ¯': '🍯',
  'đŸ µ': '🍵',
  'đŸŒ¶ï¸ ': '🌶️',
  'đŸŒ±': '🌱',
  'đŸ”¬': '🔬',
  'đŸš«': '🚫',
  'đŸ“ ': '📍',
  'đŸ“·': '📷',
  'đŸ“§': '📧',
  'đŸ“ž': '📞',
  'đŸ“±': '📱',
  'đŸ” ': '🔍',
  'đŸ”': '🔐',
  'đŸ–¨': '🖨️',
  'đŸ“„': '📄',
  'đŸ—ºï¸ ': '🗺️',
  'â­ ': '⭐',
  'âœ“': '✓',
  'âš ï¸ ': '⚠️',
  'âš ': '⚠️',
  'â—‹': '○',
  'âœ—': '✗',
  'â °': '⏰',
  'â€”': '—',
  'â€“': '–',
  'Â©': '©',
  'â†’': '→',
  'â‚«': '₫',
  'â€¢': '•',
  'Giá» ': 'Giỏ ',
  'giá» ': 'giỏ ',
  'lá» c': 'lọc',
  'Ä á» ': 'Đồ ',
  'đá» ': 'đề',
  'Ä ã': 'Đã',
  'Ä Ã': 'ĐÃ',
  'Ä ịa': 'Địa',
  'thá» i': 'thời',
  'chá» n': 'chọn',
  'Há» ': 'Họ',
  'SÄ T': 'SĐT',
  'điá» u': 'điều',
  'ngưá» i': 'người',
  'đá» u': 'đều',
  'trá» n': 'trọn',
  'Vá» ': 'Về ',
  'phá» ng': 'phỏng',
  'Bá»Š': 'BỊ',
  'Ä ': 'Đ',
  'Chá» n': 'Chọn',
  'đŸšš': '🚚'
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
    if (content !== orig) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Fixed:', filePath);
      count++;
    }
  }
});
console.log('Total fixed:', count);
