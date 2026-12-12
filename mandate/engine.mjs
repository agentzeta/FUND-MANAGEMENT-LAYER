const bytes = data => new TextEncoder().encode(JSON.stringify(data))
const algorithm = {name:'ECDSA',hash:'SHA-256'}
export const keys = () => crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify'])
export const sign = (key,data) => crypto.subtle.sign(algorithm,key,bytes(data))
const valid = (key,data,sig) => crypto.subtle.verify(algorithm,key,sig,bytes(data))
export const digest = async data => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(data))),x=>x.toString(16).padStart(2,'0')).join('')
export function score({role,execution,risk}) {
  return Math.floor(role==='Liquidity' ? (execution+2*risk)/3 : (2*execution+risk)/3)
}
export class Fund {
  #registry = new Map()
  #revoked = new Set()
  #issuer
  constructor(issuer) {
    this.#issuer=issuer
    this.id=crypto.randomUUID()
    this.positions=[30000,30000,40000]
    this.shares=100000
    this.cash=0
    this.frozen=false
    this.epoch=this.nonce=0
  }
  get nav(){return this.positions.reduce((a,b)=>a+b,this.cash)}
  async register(record,signature,report) {
    const r=structuredClone(record)
    report=structuredClone(report)
    if(['id','role','execution','risk','period'].some(k=>r[k]!==report[k])) throw Error('Evidence mismatch')
    if(!await valid(this.#issuer,r,signature) || r.evidence!==await digest(report)) throw Error('Invalid evidence or signature')
    if(!['Liquidity','Allocation'].includes(r.role) || ![r.execution,r.risk].every(x=>Number.isInteger(x)&&x>=0&&x<=100)) throw Error('Invalid rating')
    const key=await crypto.subtle.importKey('jwk',r.key,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
    if(this.#registry.has(r.id)) throw Error('Duplicate credential')
    this.#registry.set(r.id,{key,r})
  }
  revoke(id){this.#revoked.add(id)}
  appoint(id,until=Date.now()+3600000){
    if(!this.#registry.has(id)||this.#revoked.has(id)||!Number.isSafeInteger(until)||until<=Date.now()) throw Error('Invalid mandate')
    this.manager=id
    this.until=until
    this.epoch++
  }
  order(from,to,amount){
    return {fund:this.id,manager:this.manager,epoch:this.epoch,nonce:this.nonce,from,to,amount}
  }
  async execute(input,sig){
    const o=structuredClone(input)
    const entry=this.#registry.get(o.manager)
    if(!entry||!await valid(entry.key,o,sig)) throw Error('Invalid signature')
    const {from,to,amount}=o
    if(JSON.stringify(o)!==JSON.stringify(this.order(from,to,amount))||this.#revoked.has(o.manager)||Date.now()>=this.until) throw Error('Stale or revoked instruction')
    if(this.frozen) throw Error('Price freeze')
    if(![0,1,2].includes(from)||![0,1,2].includes(to)||from===to||!Number.isSafeInteger(amount)||amount<=0||amount>this.positions[from]) throw Error('Invalid transfer')
    if(entry.r.role==='Liquidity' && amount>this.nav*.1) throw Error('Liquidity sleeve limit')
    if(this.positions[to]+amount>this.nav*.5) throw Error('50% concentration limit')
    this.positions[from]-=amount
    this.positions[to]+=amount
    this.nonce++
  }
  mark(fees,loss){
    if(this.frozen||!this.shares||![fees,loss].every(x=>Number.isSafeInteger(x)&&x>=0)||loss>this.positions[0]||this.nav+fees>1e9) throw Error('Invalid or frozen mark')
    this.cash+=fees
    this.positions[0]-=loss
  }
  redeem(units){
    if(this.frozen||!Number.isSafeInteger(units)||units<=0||units>this.shares) throw Error('Invalid or frozen redemption')
    const before=this.nav
    const remaining=x=>x-Math.floor(x*units/this.shares)
    this.positions=this.positions.map(remaining)
    this.cash=remaining(this.cash)
    this.shares-=units
    return before-this.nav
  }
}
export async function demo(){
  const issuer=await keys(), fund=new Fund(issuer.publicKey), managers=[]
  for(const [id,role,execution,risk] of [['Mira · Human','Allocation',92,86],['Atlas · AI','Allocation',95,83],['Delta · AI','Liquidity',87,96],['Vega · AI','Liquidity',91,88]]){
    const pair=await keys()
    const report={id,role,execution,risk,period:'Synthetic Q1'}
    const record={...report,evidence:await digest(report),key:await crypto.subtle.exportKey('jwk',pair.publicKey)}
    await fund.register(record,await sign(issuer.privateKey,record),report)
    managers.push({id,role,rating:score(record),key:pair.privateKey})
  }
  fund.appoint(managers[0].id)
  return {fund,managers}
}
