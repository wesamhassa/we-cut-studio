const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const messages=[];let calls=0,loads=0;
const self={postMessage:m=>messages.push(structuredClone(m))};
const pipeline=async()=>{loads++;return async pcm=>{calls++;return {text:' اختبار ',chunks:[{text:'اختبار',timestamp:[0,Math.min(2,pcm.length/16000)]}]}}};
const source=fs.readFileSync('whisper-worker.js','utf8').replace(/^import[^\n]*\n/,'');
vm.runInNewContext(source,{self,pipeline,env:{},Map,Math,Number,Error,String});
(async()=>{const pcm=new Float32Array(241*16000);for(let i=0;i<pcm.length;i++)pcm[i]=i%2?0.1:-0.1;await self.onmessage({data:{pcm,language:'arabic',model:'base'}});assert.equal(loads,1);assert.equal(calls,3);const result=messages.find(m=>m.type==='result');assert.ok(result,JSON.stringify(messages.slice(-1)));assert.deepEqual(result.chunks.map(q=>q.timestamp),[[0,2],[120,122],[240,241]]);assert.equal(messages.filter(m=>m.type==='partial').length,3);assert.equal(messages.filter(m=>m.type==='progress').at(-1).value,100);console.log('Long audio batching passed');})().catch(e=>{console.error(e);process.exitCode=1});
