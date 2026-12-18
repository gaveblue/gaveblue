"use strict";
const CashCharts=(()=>{
  const store=new Map();
  const pct=n=>n.toLocaleString("pt-BR",{style:"percent",maximumFractionDigits:1});
  const short=d=>formatDate(d).slice(0,5);
  const month=d=>new Date(d+"T12:00:00Z").toLocaleDateString("pt-BR",{month:"short",year:"2-digit",timeZone:"UTC"}).replace(/\.?( de )?/g,m=>m.includes("de")?"/":"");
  const decimal=(v,d)=>v.toLocaleString("pt-BR",{maximumFractionDigits:d});
  function scale(lo,hi){
    if(lo===hi){const span=Math.max(100,Math.abs(lo)*.08);hi+=span;lo=lo===0?0:lo-span}
    const raw=(hi-lo)/4.6, magnitude=10**Math.floor(Math.log10(raw));
    const step=Math.max(1,([1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x*magnitude>=raw)||10)*magnitude);
    const min=Math.floor(lo/step)*step,max=Math.ceil(hi/step)*step;
    const ticks=Array.from({length:Math.round((max-min)/step)+1},(_,i)=>min+step*i);
    const base=Math.max(Math.abs(min),Math.abs(max));
    const [divisor,suffix]=base>=1e11?[1e11," bi"]:base>=1e8?[1e8," mi"]:base>=1e5?[1e5," mil"]:[100,""];
    const digits=Math.min(2,Math.max(0,Math.ceil(Math.log10(divisor/step))+1));
    const labels=ticks.map(n=>n===0?"0":decimal(n/divisor,digits)+suffix);
    if(new Set(labels).size<labels.length)ticks.forEach((n,i)=>labels[i]=decimal(n/100,2));
    return {min,max,ticks,labels};
  }
  function draw(el){
    const o=store.get(el);
    if(!o||!el.clientWidth||!el.clientHeight)return;
    const {data,bars,compare,trial,unit,mini}=o;
    const count=data.length,visible=el.clientWidth;
    const w=bars?Math.max(visible,count*17+70):visible;
    const h=el.clientHeight-(w>visible?14:0);
    const vals=bars?[0,...data.flatMap(r=>[r.rc,r.sp])]:data.flatMap(r=>compare?[r.bal,r.orig]:[r.bal]);
    const {min,max,ticks,labels}=scale(Math.min(...vals),Math.max(...vals));
    const left=mini?5:Math.max(...labels.map(s=>s.length))*6.4+13;
    const right=mini?6:bars?13:24,top=mini?7:12,bottom=h-(mini?7:30);
    const width=w-left-right;
    const y=n=>bottom-(n-min)*(bottom-top)/(max-min);
    const step=width/(bars?count:Math.max(1,count-1));
    const x=i=>count===1?left+width/2:left+step*(i+(bars?.5:0));
    const color=trial?"#8055d9":"#3169e8";
    const key=el.id+"Fill",fmt=d=>unit==="month"?month(d):short(d);
    const path=field=>data.map((d,i)=>(i?"L":"M")+x(i).toFixed(2)+","+y(d[field]).toFixed(2)).join("");
    let svg='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><linearGradient id="'+key+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="'+color+'" stop-opacity=".19"/><stop offset="1" stop-color="'+color+'" stop-opacity=".012"/></linearGradient></defs>';
    ticks.forEach((tick,i)=>{
      const zero=!bars&&!tick&&min<0&&max>0;
      const yy=y(tick);
      svg+='<path d="M'+left+' '+yy+'H'+(w-right)+'" stroke="'+(zero?"#c5898f":"#e9edf4")+'" '+(zero?'stroke-dasharray="4 4"':'')+'/>';
      if(!mini)svg+='<text x="'+(left-11)+'" y="'+(yy+4)+'" text-anchor="end">'+labels[i]+'</text>';
    });
    const limit=Math.max(1,Math.floor(width/(unit==="month"?62:53)));
    const take=Math.max(1,Math.ceil((count-1)/limit));
    const gap=unit==="month"?48:39;
    if(!mini)data.forEach((r,i)=>{
      if(i!==count-1&&(i%take||x(count-1)-x(i)<gap))return;
      svg+='<text x="'+Math.min(w-(unit==="month"?24:16),x(i))+'" y="'+(h-5)+'" text-anchor="middle">'+fmt(r.d)+'</text>';
    });
    if(bars){
      const bw=Math.max(2,Math.min(24,step*.326));
      data.forEach((d,i)=>{
        for(const [field,offset,fill] of [["rc",-bw-1.25,"#12ae86"],["sp",1.25,"#f16a73"]]){
          if(!d[field])continue;
          const bh=Math.max(1.6,bottom-y(d[field]));
          svg+='<rect x="'+(x(i)+offset)+'" y="'+(bottom-bh)+'" rx="'+Math.min(3,bh/2,bw/3)+'" width="'+bw+'" height="'+bh+'" fill="'+fill+'"/>';
        }
      });
    }else{
      if(count>1)svg+='<path d="'+path("bal")+'L'+x(count-1)+' '+bottom+'H'+left+'Z" fill="url(#'+key+')"/>';
      if(compare)svg+='<path d="'+path("orig")+'" fill="none" stroke="#91a0b6" stroke-dasharray="5 5" stroke-width="2"/>'+(count===1?'<circle cx="'+x(0)+'" cy="'+y(data[0].orig)+'" r="4" fill="#91a0b6"/>':"");
      svg+='<path d="'+path("bal")+'" stroke="'+color+'" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
      if(count<=21&&!mini)data.slice(0,-1).forEach((r,i)=>{svg+='<circle cx="'+x(i)+'" cy="'+y(r.bal)+'" r="2.7" stroke="'+color+'" stroke-width="1.8" fill="#fff"/>'});
      svg+='<circle cx="'+x(count-1)+'" cy="'+y(data.at(-1).bal)+'" r="6" stroke="white" stroke-width="2.5" fill="'+color+'"/>';
    }
    svg+='<g class="track" visibility="hidden"><line y1="'+top+'" y2="'+bottom+'" stroke="#7387a8" stroke-dasharray="3 3"/><circle fill="'+color+'" stroke="white" stroke-width="2" r="'+(bars?0:5)+'"/></g></svg>';
    el.innerHTML=svg+'<div class="chart-tip" role="status" hidden></div>';
    el.classList.toggle("wide-plot",w>visible);
    const track=el.querySelector(".track"),tip=el.querySelector(".chart-tip");
    const hide=()=>{tip.hidden=true;track.setAttribute("visibility","hidden")};
    let selected=count-1;
    function show(i,keyboard){
      selected=Math.min(count-1,Math.max(0,i));
      const row=data[selected],xx=x(selected);
      track.setAttribute("visibility","visible");track.setAttribute("transform","translate("+xx+",0)");
      track.lastChild.setAttribute("cy",bars?0:y(row.bal));
      if(keyboard&&(xx>el.scrollLeft+visible-8||xx<el.scrollLeft+10))el.scrollLeft=Math.max(0,xx-visible/2);
      const line=(label,v)=>'<span>'+label+' <b>'+money(v)+'</b></span>';
      tip.innerHTML='<strong>'+formatDate(row.d)+(row.to&&row.d!==row.to?" a "+formatDate(row.to):"")+'</strong>'+
       (bars?line("A receber",row.rc)+line("A pagar",row.sp)+line("Líquido",row.rc-row.sp):line(trial?"Com atraso":"Saldo",row.bal)+(compare?line(trial?"Atual":"Base",row.orig):"")+(!trial?line("A receber",row.rc)+line("A pagar",row.sp):""));
      tip.hidden=false;
      tip.style.left=Math.max(el.scrollLeft+3,Math.min(el.scrollLeft+visible-tip.offsetWidth-4,xx+(xx-el.scrollLeft>visible/2?-tip.offsetWidth-13:14)))+"px";
    }
    el.onpointermove=el.onpointerdown=e=>show(Math.round((e.clientX-el.getBoundingClientRect().left+el.scrollLeft-x(0))/step),false);
    el.onpointerleave=e=>{if(e.pointerType!=="touch")hide()};
    el.onblur=hide;el.onscroll=hide;
    el.onfocus=e=>{if(e.target.matches(":focus-visible"))show(selected,true)};
    el.onkeydown=e=>{
      if(e.key==="Escape")return hide();
      const i={ArrowLeft:selected-1,ArrowRight:selected+1,Home:0,End:count-1}[e.key];
      if(i!==undefined){e.preventDefault();show(i,true)}
    };
  }
  const resize=new ResizeObserver(entries=>entries.forEach(e=>draw(e.target)));
  function paint(el,options){
    if(!store.has(el))resize.observe(el);
    store.set(el,options);draw(el);
  }
  function vendors(a){
    if(!a.top)return '<div class="empty-chart">Sem pagamentos no período.</div>';
    const rows=a.vendors.slice(0,4);
    if(a.vendors.length>4)rows.push({name:"Outros",amount:a.payments-rows.reduce((s,p)=>s+p.amount,0),other:true});
    const colors=["#3068e6","#15b9ac","#f1ad48","#916fe7","#d8e1ee"];
    let offset=0,html="",legend="";
    rows.forEach((r,i)=>{
      const share=r.amount/a.payments,len=100*share,gap=rows.length>1?Math.min(.68,len/4):0;
      html+='<circle cx="60" cy="60" r="49" pathLength="100" fill="none" stroke="'+colors[i]+'" stroke-width="16" stroke-dasharray="'+(len-gap)+' '+(100-len+gap)+'" stroke-dashoffset="'+(-offset)+'" transform="rotate(-90 60 60)"/>';
      offset+=len;
      const decorate='<i style="background:'+colors[i]+'"></i><span>'+esc(r.name)+'</span><b>'+pct(share)+'</b>';
      const label=esc(r.name+" · "+money(r.amount));
      legend+='<button type="button" data-vendor="'+i+'" class="vendor-key" aria-label="'+label+'" title="'+label+'">'+decorate+'</button>';
    });
    return '<div class="vendor-wrap"><div class="donut"><svg viewBox="0 0 120 120" role="img" aria-label="Participação nos pagamentos">'+html+'</svg><div><strong>'+a.vendors.length+'</strong><small>'+(a.vendors.length===1?'fornecedor':'fornecedores')+'</small></div></div><div class="vendor-legend">'+legend+'</div></div><div class="vendor-footer" id="vendorFooter"></div>';
  }
  return {paint,vendors,pct};
})();
