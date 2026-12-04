const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
assert.ok(scripts.length);
for(const script of scripts)new vm.Script(script);
const source=scripts.find(s=>s.includes('function parseSrt('));
assert.ok(source);
const context=vm.createContext({});
for(const [name,end] of [['aiTime',"\n$('aiSrt')"],['parseSrt','\nsubImport.onchange']]){
 const start=source.indexOf('function '+name+'(');
 const stop=source.indexOf(end,start);
 assert.ok(start>=0&&stop>start);
 vm.runInContext(source.slice(start,stop),context);
}
assert.equal(context.aiTime(3661.234),'01:01:01,234');
const cues=context.parseSrt('1\r\n00:00:01,000 --> 00:00:03,500\r\nمرحبا\r\n\r\n2\r\n00:00:05,000 --> 00:00:04,000\r\ninvalid');
assert.equal(cues.length,1);
assert.equal(cues[0].text,'مرحبا');
assert.equal(cues[0].timestamp[1],3.5);
console.log('Subtitle checks passed');
