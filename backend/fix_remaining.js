const fs = require('fs');
const path = require('path');

const replacements = {
  'ngưá» i': 'người',
  'chá» n': 'chọn',
  'đá» u': 'đều',
  'Giá» ': 'Giỏ ',
  'giá» ': 'giỏ ',
  'trá» n': 'trọn',
  'Vá» ': 'Về ',
  'Bá»Š': 'BỊ',
  'Ä ': 'Đ',
  'â€“': '–',
  'â€”': '—',
  'â °': '⏰',
  'Â©': '©',
  'â†’': '→',
  'â‚«': '₫',
  'phá» ng': 'phỏng',
  'â€¢': '•',
  'âš ï¸ ': '⚠️',
  'đŸšš': '🚚',
  'đŸš«': '🚫',
  'đŸ‘¨â€ 🌾': '👨‍🌾',
  'đŸ§‘â€ 🌾': '🧑‍🌾',
  'đŸ‘©â€ 🌾': '👩‍🌾'
};

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    if (isDirectory) {
      walk(dirPath, callback);
    } else {
      callback(path.join(dir, f));
    }
  });
}

let fixedCount = 0;
walk('c:/thi/web_cho_nhi/green-trace/frontend', (filePath) => {
  if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    for (const [corrupted, char] of Object.entries(replacements)) {
      content = content.split(corrupted).join(char);
    }
    
    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Fixed:', filePath);
      fixedCount++;
    }
  }
});

console.log('Total files fixed:', fixedCount);
