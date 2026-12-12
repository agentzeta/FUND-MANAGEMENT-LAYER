import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('dashboard handover and recovery with mock DOM',async()=>{
  const html=readFileSync(new URL('index.html',import.meta.url),'utf8')
  const elements=new Map([...html.matchAll(/ id=(\w+)/g)].map(([,id])=>[id,{}]))
  const get=id=>elements.get(id)
  let message
  get('historyList').prepend=item=>message=item.textContent
  const options=[]
  get('pick').add=option=>options.push(option)
  const document={getElementById:get,createElement:()=>({})}
  class Option {constructor(label,value){this.value=value}}
  const {demo,sign}=await import('./engine.mjs')
  const script=html.split('<script type=module>')[1].split('</script>')[0].replace(/^import .*$/m,'')
  const AsyncFunction=(async()=>{}).constructor
  await new AsyncFunction('document','Option','demo','sign',script)(document,Option,demo,sign)
  assert.equal(options.length,4)
  get('pick').value=options[1].value
  for(const id of ['normal','appoint','run']) await get(id).onclick()
  assert.match(message,/Stale/)
  for(const id of ['normal','run']) await get(id).onclick()
  assert.match(message,/Rebalanced/)
  for(const id of ['freeze','redeem']) await get(id).onclick()
  assert.match(message,/Blocked/)
})
