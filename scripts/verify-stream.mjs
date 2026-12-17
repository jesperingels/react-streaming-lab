// One full document request. No browser/server clocks are combined.
const target = process.argv[2] ?? 'http://localhost:3000/streaming?delay=1500&source=fixture';
const start = performance.now();
const response = await fetch(target,{headers:{'accept':'text/html','accept-encoding':'identity','user-agent':'Mozilla/5.0 ReactStreamingLabVerification'}});
if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
const reader = response.body.getReader(), decoder = new TextDecoder();
let html='', shellAt, dataAt, chunks=0;
while (true) {
  const {done,value}=await reader.read(); if(done) break;
  chunks++; html+=decoder.decode(value,{stream:true});
  if (shellAt === undefined && html.includes('Loading catalog')) shellAt=performance.now()-start;
  // Product row markup, not serialized promise data or a header, is the evidence.
  if (dataAt === undefined && /<th scope="row">/.test(html)) dataAt=performance.now()-start;
}
const result={url:target,status:response.status,chunks,shellMs:shellAt === undefined ? null:Math.round(shellAt),rowMarkupMs:dataAt === undefined ? null:Math.round(dataAt),endMs:Math.round(performance.now()-start),sameResponse:true,cacheControl:response.headers.get('cache-control')};
console.log(JSON.stringify(result,null,2));
if(shellAt === undefined || dataAt === undefined || dataAt-shellAt < 500) throw new Error('Streaming not demonstrated: expected fallback then row markup at least 500ms later. Use delay >= 1000ms.');
