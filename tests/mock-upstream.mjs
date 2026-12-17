import http from 'node:http';
let mode = 'success'; let count = 0;
http.createServer(async function handle(req,res) {
  const url = new URL(req.url,'http://localhost');
  if (url.pathname === '/health') { res.end('ok'); return; }
  if (url.pathname === '/control') { mode=url.searchParams.get('mode') ?? 'success'; count=0; res.end('ok'); return; }
  if (url.pathname === '/count') { res.end(String(count)); return; }
  count++;
  await new Promise((resolve) => setTimeout(resolve,Number(url.searchParams.get('delay') ?? 0)));
  res.setHeader('content-type','application/json');
  if (mode === 'error') { res.statusCode=503; res.end('{}'); return; }
  res.end(JSON.stringify({products:[{id:1,title:'Mock amber lamp',category:'Workspace',price:18,stock:4},{id:2,title:'Mock blue cup',category:'Home',price:9,stock:0},{id:3,title:'Mock cedar tray',category:'Workspace',price:25,stock:8}]}));
}).listen(3199,'127.0.0.1');
