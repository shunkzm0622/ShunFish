import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../web/worker.mjs';
const env={APP_HOSTNAME:'fish.example.test'};
test('Reject requests without Access credentials',async()=>assert.equal((await worker.fetch(new Request('https://fish.example.test/'),env)).status,401));
test('Reject unexpected hostname',async()=>assert.equal((await worker.fetch(new Request('https://bad.example.test/'),env)).status,403));
test('Reject foreign origin on mutation',async()=>assert.equal((await worker.fetch(new Request('https://fish.example.test/api/records',{method:'POST',headers:{Origin:'https://bad.example.test'}}),env)).status,403));
test('Fail closed if hostname configuration is missing',async()=>assert.equal((await worker.fetch(new Request('https://fish.example.test/'),{})).status,403));
