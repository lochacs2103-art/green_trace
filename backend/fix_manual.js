const fs = require('fs');
const path = require('path');

const replacements = {
  'đŸ ¯': '🍯',
  'đŸ µ': '🍵',
  'đŸŒ¶ï¸ ': '🌶️',
  'đŸŒ¶ï¸': '🌶️',
  '🔐 ': '🔍 ',
  '🔐': '🔍',
  'đŸ“ ': '📍',
  'đŸ“': '📍',
  'âš  ': '⚠️ ',
  'âš ': '⚠️'
};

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
  if (filePath.endsWith('.html') || filePath.endsWith('.js')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let orig = content;
    
    for (const [bad, good] of Object.entries(replacements)) {
      content = content.split(bad).join(good);
    }
    
    if (content !== orig) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Fixed manually in:', filePath);
      count++;
    }
  }
});
console.log('Total fixed manually:', count);
