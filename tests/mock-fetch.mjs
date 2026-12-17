// Test-process preload only. No upstream override exists in production source.
const original = globalThis.fetch;
globalThis.fetch = function mockFetch(input, init) {
  const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url);
  if (url.origin === 'https://dummyjson.com') {
    url.protocol='http:'; url.host='127.0.0.1:3199';
    return original(url,init);
  }
  return original(input,init);
};
