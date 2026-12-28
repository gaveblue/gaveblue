export const rules={
 Fácil:{tax:1.12,upkeep:.78,migration:1.4,rate:1,risk:.5,aid:1.4},
 Normal:{tax:1,upkeep:1,migration:1,rate:1.5,risk:1,aid:1},
 Difícil:{tax:.94,upkeep:1.16,migration:.78,rate:2,risk:1.4,aid:.72},
 Criativo:{tax:1,upkeep:0,migration:2,rate:0,risk:0,aid:0}
}
export const levels=[[0,'Povoado'],[30,'Vila'],[120,'Distrito'],[350,'Cidade pequena'],[900,'Cidade média'],[2200,'Cidade grande'],[5000,'Metrópole']]
export const rank=p=>levels.filter(([n])=>n<=p).at(-1)[1]
export const unlock={Escola:12,Biblioteca:35,Hospital:45,Bombeiros:35,Polícia:40,Universidade:100,'Centro de pesquisa':160,'Terminal de ônibus':50,Incinerador:100,'Centro logístico':30,Refinaria:120,Siderúrgica:85}
export const policy={foundation:90,period:30,term:12,defer:30,maxService:.32,seconds:8,firstFire:35,firstCrime:40,school:30,minimumJobs:4,ageYear:120,birthRate:.024,graceRisk:.15,property:.42,wage:5,baseSupport:2,grants:6}
export const sum=o=>Object.values(o).reduce((a,b)=>a+b,0)
export const phase=day=>Math.max(0,1-(day-1)/policy.foundation)
export function advance(elapsed,dt,tick){elapsed+=dt;while(elapsed>=policy.seconds-1e-9){elapsed=Math.max(0,elapsed-policy.seconds);tick()}return elapsed}
