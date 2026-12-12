import test from 'node:test'
import assert from 'node:assert/strict'
import {demo,sign,keys,Fund,digest,score} from './engine.mjs'
for(const scenario of ['rotate','reappoint','revoke','expire','freeze','tamper','wrong key','cross fund','cap','negative','fraction','same pool','liquidity limit','replay','concurrent']){
  test(scenario,async()=>{
    const {fund:f,managers:m}=await demo()
    const liquidity=scenario==='liquidity limit'
    if(liquidity) f.appoint(m[2].id)
    const amount=({cap:10001,negative:-1,fraction:0.5})[scenario]??(liquidity?11000:5000)
    const o=f.order(0,liquidity?1:scenario==='same pool'?0:2,amount)
    if(scenario==='cross fund') o.fund='another'
    const sig=await sign(m[liquidity?2:scenario==='wrong key'?1:0].key,o)
    if(scenario==='rotate') f.appoint(m[1].id)
    if(scenario==='reappoint') f.appoint(f.manager)
    if(scenario==='revoke') f.revoke(f.manager)
    if(scenario==='expire') f.until=Date.now()
    if(scenario==='freeze') f.frozen=true
    if(scenario==='tamper') o.amount++
    const send=()=>f.execute(o,sig)
    if(scenario==='concurrent'){
      const results=await Promise.allSettled([send(),send()])
      assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
    }else{
      if(scenario==='replay') await send()
      await assert.rejects(send)
    }
    assert.deepEqual(f.positions,['concurrent','replay'].includes(scenario)?[25000,30000,45000]:[30000,30000,40000])
  })
}
test('fees, loss and full redemption conserve value',async()=>{
  const {fund:f}=await demo()
  f.mark(1200,800)
  assert.equal(f.nav,100400)
  assert.equal(f.redeem(12345)+f.redeem(f.shares),100400)
  assert.equal(f.nav,0)
})
test('frozen redemptions and marks',async()=>{
  const {fund:f}=await demo()
  f.frozen=true
  assert.throws(()=>f.redeem(1))
  assert.throws(()=>f.mark(1,0))
})
test('issuer, evidence, duplicates and role scores',async()=>{
  const issuer=await keys(), f=new Fund(issuer.publicKey)
  const report={id:'test',role:'Liquidity',execution:60,risk:90,period:'Q1'}
  const r={...report,key:await crypto.subtle.exportKey('jwk',issuer.publicKey),evidence:await digest(report)}
  const sig=await sign(issuer.privateKey,r)
  await assert.rejects(f.register(r,await sign((await keys()).privateKey,r),report))
  await assert.rejects(f.register(r,sig,{...report,extra:true}))
  await f.register(r,sig,report)
  await assert.rejects(f.register(r,sig,report))
  assert.equal(score(r),80)
  assert.equal(score({...r,role:'Allocation'}),70)
})
