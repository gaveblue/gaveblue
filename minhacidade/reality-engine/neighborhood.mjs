// Dedicated playable reference layout, no persistent changes to normal new worlds.
export function referenceTown(s){
 const map={},K=(x,z)=>x+','+z,put=(x,z,n)=>map[K(x,z)]=n
 for(let x=-20;x<=9;x++)put(x,0,x<-7?'Avenida':'Rua com vagas')
 for(let x=-8;x<=8;x++)for(let z of [-4,4,8])put(x,z,'Rua')
 for(let x of [-8,-4,0,4,8])for(let z=-4;z<=8;z++)put(x,z,'Rua')
 for(let x=-7;x<=7;x++)for(let z=-3;z<=7;z++){
  if(x%4===0||z%4===0)continue
  const front=x%4===1||x%4===-3||x%4===3||x%4===-1||Math.abs(z%4)===1||Math.abs(z%4)===3
  if(!front)continue
  if(x>=0&&z<0)put(x,z,(x+z)%3===0?'Escritório':'Loja')
  else if(z>4)put(x,z,'Casa')
  else if(x>0&&z>0)put(x,z,(x+z)%3===0?'Prédio':'Casa')
  else if((x*z)%5===0)put(x,z,'Bosque')
  else put(x,z,'Casa')
 }
 // Civic square and school, industrial and utility district near the external avenue.
 put(-3,-1,'Prefeitura');put(-2,-1,'Anexo');put(-1,-1,'Praça')
 put(-3,1,'Escola');put(-2,1,'Bosque');put(-1,1,'Biblioteca')
 put(1,3,'Hospital');put(2,3,'Praça');put(3,3,'Parque')
 put(5,-1,'Polícia');put(6,-1,'Bombeiros');put(7,-1,'Loja')
 for(let x=-15;x<=-9;x++){
  put(x,1,['Térmica','Estação de água','Tratamento de esgoto','Aterro','Reciclagem','Fábrica','Fábrica'][x+15])
  put(x,-1,['Solar','Solar','Eólica','Eólica','Fábrica','Armazém','Terminal de ônibus'][x+15])
 }
 for(let x=9;x<=14;x++)for(let z=-20;z<=20;z++){
  let bank=12+Math.round(Math.sin(z*.22))
  if(x>=bank&&x<=bank+2)put(x,z,'Rio')
 }
 for(let x=-5;x<=5;x++)for(let z=10;z<=15;z++)if(x*x/25+(z-12.5)**2/9<=1)put(x,z,'Lago')
 map['0,0']='Avenida';s.map=map;s.wings={'-3,-1':'-2,-1'};s.one={};s.circles={};s.spans=[];s.diag=[];s.controls={'0,0':true,'4,0':true,'-4,0':true};s.stop={};s.zebra={};s.limit=20
 s.ages=Array.from({length:140},(_,i)=>i%76);s.name='Vila do Horizonte';s.best=140
}
