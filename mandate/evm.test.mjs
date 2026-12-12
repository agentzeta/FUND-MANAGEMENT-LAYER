import {VM} from '@ethereumjs/vm'
import solc from 'solc'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('EVM manager rotation, concentration, expiry and freeze',async()=>{
  const sources=Object.fromEntries(['Mandate.sol','Check.sol'].map(file=>[file,{content:readFileSync(new URL(file,import.meta.url),'utf8')}]))
  const output=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources,settings:{
    evmVersion:'paris',outputSelection:{'*':{'*':['evm.deployedBytecode.object','evm.methodIdentifiers']}}
  }})))
  assert.equal(output.errors?.some(e=>e.severity==='error')??false,false,JSON.stringify(output.errors))
  const evm=output.contracts['Check.sol'].Check.evm
  const vm=await VM.create()
  const result=await vm.evm.runCode({code:Buffer.from(evm.deployedBytecode.object,'hex'),data:Buffer.from(evm.methodIdentifiers['run()'],'hex'),gasLimit:5000000n})
  assert.equal(result.exceptionError,undefined)
})
