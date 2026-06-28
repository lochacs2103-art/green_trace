const db = require('./config/db');
const fs = require('fs');
const path = require('path');

const images = {
  'mat-ong-hoa-ca-phe-ea-sol': 'https://images.unsplash.com/photo-1587049352847-4d4b1ed748d5?auto=format&fit=crop&q=80&w=600',
  'mat-ong-rung-tay-nguyen': 'https://images.unsplash.com/photo-1587049352851-8d4e8e10bdfb?auto=format&fit=crop&q=80&w=600',
  'tra-shan-tuyet-ha-giang': 'https://images.unsplash.com/photo-1594631252845-29fc4cc8cbf9?auto=format&fit=crop&q=80&w=600',
  'gao-seng-cu-muong-khuong': 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=600',
  'gao-st25-soc-trang': 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?auto=format&fit=crop&q=80&w=600',
  'ca-phe-arabica-cau-dat': 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&q=80&w=600',
  'tieu-so-phu-quoc': 'https://images.unsplash.com/photo-1596647895000-880529d2b27d?auto=format&fit=crop&q=80&w=600'
};

for (const [slug, url] of Object.entries(images)) {
  db.prepare('UPDATE products SET image = ? WHERE slug = ?').run(url, slug);
}

// Also update seed.js
let seedPath = path.join(__dirname, 'data/seed.js');
let seedContent = fs.readFileSync(seedPath, 'utf8');

for (const [slug, url] of Object.entries(images)) {
  // We look for the object with this slug and replace `image: null` with `image: '${url}'`
  // A simple regex approach:
  let regex = new RegExp(`slug: '${slug}'([\\s\\S]*?)image: null`);
  seedContent = seedContent.replace(regex, `slug: '${slug}'$1image: '${url}'`);
}

fs.writeFileSync(seedPath, seedContent, 'utf8');
console.log('Database and seed.js updated with images!');
