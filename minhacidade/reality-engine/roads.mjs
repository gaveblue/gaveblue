export function collect(s,car,k,category=0){
 let gate=s.gates[k]
 if(!gate||car.paidUntil>s.day)return 0
 car.paidUntil=s.day+1
 let value=s.ec.tariff[category],n=gate.concession?'Concessão viária':'Pedágio'
 let municipal=gate.concession?Math.floor(value*.4):value
 s.ec.fees[n]=(s.ec.fees[n]||0)+municipal
 gate.flow++;gate.gross+=value
 return municipal
}
export function routed(start,end,next,ok,price,avoid){
 const prev=new Map([[start,null]]),cost=new Map([[start,0]]),queue=[[start,0]]
 while(queue.length){
  let [k,v]=queue.pop()
  if(v!==cost.get(k))continue
  if(k===end)break
  for(let h of next(k)){
   if((k===start&&h===avoid)||!ok(k,h))continue
   let d=v+1+price(h)
   if(d>=(cost.get(h)??Infinity))continue
   cost.set(h,d);prev.set(h,k)
   let i=queue.length
   while(i&&queue[i-1][1]<d)i--
   queue.splice(i,0,[h,d])
  }
 }
 if(!prev.has(end))return []
 let path=[]
 for(let h=end;h!==start;h=prev.get(h))path.push(h)
 return path.reverse()
}
