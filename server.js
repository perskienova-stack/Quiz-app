const http = require('http'), fs = require('fs'), path = require('path');
const types = { '.html':'text/html; charset=utf-8', '.json':'application/json', '.js':'text/javascript', '.png':'image/png' };
const open = ['index.html','questions.json','manifest.json','sw.js','icon-192.png','icon-512.png'];
let hour = 0, used = 0;
const send = (res, code, data) => { res.writeHead(code, {'Content-Type':'application/json'}); res.end(JSON.stringify(data)); };

http.createServer((req, res) => {
  if (req.method === 'POST' && req.url === '/ask') {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 4000) req.destroy(); });
    req.on('end', async () => {
      const key = process.env.ANTHROPIC_API_KEY;
      if (!key) return send(res, 503, { answer: 'The AI helper is not set up yet.' });
      const now = Math.floor(Date.now() / 3600000);
      if (now !== hour) { hour = now; used = 0; }
      if (++used > 100) return send(res, 429, { answer: 'The helper is busy. Try again later.' });
      try {
        const { question } = JSON.parse(body);
        const r = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'content-type':'application/json', 'x-api-key': key, 'anthropic-version':'2023-06-01' },
          body: JSON.stringify({ model:'claude-haiku-5-5', max_tokens: 500,
            system: 'You help students understand quiz questions. Explain simply and briefly in plain text.',
            messages: [{ role:'user', content: String(question).slice(0, 1500) }] })
        });
        if (!r.ok) throw new Error('API ' + r.status);
        const data = await r.json();
        send(res, 200, { answer: data.content.filter(c => c.type === 'text').map(c => c.text).join('') });
      } catch (e) { console.error(e); send(res, 500, { answer: 'Could not get an answer. Try again.' }); }
    });
    return;
  }
  const name = req.url.split('?')[0].slice(1) || 'index.html';
  if (!open.includes(name)) { res.writeHead(404); return res.end('Not found'); }
  res.writeHead(200, {'Content-Type': types[path.extname(name)]});
  fs.createReadStream(path.join(__dirname, name)).pipe(res);
}).listen(process.env.PORT || 3000, '0.0.0.0');
