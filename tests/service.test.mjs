import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoiceSession } from '../lib/voice-service.mjs';
import { normalizeProperty, exportProperty, completeness } from '../lib/property.mjs';

test('missing key produces a safe configuration error', async()=>{
 const r=await createVoiceSession({}); assert.equal(r.status,503); assert.match(r.error,/configured/i);
});
test('permission failure tells owner which ElevenLabs setting to fix without leaking upstream body', async()=>{
 const r=await createVoiceSession({ELEVENLABS_API_KEY:'secret',ELEVENLABS_AGENT_ID:'agent_test'},async()=>new Response(JSON.stringify({detail:{message:'missing permission convai_read secret'}}),{status:401}));
 assert.equal(r.status,403); assert.match(r.error,/Agents.*Read/i); assert.ok(!r.error.includes('secret'));
});
test('a successful authenticated request returns only a signed conversation URL', async()=>{
 const r=await createVoiceSession({ELEVENLABS_API_KEY:'secret',ELEVENLABS_AGENT_ID:'agent_test'},async()=>Response.json({signed_url:'wss://api.elevenlabs.io/v1/convai/conversation?token=temporary'}));
 assert.equal(r.status,200); assert.match(r.signedUrl,/^wss:/); assert.ok(!JSON.stringify(r).includes('secret'));
});
test('malformed upstream response never reaches the voice client', async()=>{
 const r=await createVoiceSession({ELEVENLABS_API_KEY:'secret',ELEVENLABS_AGENT_ID:'agent_test'},async()=>Response.json({signed_url:'javascript:bad'})); assert.equal(r.status,502);
});
test('property normalization whitelists fields and rejects invalid price',()=>{
 assert.deepEqual(normalizeProperty({name:'  Palm House  ',price:-12,admin:true,amenities:['Pool','Pool','Wi-Fi']}),{name:'Palm House',amenities:['Pool','Wi-Fi']});
});
test('empty property cannot be exported as a finished website',()=>{
 assert.throws(()=>exportProperty({}),/name.*location/i); assert.equal(completeness({}),0);
});
test('downloaded hotel website escapes untrusted owner content',()=>{
 const html=exportProperty({name:'<script>alert(1)</script>',location:'Chiang Mai',description:'A & B',contact:'javascript:alert(1)',price:1500});
 assert.ok(!html.includes('<script>alert(1)</script>')); assert.ok(html.includes('&lt;script&gt;')); assert.ok(html.includes('A &amp; B')); assert.ok(!html.includes('href="javascript:')); assert.ok(html.includes('1,500'));
});

test('editing property text preserves spaces and line breaks between keystrokes',async()=>{
 const { editProperty }=await import('../lib/property.mjs');
 assert.deepEqual(editProperty({location:'Chiang Mai'},{name:'Little '}),{location:'Chiang Mai',name:'Little '});
 assert.equal(editProperty({},{description:'Slow mornings\n'}).description,'Slow mornings\n');
});
