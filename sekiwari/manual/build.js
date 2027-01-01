// PCに置いて使う1つのファイル(dist/席割.html)を作る。node manual/build.js
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f));
const html = rd('index.html').toString()
  .replace(/<script src="(\w+\.js)"><\/script>/g, (_, f) => `<script>${rd(f).toString().replace(/<\/script/gi, '<\\/script')}</script>`)
  .replace(/src="(img\/\w+\.png)"/g, (_, f) => `src="data:image/png;base64,${rd(f).toString('base64')}"`);
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist', '席割.html'), html);
