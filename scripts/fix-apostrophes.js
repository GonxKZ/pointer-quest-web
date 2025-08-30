const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'src', 'lessons');
const CONTRACTIONS = [
  "don't","won't","it's","I'm","you're","we're","they're","I've","you've","we've","they've",
  "isn't","aren't","doesn't","haven't","hasn't","didn't","shouldn't","couldn't","wouldn't","can't"
];

function escapeContractions(text){
  let out = text;
  CONTRACTIONS.forEach(c => {
    const esc = c.replace("'","\\'");
    const re = new RegExp(c.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
    out = out.replace(re, esc);
  });
  return out;
}

if (fs.existsSync(root)){
  const files = fs.readdirSync(root).filter(f => f.endsWith('.tsx'));
  for (const f of files){
    const p = path.join(root, f);
    let s = fs.readFileSync(p, 'utf8');
    const ns = escapeContractions(s);
    if (ns !== s){
      fs.writeFileSync(p, ns, 'utf8');
      console.log('[fix-apostrophes] Patched', f);
    }
  }
}
console.log('[fix-apostrophes] Done');

