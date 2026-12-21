(()=>{var da=class extends Error{code;constructor(e,o){super(o),this.name="DanfeError",this.code=e}},I=(a,e)=>a?Array.from(a.children).filter(o=>o.localName===e):[],c=(a,e)=>I(a,e)[0]??null,ja=(a,...e)=>{let o=a;for(let r of e)if(o=c(o,r),!o)return null;return o??null},s=(a,...e)=>ja(a,...e)?.textContent?.trim()??"";function Sr(a){if(typeof DOMParser>"u")throw new da("no-dom-parser","DOMParser is not available in this environment");let e=new DOMParser().parseFromString(a,"application/xml"),o=e.documentElement;if(!o||o.localName==="parsererror"||e.getElementsByTagName("parsererror").length>0)throw new da("invalid-xml","The XML could not be parsed");return e}function Ua(a){return{xLgr:s(a,"xLgr"),nro:s(a,"nro"),xCpl:s(a,"xCpl"),xBairro:s(a,"xBairro"),cMun:s(a,"cMun"),xMun:s(a,"xMun"),UF:s(a,"UF"),CEP:s(a,"CEP"),fone:s(a,"fone")}}var Ca=a=>s(a,"CNPJ")||s(a,"CPF")||s(a,"idEstrangeiro"),Pr=a=>s(a,"CNPJ")?"CNPJ":s(a,"CPF")?"CPF":s(a,"idEstrangeiro")?"idEstrangeiro":"";function br(a){let e=c(a,"prod"),o=c(a,"imposto"),r=c(o,"ICMS")?.children[0]??null,t=ja(o,"IPI","IPITrib"),i=s(r,"CST")||s(r,"CSOSN");return{nItem:a.getAttribute("nItem")??"",cProd:s(e,"cProd"),cEAN:s(e,"cEAN"),xProd:s(e,"xProd"),NCM:s(e,"NCM"),CFOP:s(e,"CFOP"),uCom:s(e,"uCom"),qCom:s(e,"qCom"),vUnCom:s(e,"vUnCom"),vProd:s(e,"vProd"),vDesc:s(e,"vDesc"),infAdProd:s(a,"infAdProd"),cst:i?s(r,"orig")+i:"",vBC:s(r,"vBC"),pICMS:s(r,"pICMS"),vICMS:s(r,"vICMS"),vBCST:s(r,"vBCST"),vICMSST:s(r,"vICMSST"),vIPI:s(t,"vIPI"),pIPI:s(t,"pIPI")}}function vr(a){let e=c(a,"ICMSTot"),o=c(a,"ISSQNtot");return{vBC:s(e,"vBC"),vICMS:s(e,"vICMS"),vICMSDeson:s(e,"vICMSDeson"),vFCP:s(e,"vFCP"),vBCST:s(e,"vBCST"),vST:s(e,"vST"),vFCPST:s(e,"vFCPST"),vProd:s(e,"vProd"),vFrete:s(e,"vFrete"),vSeg:s(e,"vSeg"),vDesc:s(e,"vDesc"),vIPI:s(e,"vIPI"),vOutro:s(e,"vOutro"),vNF:s(e,"vNF"),vTotTrib:s(e,"vTotTrib"),issqn:{vServ:s(o,"vServ"),vBC:s(o,"vBC"),vISS:s(o,"vISS")}}}function Ar(a){let e=c(a,"transporta"),o=c(a,"veicTransp");return{modFrete:s(a,"modFrete"),transporta:{doc:Ca(e),xNome:s(e,"xNome"),IE:s(e,"IE"),xEnder:s(e,"xEnder"),xMun:s(e,"xMun"),UF:s(e,"UF")},veic:{placa:s(o,"placa"),UF:s(o,"UF"),RNTC:s(o,"RNTC")||s(a,"RNTC")},volumes:I(a,"vol").map(r=>({qVol:s(r,"qVol"),esp:s(r,"esp"),marca:s(r,"marca"),nVol:s(r,"nVol"),pesoL:s(r,"pesoL"),pesoB:s(r,"pesoB")}))}}function Mr(a){let e=c(a,"fat");return{fat:e?{nFat:s(e,"nFat"),vOrig:s(e,"vOrig"),vDesc:s(e,"vDesc"),vLiq:s(e,"vLiq")}:null,duplicatas:I(a,"dup").map(o=>({nDup:s(o,"nDup"),dVenc:s(o,"dVenc"),vDup:s(o,"vDup")}))}}function Br(a){let e=I(a,"pag"),o=e.flatMap(r=>I(r,"detPag"));return{detPag:(o.length?o:e.filter(r=>c(r,"tPag"))).map(r=>({indPag:s(r,"indPag"),tPag:s(r,"tPag"),xPag:s(r,"xPag"),vPag:s(r,"vPag")})),vTroco:s(e[0],"vTroco")}}function Ke(a){let e=c(a,"infProt");return e?{nProt:s(e,"nProt"),dhRecbto:s(e,"dhRecbto"),cStat:s(e,"cStat"),tpAmb:s(e,"tpAmb"),xMsg:s(e,"xMsg")}:null}function Fr(a){let e=a.documentElement,o,r=null;e.localName==="nfeProc"?(o=c(e,"NFe"),r=c(e,"protNFe")):e.localName==="NFe"&&(o=e);let t=c(o,"infNFe");if(!o||!t)throw new da("unsupported-document",`Expected an NF-e (nfeProc/NFe), got <${e.localName}>`);let i=c(t,"ide"),n=c(t,"emit"),l=c(t,"dest"),d=c(t,"infAdic"),u=c(t,"entrega"),f=c(o,"infNFeSupl"),C=(t.getAttribute("Id")??"").replace(/^NFe/,"")||s(r,"infProt","chNFe"),x=s(i,"dSaiEnt"),b=s(i,"hSaiEnt");return{chave:C,versao:t.getAttribute("versao")??"",ide:{cUF:s(i,"cUF"),natOp:s(i,"natOp"),mod:s(i,"mod"),serie:s(i,"serie"),nNF:s(i,"nNF"),dhEmi:s(i,"dhEmi")||s(i,"dEmi"),dhSaiEnt:s(i,"dhSaiEnt")||(x&&b?`${x}T${b}`:x),tpNF:s(i,"tpNF"),tpEmis:s(i,"tpEmis"),tpAmb:s(i,"tpAmb"),dhCont:s(i,"dhCont")},emit:{doc:Ca(n),xNome:s(n,"xNome"),xFant:s(n,"xFant"),ender:Ua(c(n,"enderEmit")),IE:s(n,"IE"),IEST:s(n,"IEST"),IM:s(n,"IM")},dest:l?{doc:Ca(l),docTipo:Pr(l),xNome:s(l,"xNome"),ender:Ua(c(l,"enderDest")),IE:s(l,"IE")}:null,entrega:u?{...Ua(u),doc:Ca(u),xNome:s(u,"xNome")}:null,itens:I(t,"det").map(br),total:vr(c(t,"total")),transp:Ar(c(t,"transp")),cobr:Mr(c(t,"cobr")),pag:Br(t),infAdic:{infAdFisco:s(d,"infAdFisco"),infCpl:s(d,"infCpl"),obsCont:I(d,"obsCont").map(v=>({xCampo:v.getAttribute("xCampo")??"",xTexto:s(v,"xTexto")}))},supl:{qrCode:s(f,"qrCode"),urlChave:s(f,"urlChave")},prot:Ke(r)}}function Tr(a){return{...Ua(a),xPais:s(a,"xPais")}}function qa(a,e){return a?{doc:Ca(a),IE:s(a,"IE"),xNome:s(a,"xNome"),xFant:s(a,"xFant"),fone:s(a,"fone")||s(a,e,"fone"),ISUF:s(a,"ISUF"),ender:Tr(c(a,e))}:null}function Ir(a){let e=c(a,"ICMS")?.children[0]??null,o=e?.localName??"",r=s(e,"vICMS")||s(e,"vICMSSTRet")||s(e,"vICMSOutraUF");return{kind:o,CST:s(e,"CST"),vBC:s(e,"vBC")||s(e,"vBCSTRet")||s(e,"vBCOutraUF"),pICMS:s(e,"pICMS")||s(e,"pICMSSTRet")||s(e,"pICMSOutraUF"),vICMS:r,pRedBC:s(e,"pRedBC")||s(e,"pRedBCOutraUF"),vCred:s(e,"vCred"),vICMSDeson:s(e,"vICMSDeson"),cBenef:s(e,"cBenef"),icmsProprio:(o==="ICMS00"||o==="ICMS20"||o==="ICMS90")&&s(e,"vICMS")!=="",icmsST:o==="ICMS60"&&s(e,"vICMSSTRet")!==""}}function wr(a){let e=c(a,"ICMSUFFim");return e?{vBCUFFim:s(e,"vBCUFFim"),pFCPUFFim:s(e,"pFCPUFFim"),pICMSUFFim:s(e,"pICMSUFFim"),pICMSInter:s(e,"pICMSInter"),vFCPUFFim:s(e,"vFCPUFFim"),vICMSUFFim:s(e,"vICMSUFFim"),vICMSUFIni:s(e,"vICMSUFIni")}:null}function Rr(a){let e=c(a,"infTribFed");return e?{vPIS:s(e,"vPIS"),vCOFINS:s(e,"vCOFINS"),vIR:s(e,"vIR"),vINSS:s(e,"vINSS"),vCSLL:s(e,"vCSLL")}:null}function Nr(a){if(!a)return[];let e=[];for(let o of Array.from(a.children))switch(o.localName){case"infNFe":e.push({kind:"NFe",chave:s(o,"chave"),PIN:s(o,"PIN"),dPrev:s(o,"dPrev")});break;case"infNF":e.push({kind:"NF",mod:s(o,"mod"),serie:s(o,"serie"),nDoc:s(o,"nDoc"),dEmi:s(o,"dEmi"),vNF:s(o,"vNF")});break;case"infOutros":e.push({kind:"Outros",tpDoc:s(o,"tpDoc"),descOutros:s(o,"descOutros"),nDoc:s(o,"nDoc"),dEmi:s(o,"dEmi"),vDocFisc:s(o,"vDocFisc")});break;case"infDCe":e.push({kind:"DCe",chave:s(o,"chave")||s(o,"chDCe")});break}return e}function Dr(a){let e=[];for(let o of I(a,"emiDocAnt")){let r=Ca(o),t=s(o,"xNome");for(let i of I(o,"idDocAnt")){for(let n of I(i,"idDocAntEle"))e.push({emiDoc:r,emiNome:t,chCTe:s(n,"chCTe")||s(n,"chave"),tpDoc:"",serie:"",nDoc:""});for(let n of I(i,"idDocAntPap"))e.push({emiDoc:r,emiNome:t,chCTe:"",tpDoc:s(n,"tpDoc"),serie:s(n,"serie"),nDoc:s(n,"nDoc")})}}return e}function Lr(a){let e=c(a,"rodo");if(e)return{kind:"rodo",RNTRC:s(e,"RNTRC"),occ:I(e,"occ").map(d=>({serie:s(d,"serie"),nOcc:s(d,"nOcc"),dEmi:s(d,"dEmi"),CNPJ:s(d,"emiOcc","CNPJ"),IE:s(d,"emiOcc","IE"),UF:s(d,"emiOcc","UF")}))};let o=c(a,"rodoOS");if(o){let d=c(o,"veic"),u=c(d,"prop"),f=c(o,"infFretamento");return{kind:"rodoOS",TAF:s(o,"TAF"),NroRegEstadual:s(o,"NroRegEstadual"),veic:d?{placa:s(d,"placa"),RENAVAM:s(d,"RENAVAM"),UF:s(d,"UF"),prop:u?{doc:Ca(u),TAF:s(u,"TAF"),NroRegEstadual:s(u,"NroRegEstadual"),xNome:s(u,"xNome"),IE:s(u,"IE"),UF:s(u,"UF"),tpProp:s(u,"tpProp")}:null}:null,tpFretamento:s(f,"tpFretamento"),dhViagem:s(f,"dhViagem")}}let r=c(a,"aereo");if(r){let d=c(r,"natCarga"),u=c(r,"tarifa");return{kind:"aereo",nMinu:s(r,"nMinu"),nOCA:s(r,"nOCA"),dPrevAereo:s(r,"dPrevAereo"),xDime:s(d,"xDime"),cInfManu:I(d,"cInfManu").map(f=>f.textContent?.trim()??"").filter(Boolean),CL:s(u,"CL"),cTar:s(u,"cTar"),vTar:s(u,"vTar"),peri:I(r,"peri").map(f=>({nONU:s(f,"nONU"),qTotEmb:s(f,"qTotEmb"),qTotProd:s(f,"infTotAP","qTotProd"),uniAP:s(f,"infTotAP","uniAP")}))}}let t=c(a,"aquav");if(t)return{kind:"aquav",vPrest:s(t,"vPrest"),vAFRMM:s(t,"vAFRMM"),xNavio:s(t,"xNavio"),balsas:I(t,"balsa").map(d=>s(d,"xBalsa")).filter(Boolean),nViag:s(t,"nViag"),direc:s(t,"direc"),irin:s(t,"irin"),tpNav:s(t,"tpNav"),detCont:I(t,"detCont").map(d=>{let u=c(d,"infDoc");return{nCont:s(d,"nCont"),lacres:I(d,"lacre").map(f=>s(f,"nLacre")).filter(Boolean),nfes:I(u,"infNFe").map(f=>s(f,"chave")).filter(Boolean),nfs:I(u,"infNF").map(f=>({serie:s(f,"serie"),nDoc:s(f,"nDoc")}))}})};let i=c(a,"ferrov");if(i){let d=c(i,"trafMut");return{kind:"ferrov",tpTraf:s(i,"tpTraf"),fluxo:s(i,"fluxo"),respFat:s(d,"respFat"),ferrEmi:s(d,"ferrEmi"),vFrete:s(d,"vFrete")||s(i,"vFrete"),chCTeFerroOrigem:s(d,"chCTeFerroOrigem"),ferroEnv:I(d,"ferroEnv").map(u=>({CNPJ:s(u,"CNPJ"),cInt:s(u,"cInt"),IE:s(u,"IE"),xNome:s(u,"xNome")}))}}let n=c(a,"duto");if(n)return{kind:"duto",vTar:s(n,"vTar"),dIni:s(n,"dIni"),dFim:s(n,"dFim")};let l=c(a,"multimodal");if(l){let d=c(l,"seg");return{kind:"multimodal",COTM:s(l,"COTM"),indNegociavel:s(l,"indNegociavel"),seg:d?{respSeg:"",xSeg:s(d,"infSeg","xSeg"),CNPJ:s(d,"infSeg","CNPJ"),nApol:s(d,"nApol"),nAver:s(d,"nAver")}:null}}return null}function Er(a){let e=c(a,"fat");return{fat:e?{nFat:s(e,"nFat"),vOrig:s(e,"vOrig"),vDesc:s(e,"vDesc"),vLiq:s(e,"vLiq")}:null,duplicatas:I(a,"dup").map(o=>({nDup:s(o,"nDup"),dVenc:s(o,"dVenc"),vDup:s(o,"vDup")}))}}function Or(a){let e=a.documentElement,o=null,r=null,t="cte";switch(e.localName){case"cteProc":o=c(e,"CTe"),r=c(e,"protCTe"),t="cte";break;case"CTe":o=e,t="cte";break;case"cteOSProc":o=c(e,"CTeOS"),r=c(e,"protCTe"),t="cteOS";break;case"CTeOS":o=e,t="cteOS";break;case"cteSimpProc":o=c(e,"CTeSimp"),r=c(e,"protCTe"),t="cteSimp";break;case"CTeSimp":o=e,t="cteSimp";break;default:throw new da("unsupported-document",`Expected a CT-e (cteProc/CTe, cteOSProc/CTeOS or cteSimpProc/CTeSimp), got <${e.localName}>`)}let i=c(o,"infCte")??c(o,"infCTe");if(!o||!i)throw new da("unsupported-document",`Expected a CT-e (cteProc/CTe, cteOSProc/CTeOS or cteSimpProc/CTeSimp), got <${e.localName}>`);let n=c(i,"ide"),l=s(n,"mod");l==="67"&&(t="cteOS");let d=c(i,"compl"),u=c(d,"fluxo"),f=c(i,"emit"),C=qa(c(i,"rem"),"enderReme"),x=qa(c(i,"exped"),"enderExped"),b=qa(c(i,"receb"),"enderReceb"),v=qa(c(i,"dest"),"enderDest"),w=c(n,"toma3")??c(n,"toma03"),T=c(n,"toma4"),R=c(i,"toma"),k=s(w,"toma")||s(T,"toma")||s(R,"toma"),sa=null;R?sa=qa(R,"enderToma"):T?(sa=qa(T,"enderToma"),k||(k="4")):k&&(sa={0:C,1:x,2:b,3:v}[k]??null);let na=c(i,"imp"),z=c(i,"infCTeNorm"),Ra=t==="cteSimp"?I(i,"det").map(F=>({nItem:F.getAttribute("nItem")??"",xMunIni:s(F,"xMunIni"),xMunFim:s(F,"xMunFim"),vPrest:s(F,"vPrest"),vRec:s(F,"vRec"),nfes:I(F,"infNFe").map(ra=>s(ra,"chNFe")||s(ra,"chave")).filter(Boolean),docsAnt:I(F,"infDocAnt").map(ra=>s(ra,"chCTe")).filter(Boolean)})):[],oa=c(i,"vPrest"),Ka=c(i,"total"),Wa=I(oa,"Comp").map(F=>({xNome:s(F,"xNome"),vComp:s(F,"vComp")}));t==="cteSimp"&&Wa.length===0&&(Wa=I(i,"det").flatMap(F=>I(F,"Comp").map(ra=>({xNome:s(ra,"xNome"),vComp:s(ra,"vComp")}))));let _=c(z,"infCarga")??c(i,"infCarga"),Ya=c(z,"infServico"),de=c(z,"infModal")??c(i,"infModal"),ha=c(z,"infCteSub")??c(i,"infCteSub"),Za=c(z,"cobr")??c(i,"cobr"),ue=t==="cteSimp"?Ra.flatMap(F=>F.nfes.map(ra=>({kind:"NFe",chave:ra,PIN:"",dPrev:""}))):Nr(c(z,"infDoc")),ca=t==="cteSimp"?Ra.flatMap(F=>F.docsAnt.map(ra=>({emiDoc:"",emiNome:"",chCTe:ra,tpDoc:"",serie:"",nDoc:""}))):Dr(c(z,"docAnt")),Le=I(z,"infDocRef").map(F=>({nDoc:s(F,"nDoc"),serie:s(F,"serie"),subserie:s(F,"subserie"),dEmi:s(F,"dEmi"),vDoc:s(F,"vDoc"),chBPe:s(F,"chBPe")})),Ee=I(z,"seg").map(F=>({respSeg:s(F,"respSeg"),xSeg:s(F,"xSeg"),CNPJ:s(F,"CNPJ"),nApol:s(F,"nApol"),nAver:s(F,"nAver")})),Oe=(i.getAttribute("Id")??"").replace(/^CTe/,"")||s(r,"infProt","chCTe");return{kind:t,chave:Oe,versao:i.getAttribute("versao")??"",ide:{cUF:s(n,"cUF"),CFOP:s(n,"CFOP"),natOp:s(n,"natOp"),mod:l,serie:s(n,"serie"),nCT:s(n,"nCT"),dhEmi:s(n,"dhEmi"),tpImp:s(n,"tpImp"),tpEmis:s(n,"tpEmis"),tpAmb:s(n,"tpAmb"),tpCTe:s(n,"tpCTe"),indGlobalizado:s(n,"indGlobalizado"),modal:s(n,"modal"),tpServ:s(n,"tpServ"),cMunIni:s(n,"cMunIni"),xMunIni:s(n,"xMunIni"),UFIni:s(n,"UFIni"),cMunFim:s(n,"cMunFim"),xMunFim:s(n,"xMunFim"),UFFim:s(n,"UFFim"),retira:s(n,"retira"),xDetRetira:s(n,"xDetRetira"),indIEToma:s(n,"indIEToma")||s(R,"indIEToma"),tomaTipo:k,percurso:I(n,"infPercurso").map(F=>s(F,"UFPer")).filter(Boolean),dhCont:s(n,"dhCont"),xJust:s(n,"xJust")},compl:{xCaracAd:s(d,"xCaracAd"),xCaracSer:s(d,"xCaracSer"),xEmi:s(d,"xEmi"),fluxo:{xOrig:s(u,"xOrig"),xPass:I(u,"pass").map(F=>s(F,"xPass")).filter(Boolean),xDest:s(u,"xDest"),xRota:s(u,"xRota")},xObs:s(d,"xObs"),obsCont:I(d,"ObsCont").map(F=>({xCampo:F.getAttribute("xCampo")??"",xTexto:s(F,"xTexto")})),obsFisco:I(d,"ObsFisco").map(F=>({xCampo:F.getAttribute("xCampo")??"",xTexto:s(F,"xTexto")}))},emit:{doc:Ca(f),xNome:s(f,"xNome"),xFant:s(f,"xFant"),ender:Ua(c(f,"enderEmit")),IE:s(f,"IE"),IEST:s(f,"IEST"),IM:"",CRT:s(f,"CRT")},rem:C,exped:x,receb:b,dest:v,toma:sa,vPrest:{vTPrest:s(oa,"vTPrest")||s(Ka,"vTPrest"),vRec:s(oa,"vRec")||s(Ka,"vTRec"),comp:Wa},imp:{icms:Ir(na),vTotTrib:s(na,"vTotTrib"),infAdFisco:s(na,"infAdFisco"),vTotDFe:s(na,"vTotDFe")||s(Ka,"vTotDFe"),icmsUFFim:wr(na),tribFed:Rr(na)},carga:_?{vCarga:s(_,"vCarga"),proPred:s(_,"proPred"),xOutCat:s(_,"xOutCat"),vCargaAverb:s(_,"vCargaAverb"),quantidades:I(_,"infQ").map(F=>({cUnid:s(F,"cUnid"),tpMed:s(F,"tpMed"),qCarga:s(F,"qCarga")}))}:null,servico:Ya?{xDescServ:s(Ya,"xDescServ"),qCarga:s(Ya,"infQ","qCarga")}:null,docs:ue,docsAnt:ca,docsRefOS:Le,gtves:I(z,"infGTVe").map(F=>s(F,"chCTe")).filter(Boolean),cteComp:I(i,"infCteComp").map(F=>s(F,"chCTe")||s(F,"chave")).filter(Boolean),cteSub:ha?{chCte:s(ha,"chCte"),refCTeCanc:s(ha,"refCTeCanc"),indAlteraToma:s(ha,"indAlteraToma")}:null,cteMultimodalVinc:I(ja(z,"infServVinc"),"infCTeMultimodal").map(F=>s(F,"chCTeMultimodal")).filter(Boolean),globalizadoObs:s(z,"infGlobalizado","xObs"),seguros:Ee,veicNovos:I(z,"veicNovos").map(F=>({chassi:s(F,"chassi"),cCor:s(F,"cCor"),xCor:s(F,"xCor"),cMod:s(F,"cMod"),vUnit:s(F,"vUnit"),vFrete:s(F,"vFrete")})),cobr:Er(Za),modal:Lr(de),simpDets:Ra,qrCod:s(o,"infCTeSupl","qrCodCTe"),prot:Ke(r)}}var qe=["212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212","112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131","311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321","112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121","313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111","314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114","122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212","124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113","114311","411113","411311","113141","114131","311141","411131","211412","211214","211232"],qr="2331112",qo=105,zr=101,kr=99;function Gr(a){let e=qo;return a.forEach((o,r)=>{e+=(r+1)*o}),e%103}function Vr(a){if(!/^[0-9A-Z]$/.test(a))throw new Error("CODE-128 data must be digits and upper-case letters");return a.charCodeAt(0)-32}function Ur(a){let e=[],o=!0,r=0;for(;r<a.length;){let n=/^\d*/.exec(a.slice(r))[0].length;o?n>=2?(e.push(Number(a.slice(r,r+2))),r+=2):(e.push(zr),o=!1):n>=2&&n%2===0?(e.push(kr),o=!0):(e.push(Vr(a.charAt(r))),r+=1)}let t=Gr(e),i=[qe[qo],...e.map(n=>qe[n]),qe[t],qr];return{values:e,check:t,widths:i.join("").split("").map(Number)}}function ae(a,e){let{widths:o}=Ur(a),r=e.quietModules??10,t=o.reduce((u,f)=>u+f,0),i=r,n="";o.forEach((u,f)=>{f%2===0&&(n+=`M${i} 0h${u}v1h-${u}z`),i+=u});let l=t+r*2,d=e.label?` role="img" aria-label="${e.label}"`:"";return`<svg xmlns="http://www.w3.org/2000/svg" class="barcode" viewBox="0 0 ${l} 1" preserveAspectRatio="none" shape-rendering="crispEdges" style="width:${e.widthCm}cm;height:${e.heightCm}cm"${d}><path d="${n}" fill="#000"/></svg>`}var Jr={"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};function h(a){return a.replace(/[&<>"']/g,e=>Jr[e])}var te=a=>a.replace(/\D/g,""),We=a=>a.replace(/[^0-9A-Za-z]/g,"").toUpperCase();function zo(a){let e=We(a);return e.length!==14?a:`${e.slice(0,2)}.${e.slice(2,5)}.${e.slice(5,8)}/${e.slice(8,12)}-${e.slice(12)}`}function Ye(a){let e=te(a);return e.length!==11?a:`${e.slice(0,3)}.${e.slice(3,6)}.${e.slice(6,9)}-${e.slice(9)}`}function V(a){let e=We(a);return/^\d{11}$/.test(e)?Ye(e):zo(e)}function ie(a){let e=te(a);return e.length===8?`${e.slice(0,5)}-${e.slice(5)}`:a}function se(a){let e=te(a);return e.length===10?`(${e.slice(0,2)}) ${e.slice(2,6)}-${e.slice(6)}`:e.length===11?`(${e.slice(0,2)}) ${e.slice(2,7)}-${e.slice(7)}`:e.length===8||e.length===9?`${e.slice(0,e.length-4)}-${e.slice(-4)}`:a}function Aa(a){return We(a).replace(/(.{4})(?=.)/g,"$1 ")}function Be(a){let e=te(a).padStart(9,"0");return`${e.slice(0,3)}.${e.slice(3,6)}.${e.slice(6,9)}`}function Fe(a){return te(a).padStart(3,"0")}function ma(a,e=2){if(a===void 0||a.trim()==="")return"";let o=Number(a);return Number.isFinite(o)?o.toLocaleString("pt-BR",{minimumFractionDigits:e,maximumFractionDigits:e}):a}function L(a){return ma(a===void 0||a.trim()===""?"0":a,2)}function N(a){return`R$ ${L(a)}`}function y(a){if(!a)return{date:"",time:""};let e=/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(a.trim());if(!e)return{date:a,time:""};let o=e[4]?`${e[4]}:${e[5]}:${e[6]??"00"}`:"";return{date:`${e[3]}/${e[2]}/${e[1]}`,time:o}}function yr(a){if(!a||a.trim()==="")return"";let e=Number(a);return Number.isFinite(e)?e.toLocaleString("pt-BR",{maximumFractionDigits:0}):a}function jr(a){let e=2,o=0;for(let t=a.length-1;t>=0;t--)o+=(a.charCodeAt(t)-48)*e,e=e===9?2:e+1;let r=o%11;return r<2?0:11-r}var Hr={RO:"11",AC:"12",AM:"13",RR:"14",PA:"15",AP:"16",TO:"17",MA:"21",PI:"22",CE:"23",RN:"24",PB:"25",PE:"26",AL:"27",SE:"28",BA:"29",MG:"31",ES:"32",RJ:"33",SP:"35",PR:"41",SC:"42",RS:"43",MS:"50",MT:"51",GO:"52",DF:"53"};function be(a){return Hr[a.toUpperCase()]}function ko(a){let e=Math.round(Number(a.vNF)*100),o=a.cUF.padStart(2,"0").slice(-2)+a.tpEmis.slice(0,1)+a.doc.replace(/[^0-9A-Za-z]/g,"").toUpperCase().padStart(14,"0").slice(-14)+String(Math.max(0,e)).padStart(14,"0").slice(-14)+(a.icmsProprio?"1":"2")+(a.icmsST?"1":"2")+String(a.day).padStart(2,"0").slice(-2);return o+String(jr(o))}var Ze=[[10,1,16,0,0],[16,1,28,0,0],[26,1,44,0,0],[18,2,32,0,0],[24,2,43,0,0],[16,4,27,0,0],[18,4,31,0,0],[22,2,38,2,39],[22,3,36,2,37],[26,4,43,1,44],[30,1,50,4,51],[22,6,36,2,37],[22,8,37,1,38],[24,4,40,5,41],[24,5,41,5,42],[28,7,45,3,46],[28,10,46,1,47],[26,9,43,4,44],[26,3,44,11,45],[26,3,41,13,42],[26,17,42,0,0],[28,17,46,0,0],[28,4,47,14,48],[28,6,45,14,46],[28,8,47,13,48],[28,19,46,4,47],[28,22,45,3,46],[28,3,45,23,46],[28,21,45,7,46],[28,19,47,10,48],[28,2,46,29,47],[28,10,46,23,47],[28,14,46,21,47],[28,14,46,23,47],[28,12,47,26,48],[28,6,47,34,48],[28,29,46,14,47],[28,13,46,32,47],[28,40,47,7,48],[28,18,47,31,48]],Qr=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],vo=Ze.length,Xr=0,Go=a=>{let[,e,o,r,t]=Ze[a-1];return e*o+r*t};function Ue(a,e){let o=0;for(let r=7;r>=0;r--)o=o<<1^(o>>>7)*285,o^=(e>>>r&1)*a;return o}function Kr(a){let e=new Array(a).fill(0);e[a-1]=1;let o=1;for(let r=0;r<a;r++){for(let t=0;t<a;t++)e[t]=Ue(e[t],o),t+1<a&&(e[t]=e[t]^e[t+1]);o=Ue(o,2)}return e}function Wr(a,e){let o=new Array(e.length).fill(0);for(let r of a){let t=r^o.shift();o.push(0),e.forEach((i,n)=>{o[n]=o[n]^Ue(i,t)})}return o}function Yr(a){return Array.from(new TextEncoder().encode(a))}function Zr(a){for(let e=1;e<=vo;e++)if(4+(e<10?8:16)+a*8<=Go(e)*8)return e;throw new da("qr-too-long",`QR Code content of ${a} bytes does not fit in version ${vo}-M`)}function $r(a,e){let o=[],r=(i,n)=>{for(let l=n-1;l>=0;l--)o.push(i>>>l&1)};r(4,4),r(a.length,e<10?8:16);for(let i of a)r(i,8);let t=Go(e)*8;for(r(0,Math.min(4,t-o.length));o.length%8!==0;)o.push(0);for(let i=236;o.length<t;i^=253)r(i,8);return o}function _r(a){let e=[];for(let o=0;o<a.length;o+=8){let r=0;for(let t=0;t<8;t++)r=r<<1|a[o+t];e.push(r)}return e}function at(a,e){let[o,r,t,i,n]=Ze[e-1],l=Kr(o),d=[],u=0;for(let x=0;x<r+i;x++){let b=x<r?t:n,v=a.slice(u,u+b);u+=b,d.push({data:v,ec:Wr(v,l)})}let f=[],C=Math.max(t,n);for(let x=0;x<C;x++)for(let b of d)x<b.data.length&&f.push(b.data[x]);for(let x=0;x<o;x++)for(let b of d)f.push(b.ec[x]);return f}var Je=class{constructor(e){this.version=e,this.size=17+4*e,this.dark=Array.from({length:this.size},()=>new Array(this.size).fill(!1)),this.fn=Array.from({length:this.size},()=>new Array(this.size).fill(!1)),this.drawFunctionPatterns()}version;size;dark;fn;setFn(e,o,r){this.dark[o][e]=r,this.fn[o][e]=!0}drawFunctionPatterns(){let{size:e}=this;for(let t=0;t<e;t++)this.setFn(6,t,t%2===0),this.setFn(t,6,t%2===0);this.drawFinder(3,3),this.drawFinder(e-4,3),this.drawFinder(3,e-4);let o=Qr[this.version-1],r=o.length;for(let t=0;t<r;t++)for(let i=0;i<r;i++)t===0&&i===0||t===0&&i===r-1||t===r-1&&i===0||this.drawAlignment(o[t],o[i]);this.drawFormat(0),this.drawVersion()}drawFinder(e,o){for(let r=-4;r<=4;r++)for(let t=-4;t<=4;t++){let i=e+t,n=o+r;if(i<0||n<0||i>=this.size||n>=this.size)continue;let l=Math.max(Math.abs(t),Math.abs(r));this.setFn(i,n,l!==2&&l!==4)}}drawAlignment(e,o){for(let r=-2;r<=2;r++)for(let t=-2;t<=2;t++)this.setFn(e+t,o+r,Math.max(Math.abs(t),Math.abs(r))!==1)}drawFormat(e){let o=Xr<<3|e,r=o;for(let l=0;l<10;l++)r=r<<1^(r>>>9)*1335;let t=(o<<10|r)^21522,i=l=>(t>>>l&1)!==0,{size:n}=this;for(let l=0;l<=5;l++)this.setFn(8,l,i(l));this.setFn(8,7,i(6)),this.setFn(8,8,i(7)),this.setFn(7,8,i(8));for(let l=9;l<15;l++)this.setFn(14-l,8,i(l));for(let l=0;l<8;l++)this.setFn(n-1-l,8,i(l));for(let l=8;l<15;l++)this.setFn(8,n-15+l,i(l));this.setFn(8,n-8,!0)}drawVersion(){if(this.version<7)return;let e=this.version;for(let r=0;r<12;r++)e=e<<1^(e>>>11)*7973;let o=this.version<<12|e;for(let r=0;r<18;r++){let t=(o>>>r&1)!==0,i=this.size-11+r%3,n=Math.floor(r/3);this.setFn(i,n,t),this.setFn(n,i,t)}}drawCodewords(e){let{size:o}=this,r=0;for(let t=o-1;t>=1;t-=2){t===6&&(t=5);for(let i=0;i<o;i++)for(let n=0;n<2;n++){let l=t-n,d=(t+1&2)===0?o-1-i:i;!this.fn[d][l]&&r<e.length*8&&(this.dark[d][l]=(e[r>>>3]>>>7-(r&7)&1)!==0,r++)}}}applyMask(e){for(let o=0;o<this.size;o++)for(let r=0;r<this.size;r++){let t;switch(e){case 0:t=(r+o)%2===0;break;case 1:t=o%2===0;break;case 2:t=r%3===0;break;case 3:t=(r+o)%3===0;break;case 4:t=(Math.floor(r/3)+Math.floor(o/2))%2===0;break;case 5:t=r*o%2+r*o%3===0;break;case 6:t=(r*o%2+r*o%3)%2===0;break;default:t=((r+o)%2+r*o%3)%2===0}if(t&&!this.fn[o][r]){let i=this.dark[o];i[r]=!i[r]}}}penalty(){let{size:e,dark:o}=this,r=(d,u)=>o[u][d],t=0,i=d=>{let u=1;for(let f=1;f<e;f++)d(f)===d(f-1)?u++:(u>=5&&(t+=3+(u-5)),u=1);u>=5&&(t+=3+(u-5));for(let f=0;f+11<=e;f++){let C=[1,0,1,1,1,0,1,0,0,0,0],x=!0,b=!0;for(let v=0;v<11;v++){let w=d(f+v)?1:0;w!==C[v]&&(x=!1),w!==C[10-v]&&(b=!1)}x&&(t+=40),b&&(t+=40)}};for(let d=0;d<e;d++)i(u=>r(u,d));for(let d=0;d<e;d++)i(u=>r(d,u));for(let d=0;d+1<e;d++)for(let u=0;u+1<e;u++){let f=r(u,d);f===r(u+1,d)&&f===r(u,d+1)&&f===r(u+1,d+1)&&(t+=3)}let n=0;for(let d of o)for(let u of d)u&&n++;let l=e*e;return t+=(Math.ceil(Math.abs(n*20-l*10)/l)-1)*10,t}};function Vo(a){let e=Yr(a),o=Zr(e.length),r=at(_r($r(e,o)),o),t=new Je(o);t.drawCodewords(r);let i=0,n=1/0;for(let l=0;l<8;l++){t.applyMask(l),t.drawFormat(l);let d=t.penalty();d<n&&(i=l,n=d),t.applyMask(l)}return t.applyMask(i),t.drawFormat(i),t.dark}function $e(a,e){return Uo(Vo(a),e)}function Uo(a,e){let o=e.quietModules??4,r=a.length,t="";for(let l=0;l<r;l++){let d=a[l];for(let u=0;u<r;u++){if(!d[u])continue;let f=1;for(;u+f<r&&d[u+f];)f++;t+=`M${u+o} ${l+o}h${f}v1h-${f}z`,u+=f-1}}let i=r+o*2,n=e.label?` role="img" aria-label="${e.label}"`:"";return`<svg xmlns="http://www.w3.org/2000/svg" class="qr" viewBox="0 0 ${i} ${i}" shape-rendering="crispEdges" style="width:${e.sizeCm}cm;height:${e.sizeCm}cm"${n}><path d="${t}" fill="#000"/></svg>`}var Te=2.54/72,et=1.05,ot=1.06,rt=new Set("IJ"),tt=new Set("MW"),it=new Set("ijlft"),st=new Set("mw"),nt=new Set(".,:;'|!`\xB4");function lt(a){if(a>="0"&&a<="9")return .5;if(a===" ")return .25;if(nt.has(a))return .28;if("()[]-/\\".includes(a))return .34;if(a==="%")return .84;if(a==="&"||a==="@")return .8;let e=a.toUpperCase();return e!==a.toLowerCase()||/[À-ÿ]/.test(a)?a===e?rt.has(a)?.4:tt.has(a)?.94:.72:it.has(a)?.3:st.has(a)?.78:.5:.55}function Ha(a,e,o=!1,r="times"){let t=0;for(let i of a)t+=r==="courier"?.6:lt(i);return t*e*Te*et*(o&&r==="times"?ot:1)}function dt(a){return a.split(/\r?\n|\|/).map(e=>e.trim())}function U(a,e,o,r=!1,t="times"){let i=[],n=l=>Ha(l,o,r,t);for(let l of dt(a)){if(l===""){i.push("");continue}let d="";for(let u of l.split(/\s+/)){let f=u,C=d?`${d} ${f}`:f;if(n(C)<=e){d=C;continue}for(d&&(i.push(d),d="");n(f)>e&&f.length>1;){let x=f.length-1;for(;x>1&&n(f.slice(0,x))>e;)x--;i.push(f.slice(0,x)),f=f.slice(x)}d=f}d&&i.push(d)}return i}function D(a,e,o,r,t=!1,i="times"){for(let n=o;n>r;n-=.5)if(Ha(a,n,t,i)<=e)return n;return r}var ia=a=>`${Math.round(a*1e3)/1e3}cm`,Da=a=>a-.2;function S(a,e,o,r,t=""){return`<div class="b ${e}" style="--l:${ia(a.l)};--t:${ia(a.t+r.dy)};--w:${ia(a.w)};--h:${ia(a.h)}${t}">${o}</div>`}function Fa(a,e,o){return S(a,"nb ttl",h(e),o)}function p(a,e,o,r,t={}){let i=D(o,Da(a.w),t.maxPt??10,t.minPt??7,t.bold,r.font),n=D(e.toUpperCase(),Da(a.w),6,5,!1,r.font),l=[t.bold?"bold":"",t.align==="right"?"r":t.align==="center"?"c":""].join(" ");return S(a,"f",`<div class="l" style="font-size:${n}pt">${h(e)}</div><div class="v ${l}" style="font-size:${i}pt">${h(o)}</div>`,r)}var A=(a,e,o,r)=>({l:a,t:e,w:o,h:r}),Na={recebemos:A(.25,.42,16.1,.85),nfe:A(16.35,.42,4.5,1.7),data:A(.25,1.27,4.1,.85),assinatura:A(4.35,1.27,12,.85),cutY:2.33},K={emitente:A(.25,2.54,10,3.92),danfe:A(10.25,2.54,2.54,3.92),barcode:A(12.79,2.54,8,1.48),chave:A(12.79,4.02,8,.85),campo1:A(12.79,4.98,8,1.48),campo2:A(12.79,6.46,8,.85),natureza:A(.25,6.46,12.54,.85),ie:A(.25,7.31,6.86,.85),iest:A(7.11,7.31,6.86,.85),cnpj:A(13.97,7.31,6.86,.85),end:8.16},ve=.42,ta={title:A(.25,8.16,3.3,.42),nome:A(.25,8.58,12.32,.85),cnpj:A(12.57,8.58,5.33,.85),emissao:A(17.9,8.58,2.92,.85),endereco:A(.25,9.43,10.16,.85),bairro:A(10.41,9.43,4.83,.85),cep:A(15.24,9.43,2.67,.85),saida:A(17.91,9.43,2.92,.85),municipio:A(.25,10.28,7.11,.85),fone:A(7.36,10.28,4.06,.85),uf:A(11.42,10.28,1.14,.85),ie:A(12.56,10.28,5.33,.85),hora:A(17.89,10.28,2.92,.85)},ze={title:A(.25,11.09,5,.42),box:A(.25,11.51,20.57,.85)},la={title:A(.25,12.36,5.6,.42),bcIcms:A(.25,12.78,4.06,.85),icms:A(4.31,12.78,4.06,.85),bcSt:A(8.37,12.78,4.06,.85),st:A(12.43,12.78,4.06,.85),produtos:A(16.49,12.78,4.32,.85),frete:A(.25,13.63,3.3,.85),seguro:A(3.55,13.63,3.3,.85),desconto:A(6.85,13.63,3.3,.85),outras:A(10.15,13.63,3.3,.85),ipi:A(13.45,13.63,3.3,.85),total:A(16.75,13.63,4.06,.85)},H={title:A(.25,14.48,5.2,.42),nome:A(.25,14.9,9.02,.85),frete:A(9.27,14.9,2.79,.85),antt:A(12.06,14.9,1.78,.85),placa:A(13.84,14.9,2.29,.85),ufVeic:A(16.13,14.9,.76,.85),doc:A(16.89,14.9,3.94,.85),endereco:A(.25,15.75,9.02,.85),municipio:A(9.27,15.75,6.86,.85),uf:A(16.13,15.75,.76,.85),ie:A(16.89,15.75,3.94,.85),qtd:A(.25,16.6,2.92,.85),especie:A(3.17,16.6,3.05,.85),marca:A(6.22,16.6,3.05,.85),numeracao:A(9.27,16.6,4.83,.85),pesoB:A(14.1,16.6,3.43,.85),pesoL:A(17.53,16.6,3.3,.85)},ya={quadro:A(.25,17.87,20.57,6.77),headerH:.5},ye=[{key:"cod",label:"C\xD3D. PROD.",w:1.45,align:"left"},{key:"desc",label:"DESCRI\xC7\xC3O DOS PRODUTOS / SERVI\xC7OS",w:4.6,align:"left"},{key:"ncm",label:"NCM/SH",w:1.35,align:"left"},{key:"cst",label:"CST",w:.8,align:"left"},{key:"cfop",label:"CFOP",w:.85,align:"left"},{key:"un",label:"UNID.",w:.75,align:"left"},{key:"qtd",label:"QUANT.",w:1.6,align:"right"},{key:"vun",label:"VALOR UNIT.",w:1.7,align:"right"},{key:"vtot",label:"VALOR TOTAL",w:1.7,align:"right"},{key:"bc",label:"B.C\xC1LC. ICMS",w:1.5,align:"right"},{key:"vicms",label:"VALOR ICMS",w:1.35,align:"right"},{key:"vipi",label:"VALOR IPI",w:1.2,align:"right"},{key:"aicms",label:"AL\xCDQ. ICMS",w:.86,align:"right"},{key:"aipi",label:"AL\xCDQ. IPI",w:.86,align:"right"}],$a={title:A(.25,24.64,2.29,.42),im:A(.25,25.06,5.08,.85),servicos:A(5.33,25.06,5.08,.85),bc:A(10.41,25.06,5.08,.85),iss:A(15.49,25.06,5.33,.85)},Ja={title:A(.25,25.91,2.29,.42),info:A(.25,26.33,12.95,3.07),fisco:A(13.17,26.33,7.62,3.07)},Jo=29.4,yo=-(K.emitente.t-Na.recebemos.t);function _e(a){let e=a.emit.ender,o=[e.xLgr,e.nro].filter(Boolean).join(", ")+(e.xCpl?` - ${e.xCpl}`:""),r=[e.xBairro,e.xMun&&e.UF?`${e.xMun} - ${e.UF}`:e.xMun||e.UF].filter(Boolean).join(" - ");return[o,r,e.CEP?`CEP: ${ie(e.CEP)}`:"",e.fone?`Fone: ${se(e.fone)}`:""].filter(Boolean)}function Ie(a){return a&&/^data:image\/(png|jpe?g|gif|svg\+xml|webp);/i.test(a)?a:void 0}function ut(a,e){let o=N(a.total.vNF),r=y(a.ide.dhEmi).date,t=a.dest?`${a.dest.xNome}`:"",i=`RECEBEMOS DE ${a.emit.xNome} OS PRODUTOS E/OU SERVI\xC7OS CONSTANTES DA NOTA FISCAL ELETR\xD4NICA INDICADA AO LADO`,n=`EMISS\xC3O: ${r}   VALOR TOTAL: ${o}   DESTINAT\xC1RIO: ${t}`,l=Na.recebemos.w-.3,d=[...U(i,l,6,!1,e.font),...U(n,l,6,!1,e.font)].slice(0,3);return[S(Na.recebemos,"",`<div class="txt6">${d.map(h).join("<br>")}</div>`,e),S(Na.nfe,"",`<div class="canh-nfe"><div class="n">NF-e</div><div class="n">N\xBA ${h(Be(a.ide.nNF))}</div><div class="n">S\xC9RIE ${h(Fe(a.ide.serie))}</div></div>`,e),p(Na.data,"Data de recebimento","",e),p(Na.assinatura,"Identifica\xE7\xE3o e assinatura do recebedor","",e),`<div class="cut" style="top:${ia(Na.cutY+e.dy)}"></div>`].join("")}function ft(a,e,o){let r=Ie(o.logoDataUri),t=K.emitente.w-.4-(r?3.65:0),i=U(a.emit.xNome,t,12,!0,e.font),n=_e(a).flatMap(l=>U(l,t,8,!0,e.font));return S(K.emitente,"",`<div class="emit">${r?`<img alt="" src="${h(r)}">`:""}<div class="txt"><div class="nome">${i.map(h).join("<br>")}</div><div class="end">${n.map(h).join("<br>")}</div></div></div>`,e)}function mt(a,e,o,r){return S(K.danfe,"",`<div class="dnf"><div class="t1">DANFE</div><div class="doc">DOCUMENTO<br>AUXILIAR DA<br>NOTA FISCAL<br>ELETR\xD4NICA</div><div class="io"><div class="lb">0 - ENTRADA<br>1 - SA\xCDDA</div><div class="sq">${h(a.ide.tpNF)}</div></div><div class="num"><small>N\xBA</small> ${h(Be(a.ide.nNF))}<br><small>S\xC9RIE</small> ${h(Fe(a.ide.serie))}<br><small>FOLHA</small> ${String(o).padStart(2,"0")}/${String(r).padStart(2,"0")}</div></div>`,e)}function pt(a){let e=a.dest?.ender.UF??"",o=!a.dest||e==="EX"||!be(e),r=Number(y(a.ide.dhEmi).date.slice(0,2))||1;return ko({cUF:o?"99":be(e),tpEmis:a.ide.tpEmis,doc:o?"":a.dest?.doc??"",vNF:a.total.vNF||"0",icmsProprio:Number(a.total.vICMS)>0,icmsST:Number(a.total.vST)>0,day:r})}function ct(a,e,o){let r=a.ide.tpEmis;if(r==="2"||r==="5"){let C=pt(a),x=ae(C,{widthCm:7.4,heightCm:1,label:"Dados da NF-e"});return S(K.campo1,"bc",x,e)+p(K.campo2,"Dados da NF-e",Aa(C),e,{bold:!0,align:"center"})}let t=r==="4",i=o.protocol?{nProt:o.protocol.nProt,dt:o.protocol.dateTime}:a.prot?{nProt:a.prot.nProt,dt:a.prot.dhRecbto}:null,n=t?["Consulta de autenticidade no portal da NF-e","www.nfe.fazenda.gov.br/portal"]:["Consulta de autenticidade no portal nacional da NF-e","www.nfe.fazenda.gov.br/portal ou no site da Sefaz Autorizadora"],l=Da(K.campo1.w),d=n.flatMap(C=>U(C,l,8,!1,e.font)).map(h).join("<br>"),u=t?"Protocolo de autoriza\xE7\xE3o do EPEC":"Protocolo de autoriza\xE7\xE3o de uso",f="NF-e sem protocolo de autoriza\xE7\xE3o";if(i){let{date:C,time:x}=y(i.dt);f=[i.nProt,C,x].filter(Boolean).join(" ")}return S(K.campo1,"",`<div class="msg">${d}</div>`,e)+p(K.campo2,u,f,e,{bold:!0,align:"center"})}function jo(a,e,o,r,t){let i=ae(a.chave,{widthCm:7.9,heightCm:1,label:`Chave de acesso ${a.chave}`}),n=d=>d,l=V(a.emit.doc);return[ft(a,e,o),mt(a,e,r,t),S(K.barcode,"bc",i,e),p(K.chave,"Chave de acesso",Aa(a.chave),e,{bold:!0,align:"center",minPt:e.font==="courier"?6.5:7}),ct(a,e,o),p(K.natureza,"Natureza da opera\xE7\xE3o",a.ide.natOp,e),p(K.ie,"Inscri\xE7\xE3o estadual",n(a.emit.IE),e),p(K.iest,"Inscri\xE7\xE3o estadual do subst. trib.",n(a.emit.IEST),e),p(K.cnpj,"CNPJ / CPF",l,e)].join("")}var Ho={times:'"Times New Roman", "Liberation Serif", Tinos, Times, serif',courier:'"Courier New", "Liberation Mono", Cousine, Courier, monospace'};function ao(a){return`
@page { size: 21cm 29.7cm; margin: 0 }
:root { --bw: 0.5pt }
* { box-sizing: border-box }
html, body { margin: 0; padding: 0 }
body { font-family: ${Ho[a]}; font-size: 10pt; color: #000; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact }
.page { position: relative; width: 21cm; height: 29.69cm; overflow: hidden; background: #fff; break-after: page; page-break-after: always }
.page:last-child { break-after: auto; page-break-after: auto }
@media screen {
  body { background: #8a8a8a; padding: 16px 0 }
  .page { margin: 0 auto 16px; box-shadow: 0 1px 6px rgba(0,0,0,.5) }
}
.b { position: absolute; left: var(--l); top: var(--t); width: calc(var(--w) + var(--bw)); height: calc(var(--h) + var(--bw)); border: var(--bw) solid #000; overflow: hidden }
.b.nb { border: 0; width: var(--w); height: var(--h) }
.ttl { font-size: 6pt; font-weight: bold; text-transform: uppercase; line-height: 1; padding: 0.16cm 0 0 0.02cm; white-space: nowrap }
.l { font-size: 6pt; line-height: 1; padding: 0.05cm 0.08cm 0; text-transform: uppercase; white-space: nowrap }
.v { padding: 0 0.08cm; line-height: 1.15; white-space: nowrap; overflow: hidden }
.r { text-align: right }
.c { text-align: center }
.bold { font-weight: bold }
.cut { position: absolute; left: 0.25cm; width: 20.57cm; height: 0; border-top: 0.5pt dashed #000 }
.txt6 { font-size: 6pt; line-height: 1.15; padding: 0.03cm 0.08cm; white-space: nowrap }
.canh-nfe { text-align: center; font-weight: bold; padding-top: 0.1cm }
.canh-nfe .n { font-size: 10pt; line-height: 1.3 }
.emit { display: flex; height: 100%; align-items: center }
.emit img { max-width: 3.4cm; max-height: 3.6cm; margin: 0 0.1cm 0 0.15cm; object-fit: contain }
.emit .txt { flex: 1; text-align: center; font-weight: bold; padding: 0 0.1cm; overflow: hidden }
.emit .nome { font-size: 12pt; line-height: 1.1; white-space: nowrap }
.emit .end { font-size: 8pt; line-height: 1.2; white-space: nowrap }
.dnf { text-align: center; padding-top: 0.03cm }
.dnf .t1 { font-size: 12pt; font-weight: bold; line-height: 1.1 }
.dnf .doc { font-size: 8pt; font-weight: bold; line-height: 1.05; margin-top: 0.02cm; white-space: nowrap }
.dnf .io { display: flex; align-items: center; justify-content: center; gap: 0.15cm; margin: 0.04cm 0 }
.dnf .io .lb { font-size: 8pt; line-height: 1.2; text-align: left; white-space: nowrap }
.dnf .io .sq { width: 0.55cm; height: 0.55cm; border: var(--bw) solid #000; font-size: 10pt; font-weight: bold; line-height: 0.5cm }
.dnf .num { font-size: 10pt; font-weight: bold; line-height: 1.1; white-space: nowrap }
.dnf .num small { font-size: 8pt }
.bc { display: flex; align-items: flex-start; justify-content: center; padding-top: 0.2cm }
.barcode { display: block }
.msg { text-align: center; font-size: 8pt; line-height: 1.15; padding: 0.08cm 0.1cm }
.q .qh { display: flex; height: var(--hh); border-bottom: var(--bw) solid #000 }
.q .qh div { font-size: 5pt; font-weight: bold; line-height: 1; text-align: center; display: flex; align-items: center; justify-content: center; padding: 0 0.02cm; overflow: hidden }
.q .vl { position: absolute; top: 0; bottom: 0; border-left: var(--bw) solid #000 }
.q .row { display: flex; height: var(--lh); font-size: 6pt; line-height: var(--lh) }
.q .row > div { white-space: nowrap; overflow: hidden; padding: 0 0.06cm }
.q .row > div.r { text-align: right }
.q .row.last { border-bottom: var(--bw) dashed #666 }
.wm { position: absolute; left: 0; right: 0; top: 11cm; text-align: center; transform: rotate(-35deg); font-size: 64pt; font-weight: bold; color: rgba(0,0,0,.09); white-space: nowrap; pointer-events: none }
${a==="courier"?".dnf .num, .dnf .num small { font-size: 7.5pt }":""}
`}function xt(a){return ao(a)+`
.st { background: #e8e8e8; font-size: 6pt; font-weight: bold; text-transform: uppercase; text-align: center; line-height: 0.36cm; white-space: nowrap; overflow: hidden }
.ct-title { display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 0 0.06cm }
.ct-title .t1 { font-size: 9.5pt; font-weight: bold; line-height: 1.0 }
.ct-title .t2 { font-size: 6pt; font-weight: bold; line-height: 1.08; white-space: nowrap }
.ct-emit { display: flex; height: 100%; align-items: center; padding: 0.04cm 0.08cm; gap: 0.1cm }
.ct-emit img { max-width: 1.9cm; max-height: 2.2cm; object-fit: contain; flex-shrink: 0 }
.ct-emit .txt { flex: 1; text-align: center; overflow: hidden }
.ct-emit .nome { font-weight: bold; line-height: 1.1; white-space: nowrap }
.ct-emit .end { line-height: 1.2; white-space: nowrap }
.ct-bc { display: flex; align-items: center; justify-content: center }
.ct-qr { display: flex; align-items: center; justify-content: center }
.ct-msg { display: flex; align-items: center; justify-content: center; text-align: center; font-size: ${a==="courier"?"6.5pt":"7pt"}; line-height: 1.12; padding: 0.02cm 0.1cm }
.ct-msg.hom { font-weight: bold; text-transform: uppercase }
.ct-canh-hdr { background: #e8e8e8; font-weight: bold; text-align: center; line-height: 0.38cm; padding: 0 0.08cm; white-space: nowrap; overflow: hidden }
.ct-canh-sig { display: flex; flex-direction: column; justify-content: flex-end; align-items: center; padding-bottom: 0.08cm; font-size: 5.5pt; text-transform: uppercase }
.ct-canh-n { text-align: center; font-weight: bold; padding-top: 0.08cm; line-height: 1.25 }
.ct-kv { display: flex; align-items: baseline; gap: 0.08cm; padding: 0 0.08cm; overflow: hidden; white-space: nowrap }
.ct-kv .k { font-size: 5.5pt; text-transform: uppercase; flex-shrink: 0 }
.ct-kv .val { overflow: hidden; white-space: nowrap }
.ct-chk { display: flex; align-items: center; justify-content: center; gap: 0.18cm; font-size: 6.5pt; padding-top: 0.04cm; white-space: nowrap }
.ct-chk .sq { display: inline-block; width: 0.28cm; height: 0.28cm; border: var(--bw) solid #000; text-align: center; line-height: 0.25cm; font-weight: bold; font-size: 6.5pt; margin-right: 0.05cm }
.ct-th { background: #f3f3f3; display: flex; align-items: center; font-size: 5.5pt; font-weight: bold; text-transform: uppercase; line-height: 1; padding: 0 0.06cm; white-space: nowrap; overflow: hidden }
.ct-th.r { justify-content: flex-end }
.ct-td { display: flex; align-items: center; line-height: 1; padding: 0 0.06cm; white-space: nowrap; overflow: hidden }
.ct-td.r { justify-content: flex-end }
.ct-obs { padding: 0.04cm 0.08cm; white-space: nowrap; overflow: hidden }
.ct-hom-bar { background: #e8e8e8; font-size: 7pt; font-weight: bold; text-align: center; text-transform: uppercase; line-height: 0.42cm; white-space: nowrap }
.qr { display: block }
`}var g=.5,Q=20,Ce=.5,Ct=29.1,B=.38,Y=.36,ua=.36,fe=.32,Ao=5.5,gt="https://dfe-portal.svrs.rs.gov.br/cte/QRCode",m=(a,e,o,r)=>({l:a,t:e,w:o,h:r}),ht={"01":"RODOVI\xC1RIO","02":"A\xC9REO","03":"AQUAVI\xC1RIO","04":"FERROVI\xC1RIO","05":"DUTOVI\xC1RIO","06":"MULTIMODAL"},St={0:"0 - Normal",1:"1 - Complemento de Valores",2:"2 - Anula\xE7\xE3o",3:"3 - Substitui\xE7\xE3o",5:"5 - CT-e Simplificado",6:"6 - Substitui\xE7\xE3o CT-e Simplificado"},Pt={0:"0 - Normal",1:"1 - Subcontrata\xE7\xE3o",2:"2 - Redespacho",3:"3 - Redespacho Intermedi\xE1rio",4:"4 - Servi\xE7o Vinculado a Multimodal",6:"6 - Transporte de Pessoas",7:"7 - Transporte de Valores",8:"8 - Excesso de Bagagem"},bt={"00":"00 - Tributa\xE7\xE3o normal ICMS",20:"20 - Tributa\xE7\xE3o com BC reduzida",40:"40 - ICMS isen\xE7\xE3o",41:"41 - ICMS n\xE3o tributada",51:"51 - ICMS diferido",60:"60 - ICMS cobrado por ST",90:"90 - ICMS Outros"},vt={"00":"Declara\xE7\xE3o",10:"Dutovi\xE1rio",59:"CF-e SAT",65:"NFC-e",99:"Outros"},At={"07":"ATRE","08":"DTA","09":"AWB",10:"CRT",11:"Conh. Avulso",12:"TIF",13:"BL"},Mt={0:"0 - Pr\xF3prio",1:"1 - M\xFAtuo",2:"2 - Rodoferrovi\xE1rio",3:"3 - Rodovi\xE1rio"},Mo={1:"1 - Ferrovia de origem",2:"2 - Ferrovia de destino"},Bt={4:"4 - Emitente do CT-e",5:"5 - Tomador de Servi\xE7o"},Ft={M:"M - Tarifa M\xEDnima",G:"G - Tarifa Geral",E:"E - Tarifa Espec\xEDfica"},Tt={1:"KG",2:"KG G",3:"LITROS",4:"TI",5:"UNIDADES"},It={"01":"01 - Animal vivo","02":"02 - Artigo perigoso (DGD anexa)","03":"03 - Somente aeronave cargueira","04":"04 - Artigo perigoso (DGD n\xE3o req.)","05":"05 - Artigo perigoso qtd. isenta","06":"06 - Gelo seco","07":"07 - N\xE3o restrito","08":"08 - Artigo perigoso consolidado","09":"09 - Autoriza\xE7\xE3o governamental anexa",10:"10 - Baterias \xEDon l\xEDtio PI965 CAO",11:"11 - Baterias \xEDon l\xEDtio PI966",12:"12 - Baterias \xEDon l\xEDtio PI967",13:"13 - Baterias metal l\xEDtio PI968 CAO",14:"14 - Baterias metal l\xEDtio PI969",15:"15 - Baterias metal l\xEDtio PI970",99:"99 - Outro"};function je(a){let{date:e,time:o}=y(a);return[e,o].filter(Boolean).join(" ")}function fa(a,e=3){let o=typeof a=="number"?a:Number(a);return typeof a=="string"&&a.trim()===""||!Number.isFinite(o)?String(a):o.toLocaleString("pt-BR",{minimumFractionDigits:e,maximumFractionDigits:4})}function wt(a){let{kind:e,CST:o}=a.imp.icms;return e==="ICMSSN"?`${o||"90"} - Simples Nacional`:e==="ICMSOutraUF"?`${o||"90"} - ICMS Outra UF`:bt[o]??o}function Qo(a){let e=a.ender;return[[e.xLgr,e.nro].filter(Boolean).join(", ")+(e.xCpl?` - ${e.xCpl}`:""),e.xBairro].filter(Boolean).join(" - ")}function Rt(a){return a.qrCod?a.qrCod:a.ide.tpEmis==="4"||a.ide.tpEmis==="5"||a.chave===""?"":`${gt}?chCTe=${a.chave}&tpAmb=${a.ide.tpAmb||"1"}`}function Nt(a){let e=a.dest??a.rem??a.toma,o=e?.ender.UF??"",r=!e||o==="EX"||!be(o),t=Number(y(a.ide.dhEmi).date.slice(0,2))||1;return ko({cUF:r?"99":be(o),tpEmis:a.ide.tpEmis,doc:r?"":e.doc,vNF:a.vPrest.vTPrest||"0",icmsProprio:a.imp.icms.icmsProprio,icmsST:a.imp.icms.icmsST,day:t})}function Ga(a,e){return`<span><span class="sq">${a?"X":"&nbsp;"}</span>${h(e)}</span>`}function J(a,e,o,r,t={}){let i=t.maxPt??7.5,n=t.minPt??5,l=Ha(e.toUpperCase()+" ",5.5,!1,r.font)+.1,d=Math.max(.4,a.w-.16-l),u=D(o,d,i,n,t.bold,r.font);return S(a,"nb ct-kv",`<span class="k">${h(e)}</span><span class="val${t.bold?" bold":""}" style="font-size:${u}pt;line-height:${ia(a.h)}">${h(o)}</span>`,r)}function X(a,e,o){let r=D(e.toUpperCase(),Q-.2,6,5,!0,o.font);return S(m(g,a,Q,B),"st",h(e),o,r<6?`;font-size:${r}pt`:"")}function Dt(a,e){let o=a.kind==="cteOS",r=!o&&a.ide.modal==="02",t=Ce;if(r){let x="DECLARO QUE RECEBI OS VOLUMES DESTE CONHECIMENTO EM PERFEITO ESTADO PELO QUE DOU POR CUMPRIDO O PRESENTE CONTRATO DE TRANSPORTE",b="O transporte coberto por este conhecimento de transporte rege-se pelo C\xF3digo Brasileiro de Aeron\xE1utica - Lei n\xBA 7.565, de 19/12/1986 - e pelas regulamenta\xE7\xF5es da ANAC, de cujo teor o expedidor/remetente declara ter pleno conhecimento.",v="O expedidor/remetente aceita como corretas todas as especifica\xE7\xF5es contidas neste documento, certificando que a carga, incluindo artigos perigosos, foi devidamente declarada e acondicionada para o transporte a\xE9reo.",w=D(x,Q-.2,6,4.5,!0,e.font),T=D(b,Q-.2,5,4,!1,e.font),R=D(v,Q-.2,5,4,!1,e.font),k=a.modal?.kind==="aereo"?a.modal.nOCA:"";return{html:[S(m(g,t,Q,.72),"",`<div class="ct-canh-hdr" style="font-size:${w}pt;line-height:0.30cm">${h(x)}</div><div class="c" style="font-size:${T}pt;line-height:0.20cm;white-space:nowrap">${h(b)}</div><div class="c" style="font-size:${R}pt;line-height:0.20cm;white-space:nowrap">${h(v)}</div>`,e),S(m(g,t+.72,4.6,.5),"",'<div class="l bold" style="padding-top:0.14cm">EXPEDIDOR / REMETENTE</div>',e),p(m(g+4.6,t+.72,7.7,.5),"Nome","",e,{maxPt:7.5}),p(m(g+12.3,t+.72,7.7,.5),"Assinatura","",e,{maxPt:7.5}),S(m(g,t+1.22,4.6,.5),"",'<div class="l bold" style="padding-top:0.14cm">DESTINAT\xC1RIO / RECEBEDOR</div>',e),p(m(g+4.6,t+1.22,7.7,.5),"Data / Hora","",e,{maxPt:7.5}),p(m(g+12.3,t+1.22,7.7,.5),"RG","",e,{maxPt:7.5}),p(m(g,t+1.72,4.2,.62),"N\xFAmero operacional",k,e,{maxPt:7.5,bold:!0}),p(m(g+4.2,t+1.72,11.4,.62),"Chave de acesso",Aa(a.chave),e,{maxPt:7.5,minPt:6,bold:!0}),p(m(g+15.6,t+1.72,4.4,.62),"Data e hora da emiss\xE3o",je(a.ide.dhEmi),e,{maxPt:7.5}),`<div class="cut" style="top:${ia(t+2.34+.12)}"></div>`].join(""),nextY:t+2.34+.25}}let i=1.9,n="DECLARO QUE RECEBI OS VOLUMES DESTE CONHECIMENTO EM PERFEITO ESTADO PELO QUE DOU POR CUMPRIDO O PRESENTE CONTRATO DE TRANSPORTE",l=D(n,Q-.2,6,4.5,!0,e.font),d=o?"CT-e OS":"CT-e",u=`N\xBA ${Be(a.ide.nCT)}`,f=`S\xC9RIE ${Fe(a.ide.serie)}`,C=D(u,3.8,9,6.5,!0,e.font);return{html:[S(m(g,t,Q,.4),"ct-canh-hdr",h(n),e,`;font-size:${l}pt`),p(m(g,t+.4,6.2,.75),"Nome","",e,{maxPt:8}),p(m(g,t+1.15,6.2,.75),"RG","",e,{maxPt:8}),S(m(g+6.2,t+.4,4.8,1.5),"ct-canh-sig","Assinatura / Carimbo",e),p(m(g+11,t+.4,4.8,.75),"T\xE9rmino da presta\xE7\xE3o - data / hora","",e,{maxPt:8}),p(m(g+11,t+1.15,4.8,.75),"In\xEDcio da presta\xE7\xE3o - data / hora","",e,{maxPt:8}),S(m(g+15.8,t+.4,4.2,1.5),"ct-canh-n",`<div style="font-size:9pt">${h(d)}</div><div style="font-size:${C}pt">${h(u)}</div><div style="font-size:8pt">${h(f)}</div>`,e),`<div class="cut" style="top:${ia(t+i+.12)}"></div>`].join(""),nextY:t+i+.25}}function Lt(a,e,o,r){let t=_e(a),i=f=>/^(CEP|Fone): /.test(f),n=[...t.filter(f=>!i(f)),t.filter(i).join("  ")].filter(Boolean),l=[`CNPJ/CPF: ${V(a.emit.doc)}`,a.emit.IE?`IE: ${a.emit.IE}`:""].filter(Boolean).join("  "),d=(f,C,x)=>{let b=U(a.emit.xNome,e,f,!0,r).slice(0,2),v=x.flatMap(R=>U(R,e,C,!1,r)),w=D(l,e,C,5,!0,r),T=(b.length*f*1.12+v.length*C*1.22+w*1.22)*Te;return{nome:b,end:v,ids:l,nomePt:f,endPt:C,idsPt:w,h:T}},u=d(9.5,7,t);u.h>o&&(u=d(9.5,7,n));for(let f=1;u.h>o&&f<=8;f++)u=d(Math.max(6,9.5-f*.5),Math.max(5,7-f*.5),n);return u}function Et(a,e,o,r,t,i){let n=a.kind==="cteOS",l=Ie(e.logoDataUri),d=6.6,u=2.5,f=d-.24-(l?2.05:0),C=Lt(a,f,u-.16,e.font),x=[];x.push(S(m(g,r,d,u),"",`<div class="ct-emit">${l?`<img alt="" src="${h(l)}">`:""}<div class="txt"><div class="nome" style="font-size:${C.nomePt}pt">${C.nome.map(h).join("<br>")}</div><div class="end" style="font-size:${C.endPt}pt">${C.end.map(h).join("<br>")}</div><div class="end bold" style="font-size:${C.idsPt}pt">${h(C.ids)}</div></div></div>`,e));let b=St[a.ide.tpCTe]??a.ide.tpCTe,v=Pt[a.ide.tpServ]??a.ide.tpServ,w=[a.ide.CFOP,a.ide.natOp].filter(Boolean).join(" - ");if(n)x.push(p(m(g,r+2.5,d,1),"Tipo do CT-e",b,e,{bold:!0,maxPt:9})),x.push(p(m(g,r+3.5,d,1),"Tipo do servi\xE7o",v,e,{bold:!0,maxPt:9})),x.push(p(m(g,r+4.5,d,1),"CFOP - Natureza da opera\xE7\xE3o",w,e,{maxPt:8.5,minPt:6}));else{x.push(p(m(g,r+2.5,d,.75),"Tipo do CT-e",b,e,{bold:!0,maxPt:8.5})),x.push(p(m(g,r+3.25,d,.75),"Tipo do servi\xE7o",v,e,{bold:!0,maxPt:8.5}));let ca=a.ide.indGlobalizado==="1";x.push(S(m(g,r+4,2.7,.75),"f",`<div class="l" style="font-size:5pt">IND. CT-e GLOBALIZADO</div><div class="ct-chk">${Ga(ca,"SIM")}${Ga(!ca,"N\xC3O")}</div>`,e)),x.push(p(m(g+2.7,r+4,d-2.7,.75),"Inf. do CT-e globalizado",a.globalizadoObs,e,{maxPt:7.5,minPt:5.5})),x.push(p(m(g,r+4.75,d,.75),"CFOP - Natureza da opera\xE7\xE3o",w,e,{maxPt:8.5,minPt:5.5}))}let T=g+d,R=n?"DACTE OS":"DACTE",k="Documento Auxiliar do Conhecimento",sa=n?"de Transporte Eletr\xF4nico para Outros Servi\xE7os":"de Transporte Eletr\xF4nico",na=D(sa,6,6,4.5,!0,e.font);x.push(S(m(T,r,6.2,.9),"ct-title",`<div class="t1">${R}</div><div class="t2">${k}</div><div class="t2" style="font-size:${na}pt">${sa}</div>`,e));let z=ht[a.ide.modal]??a.ide.modal;x.push(p(m(T+6.2,r,4.2,.9),"Modal",z,e,{bold:!0,align:"center",maxPt:10})),x.push(p(m(T+10.4,r,3,.9),"Folha",`${t}/${i}`,e,{bold:!0,align:"center",maxPt:10}));let Ra=a.dest?.ISUF||a.toma?.ISUF||"";x.push(p(m(T,r+.9,1.4,.75),"Modelo",a.ide.mod||(n?"67":"57"),e,{bold:!0,align:"center",maxPt:8.5})),x.push(p(m(T+1.4,r+.9,1.4,.75),"S\xE9rie",Fe(a.ide.serie),e,{bold:!0,align:"center",maxPt:8.5})),x.push(p(m(T+2.8,r+.9,2.8,.75),"N\xFAmero",Be(a.ide.nCT),e,{bold:!0,align:"center",maxPt:8.5})),x.push(p(m(T+5.6,r+.9,4,.75),"Data e hora de emiss\xE3o",je(a.ide.dhEmi),e,{bold:!0,align:"center",maxPt:8.5})),x.push(p(m(T+9.6,r+.9,3.8,.75),"Insc. SUFRAMA destinat\xE1rio",Ra,e,{align:"center",maxPt:8.5}));let oa=10.2,Ka=13.4-oa,Wa=T+oa,_=r+1.65;x.push(S(m(T,_,oa,1.65),"ct-bc",ae(a.chave,{widthCm:9,heightCm:1.5,label:`Chave de acesso ${a.chave}`}),e)),x.push(p(m(T,_+1.65,oa,.65),"Chave de acesso",Aa(a.chave),e,{bold:!0,align:"center",maxPt:8.5,minPt:e.font==="courier"?6:6.5}));let Ya=a.ide.tpEmis==="5",de=a.ide.tpEmis==="4",ha=a.ide.tpAmb==="2",Za=o.protocol?{nProt:o.protocol.nProt,dt:o.protocol.dateTime}:a.prot?{nProt:a.prot.nProt,dt:a.prot.dhRecbto}:null;if(Ya){let ca=Nt(a);x.push(S(m(T,_+2.3,oa,.9),"ct-bc",ae(ca,{widthCm:8.2,heightCm:.78,label:"Dados do CT-e"}),e)),x.push(p(m(T,_+3.2,oa,.65),"Dados do CT-e",Aa(ca),e,{bold:!0,align:"center",maxPt:8.5,minPt:6}))}else{let ca=Da(oa),Le=e.font==="courier"?6.5:7,Ee=(ha?["EMITIDO EM AMBIENTE DE HOMOLOGA\xC7\xC3O \u2013 SEM VALOR FISCAL"]:de?["Consulta de autenticidade no portal nacional do CT-e","www.cte.fazenda.gov.br/portal"]:["Consulta de autenticidade no portal nacional do CT-e","www.cte.fazenda.gov.br/portal ou no site da Sefaz Autorizadora"]).flatMap(ra=>U(ra,ca,Le,ha,e.font));x.push(S(m(T,_+2.3,oa,.9),`ct-msg${ha?" hom":""}`,Ee.map(h).join("<br>"),e));let Oe=de?"Protocolo de autoriza\xE7\xE3o do EPEC":"Protocolo de autoriza\xE7\xE3o de uso",F=Za?[Za.nProt,je(Za.dt)].filter(Boolean).join(" - "):`${n?"CT-e OS":"CT-e"} sem protocolo de autoriza\xE7\xE3o`;x.push(p(m(T,_+3.2,oa,.65),Oe,F,e,{bold:!0,align:"center",maxPt:8.5,minPt:6}))}let ue=Rt(a);return x.push(S(m(Wa,_,Ka,3.85),"ct-qr",ue?$e(ue,{sizeCm:2.8,label:`QR Code de consulta do ${n?"CT-e OS":"CT-e"}`}):"",e)),x.join("")}function Ot(a,e,o){let r=[[]],t=e;for(let i of a){let n=r[r.length-1];t+i.h>Ct&&n.length>0&&(n=[],r.push(n),t=o,i.lead&&(n.push({y:t,atom:i.lead}),t+=i.lead.h)),n.push({y:t,atom:i}),t+=i.h}return r}function Sa(a,e,o,r,t,i){let n=[S(m(a,e,o,1.9),"","",i)],l=t?.xNome??"",d=t?Qo(t):"",u=t?.ender.xMun??"",f=t?.ender.CEP?ie(t.ender.CEP):"",C=t?.doc?V(t.doc):"",x=t?.IE??"",b=t?.ender.UF??"",v=t?t.ender.xPais||(b&&b!=="EX"?"BRASIL":""):"",w=t?.fone?se(t.fone):"";return n.push(J(m(a,e,o,.38),`${r}:`,l,i,{bold:!0,maxPt:7.5})),n.push(J(m(a,e+.38,o,.38),"Endere\xE7o:",d,i,{maxPt:7})),n.push(J(m(a,e+.38*2,o*.68,.38),"Munic\xEDpio:",u,i,{maxPt:7})),n.push(J(m(a+o*.68,e+.38*2,o*.32,.38),"CEP:",f,i,{maxPt:7})),n.push(J(m(a,e+.38*3,o*.56,.38),"CNPJ/CPF:",C,i,{bold:!0,maxPt:7})),n.push(J(m(a+o*.56,e+.38*3,o*.44,.38),"IE:",x,i,{maxPt:7})),n.push(J(m(a,e+.38*4,o*.18,.38),"UF:",b,i,{maxPt:7})),n.push(J(m(a+o*.18,e+.38*4,o*.44,.38),"Pa\xEDs:",v,i,{maxPt:7})),n.push(J(m(a+o*.62,e+.38*4,o*.38,.38),"Fone:",w,i,{maxPt:7})),n.join("")}function me(a,e,o,r){let t=[S(m(g,a,Q,1.2),"","",r)],i=o?.xNome??"",n=o?Qo(o):"",l=o?.ender.xMun??"",d=o?.ender.CEP?ie(o.ender.CEP):"",u=o?.doc?V(o.doc):"",f=o?.IE??"",C=o?.ender.UF??"",x=o?o.ender.xPais||(C&&C!=="EX"?"BRASIL":""):"",b=o?.fone?se(o.fone):"";return t.push(J(m(g,a,11.2,.4),`${e}:`,i,r,{bold:!0,maxPt:7.5})),t.push(J(m(g+11.2,a,5.6,.4),"Munic\xEDpio:",l,r,{maxPt:7})),t.push(J(m(g+16.8,a,3.2,.4),"CEP:",d,r,{maxPt:7})),t.push(J(m(g,a+.4,12.6,.4),"Endere\xE7o:",n,r,{maxPt:7})),t.push(J(m(g+12.6,a+.4,2.2,.4),"UF:",C,r,{maxPt:7})),t.push(J(m(g+14.8,a+.4,5.2,.4),"Pa\xEDs:",x,r,{maxPt:7})),t.push(J(m(g,a+.4*2,6.8,.4),"CNPJ/CPF:",u,r,{bold:!0,maxPt:7})),t.push(J(m(g+6.8,a+.4*2,6.4,.4),"IE:",f,r,{maxPt:7})),t.push(J(m(g+13.2,a+.4*2,6.8,.4),"Fone:",b,r,{maxPt:7})),t.join("")}function qt(a){if(a.kind==="cteOS")return[{h:1.2,draw:(o,r)=>me(o,"Tomador / Usu\xE1rio do Servi\xE7o",a.toma,r)}];if(a.kind==="cteSimp")return[{h:1.2,draw:(o,r)=>me(o,"Tomador do Servi\xE7o",a.toma,r)}];let e=[{h:1.9,draw:(o,r)=>Sa(g,o,10,"Remetente",a.rem,r)+Sa(g+10,o,10,"Destinat\xE1rio",a.dest,r)}];return a.exped&&a.receb?(e.push({h:1.9,draw:(o,r)=>Sa(g,o,10,"Expedidor",a.exped,r)+Sa(g+10,o,10,"Recebedor",a.receb,r)}),e.push({h:1.2,draw:(o,r)=>me(o,"Tomador do Servi\xE7o",a.toma,r)})):a.exped?e.push({h:1.9,draw:(o,r)=>Sa(g,o,10,"Expedidor",a.exped,r)+Sa(g+10,o,10,"Tomador do Servi\xE7o",a.toma,r)}):a.receb?e.push({h:1.9,draw:(o,r)=>Sa(g,o,10,"Tomador do Servi\xE7o",a.toma,r)+Sa(g+10,o,10,"Recebedor",a.receb,r)}):e.push({h:1.2,draw:(o,r)=>me(o,"Tomador do Servi\xE7o",a.toma,r)}),e}function zt(a){let e=[a.ide.UFIni,a.ide.xMunIni].filter(Boolean).join(" - "),o=[a.ide.UFFim,a.ide.xMunFim].filter(Boolean).join(" - ");if(a.kind==="cteOS"){let i=a.ide.percurso.join(" - ");return{h:.7,draw:(n,l)=>p(m(g,n,6.6,.7),"In\xEDcio da presta\xE7\xE3o",e,l,{bold:!0,maxPt:8.5})+p(m(g+6.6,n,6.7,.7),"Percurso do ve\xEDculo",i,l,{bold:!0,maxPt:8.5})+p(m(g+13.3,n,6.7,.7),"T\xE9rmino da presta\xE7\xE3o",o,l,{bold:!0,maxPt:8.5})}}let r=e,t=o;if(a.kind==="cteSimp"&&a.simpDets.length>0){let i=[...new Set(a.simpDets.map(l=>l.xMunIni).filter(Boolean))],n=[...new Set(a.simpDets.map(l=>l.xMunFim).filter(Boolean))];r=[a.ide.UFIni,i.length===1?i[0]:i.length>1?`${i[0]} (+${i.length-1})`:""].filter(Boolean).join(" - "),t=[a.ide.UFFim,n.length===1?n[0]:n.length>1?`${n[0]} (+${n.length-1})`:""].filter(Boolean).join(" - ")}return{h:.7,draw:(i,n)=>p(m(g,i,10,.7),"In\xEDcio da presta\xE7\xE3o",r,n,{bold:!0,maxPt:8.5})+p(m(g+10,i,10,.7),"T\xE9rmino da presta\xE7\xE3o",t,n,{bold:!0,maxPt:8.5})}}var kt={"00":"M\xB3","01":"KG","02":"TON","03":"UND","04":"L","05":"MMBTU"};function Gt(a){let e={bruto:"",base:"",aferido:"",cubagem:"",volumes:"",extras:[]};for(let o of a){let r=Number(o.qCarga),t=o.tpMed.toUpperCase(),i=o.cUnid==="01"||o.cUnid==="02",n=i&&Number.isFinite(r)?r*(o.cUnid==="02"?1e3:1):r;if(o.cUnid==="00"||t.includes("CUBAG")){if(!e.cubagem){e.cubagem=fa(o.qCarga,3);continue}}else if(i){if((t.includes("AFERID")||t.includes("AUFERID")||t==="03")&&!e.aferido){e.aferido=fa(n,3);continue}if((t.includes("BASE")||t.includes("CUBAD")||t==="04"||t==="05")&&!e.base){e.base=fa(n,3);continue}if((t.includes("BRUTO")||t.includes("DECLAR")||t==="02"||!e.bruto)&&!e.bruto){e.bruto=fa(n,3);continue}if(!e.base){e.base=fa(n,3);continue}if(!e.aferido){e.aferido=fa(n,3);continue}}else if((o.cUnid==="03"||t.includes("VOL")||t.includes("CAIXA")||t.includes("UNID"))&&!e.volumes){e.volumes=fa(o.qCarga,0);continue}let l=kt[o.cUnid]??o.cUnid;e.extras.push({label:`${o.tpMed||"QTD"} (${l})`,value:fa(o.qCarga,2)})}return e}function Vt(a){if(a.kind==="cteOS"){let t=a.servico?.xDescServ??"",i=a.servico?.qCarga?fa(a.servico.qCarga,2):"";return{h:B+Y+.65,draw:(n,l)=>[X(n,"Informa\xE7\xF5es da presta\xE7\xE3o do servi\xE7o",l),S(m(g,n+B,3.2,Y),"ct-th r","Quantidade",l),S(m(g+3.2,n+B,16.8,Y),"ct-th","Descri\xE7\xE3o do servi\xE7o prestado",l),S(m(g,n+B+Y,3.2,.65),"ct-td r bold",h(i),l,`;font-size:${D(i,3,9,6.5,!0,l.font)}pt`),S(m(g+3.2,n+B+Y,16.8,.65),"ct-td",h(t),l,`;font-size:${D(t,16.6,9,6.5,!1,l.font)}pt`)].join("")}}if(!a.carga)return null;let e=a.carga,o=Gt(e.quantidades),r=[["Peso bruto (KG)",o.bruto],["Peso base c\xE1lculo (KG)",o.base],["Peso aferido (KG)",o.aferido],["Cubagem (M\xB3)",o.cubagem],["Quantidade de volumes (UND)",o.volumes]];for(let t of o.extras){let i=r.findIndex(([,n])=>n==="");i!==-1&&(r[i]=[t.label,t.value])}return{h:1.4,draw:(t,i)=>{let n=[p(m(g,t,8.5,.7),"Produto predominante",e.proPred,i,{bold:!0,maxPt:8.5}),p(m(g+8.5,t,6.5,.7),"Outras caracter\xEDsticas da carga",e.xOutCat,i,{maxPt:8.5}),p(m(g+15,t,5,.7),"Valor total da carga",e.vCarga?N(e.vCarga):"",i,{bold:!0,align:"right",maxPt:8.5}),S(m(g,t+.7,1.2,.7),"",'<div class="l bold c" style="padding-top:0.14cm">QTD<br>CARGA</div>',i)],l=(Q-1.2)/5;return r.forEach(([d,u],f)=>{n.push(p(m(g+1.2+f*l,t+.7,l,.7),d,u,i,{bold:!0,align:"right",maxPt:8.5}))}),n.join("")}}}function Ut(a){let e=a.vPrest.comp,o=4,r=Math.max(3,Math.ceil(e.length/o)),t=.36,i=Math.max(1.36,Y+r*t),n=B+i,l=3.8,d=Q-o*l;return{h:n,draw:(u,f)=>{let C=[X(u,"Componentes do valor da presta\xE7\xE3o de servi\xE7o",f)],x=u+B;for(let w=0;w<o;w++){let T=g+w*l;C.push(S(m(T,x,l,i),"","",f)),C.push(S(m(T,x,l*.6,Y),"nb ct-th","Nome",f)),C.push(S(m(T+l*.6,x,l*.4,Y),"nb ct-th r","Valor",f));for(let R=0;R<r;R++){let k=e[w*r+R];if(!k)continue;let sa=x+Y+R*t,na=D(k.xNome,l*.6-.14,7,5,!1,f.font),z=L(k.vComp),Ra=D(z,l*.4-.14,7,5,!1,f.font);C.push(S(m(T,sa,l*.6,t),"nb ct-td",h(k.xNome),f,`;font-size:${na}pt`)),C.push(S(m(T+l*.6,sa,l*.4,t),"nb ct-td r",h(z),f,`;font-size:${Ra}pt`))}}let b=g+o*l,v=i/2;return C.push(p(m(b,x,d,v),"Valor total da presta\xE7\xE3o do servi\xE7o",N(a.vPrest.vTPrest),f,{bold:!0,align:"right",maxPt:9})),C.push(p(m(b,x+v,d,v),"Valor a receber",N(a.vPrest.vRec),f,{bold:!0,align:"right",maxPt:9})),C.join("")}}}function Jt(a){let e=a.imp.icms,o=a.imp.tribFed,r=o!==null&&[o.vPIS,o.vCOFINS,o.vIR,o.vINSS,o.vCSLL].some(t=>t!=="");return{h:B+.7+(r?.68:0),draw:(t,i)=>{let n=t+B,l=[X(t,"Informa\xE7\xF5es relativas ao imposto",i),p(m(g,n,7.2,.7),"Classifica\xE7\xE3o tribut\xE1ria do servi\xE7o",wt(a),i,{bold:!0,maxPt:8.5}),p(m(g+7.2,n,3.4,.7),"Base de c\xE1lculo",e.vBC?L(e.vBC):"",i,{align:"right",maxPt:8.5}),p(m(g+10.6,n,2.8,.7),"Al\xEDquota do ICMS",e.pICMS?`${ma(e.pICMS,2)}%`:"",i,{align:"right",maxPt:8.5}),p(m(g+13.4,n,3.4,.7),"Valor do ICMS",e.vICMS?L(e.vICMS):"",i,{bold:!0,align:"right",maxPt:8.5}),p(m(g+16.8,n,3.2,.7),"% Red. BC. Calc.",e.pRedBC?`${ma(e.pRedBC,2)}%`:"",i,{align:"right",maxPt:8.5})];if(r&&o){let d=n+.7,u=Q/5;[["PIS",o.vPIS?N(o.vPIS):""],["COFINS",o.vCOFINS?N(o.vCOFINS):""],["IR",o.vIR?N(o.vIR):""],["INSS",o.vINSS?N(o.vINSS):""],["CSLL",o.vCSLL?N(o.vCSLL):""]].forEach(([f,C],x)=>{l.push(p(m(g+x*u,d,u,.68),f,C,i,{align:"right",maxPt:8}))})}return l.join("")}}}function yt(a,e){switch(a.kind){case"NFe":return{tp:"NF-e",isKey:!0,docEmit:"",val:a.chave};case"DCe":return{tp:"DC-e",isKey:!0,docEmit:"",val:a.chave};case"NF":return{tp:a.mod?`NF ${a.mod}`:"NF",isKey:!1,docEmit:e?V(e):"",val:[a.serie,a.nDoc].filter(Boolean).join("/")};case"Outros":return{tp:vt[a.tpDoc]??a.tpDoc??"Outros",isKey:!1,docEmit:e?V(e):"",val:[a.nDoc,a.descOutros].filter(Boolean).join(" - ")}}}function Bo(a,e,o,r){if(!o)return S(m(a,e,10,ua),"","",r);let t=D(o.tp,1.5-.14,6.5,5,!0,r.font);if(o.isKey){let l=D(o.val,8.36,7,5,!1,r.font);return S(m(a,e,1.5,ua),"ct-td bold",h(o.tp),r,`;font-size:${t}pt`)+S(m(a+1.5,e,3.6+4.9,ua),"ct-td",h(o.val),r,`;font-size:${l}pt`)}let i=D(o.docEmit,3.6-.14,6.5,5,!1,r.font),n=D(o.val,4.9-.14,6.5,5,!1,r.font);return S(m(a,e,1.5,ua),"ct-td bold",h(o.tp),r,`;font-size:${t}pt`)+S(m(a+1.5,e,3.6,ua),"ct-td",h(o.docEmit),r,`;font-size:${i}pt`)+S(m(a+1.5+3.6,e,4.9,ua),"ct-td",h(o.val),r,`;font-size:${n}pt`)}function jt(a,e){let o=r=>S(m(r,a+B,1.5,Y),"ct-th","TP Doc.",e)+S(m(r+1.5,a+B,3.6,Y),"ct-th","CNPJ/CPF Emitente / Chave",e)+S(m(r+5.1,a+B,4.9,Y),"ct-th","S\xE9rie / N\xBA Documento",e);return X(a,"Documentos origin\xE1rios",e)+o(g)+o(g+10)}function Ht(a){if(a.kind==="cteOS")return[];if(a.modal?.kind==="aquav"&&a.modal.detCont.length>0&&a.docs.length===0)return[];let e=a.rem?.doc??"",o=a.docs.map(d=>yt(d,e)),r=[];for(let d=0;d<Math.max(1,o.length);d+=2)r.push([o[d],o[d+1]]);let t={h:B+Y,draw:(d,u)=>jt(d,u)},i=(d,u,f)=>Bo(g,u,d[0],f)+Bo(g+10,u,d[1],f),n={h:t.h+ua,draw:(d,u)=>t.draw(d,u)+i(r[0],d+t.h,u)},l=r.slice(1).map(d=>({h:ua,lead:t,draw:(u,f)=>i(d,u,f)}));return[n,...l]}function xa(a,e,o){if(o.length===0)return[];let r={h:B+Y,draw:(l,d)=>{let u=g,f=X(l,a,d);for(let C of e){let x=D(C.label.toUpperCase(),C.w-.12,5.5,4.5,!0,d.font);f+=S(m(u,l+B,C.w,Y),`ct-th${C.align==="r"?" r":""}`,h(C.label),d,x<5.5?`;font-size:${x}pt`:""),u+=C.w}return f}},t=(l,d,u)=>{let f=g,C="";return e.forEach((x,b)=>{let v=l[b]??"",w=D(v,x.w-.14,7,5,x.bold,u.font);C+=S(m(f,d,x.w,ua),`ct-td${x.align==="r"?" r":""}${x.bold?" bold":""}`,h(v),u,`;font-size:${w}pt`),f+=x.w}),C},i={h:r.h+ua,draw:(l,d)=>r.draw(l,d)+t(o[0],l+r.h,d)},n=o.slice(1).map(l=>({h:ua,lead:r,draw:(d,u)=>t(l,d,u)}));return[i,...n]}function Qt(a){let e=a.docsAnt.map(o=>[o.chCTe?"CT-e":At[o.tpDoc]??o.tpDoc,[o.emiDoc?V(o.emiDoc):"",o.emiNome].filter(Boolean).join(" - "),o.chCTe||[o.serie,o.nDoc].filter(Boolean).join("/")]);for(let o of a.cteMultimodalVinc)e.push(["CT-e Multimodal","",o]);return xa("Documentos de transporte anterior / vinculados",[{label:"Tipo",w:2.6,bold:!0},{label:"Emitente",w:7.4},{label:"Chave de acesso / S\xE9rie / N\xBA",w:10}],e)}function Xt(a){if(a.kind!=="cteOS")return[];let e=a.docsRefOS.map(o=>[o.chBPe?"BP-e":"Doc. Ref.",o.chBPe||[o.serie,o.subserie,o.nDoc].filter(Boolean).join("/"),o.dEmi?y(o.dEmi).date:"",o.vDoc?N(o.vDoc):""]);for(let o of a.gtves)e.push(["GTV-e",o,"",""]);return xa("Documentos referenciados",[{label:"Tipo",w:2.4,bold:!0},{label:"N\xFAmero / Chave de acesso",w:11.4},{label:"Emiss\xE3o",w:2.6},{label:"Valor",w:3.6,align:"r"}],e)}function Kt(a){let e=[];return a.veicNovos.length>0&&e.push(...xa("Informa\xE7\xF5es sobre os ve\xEDculos novos transportados",[{label:"Chassi",w:4.4,bold:!0},{label:"Cor",w:5.2},{label:"Marca / Modelo",w:3.6},{label:"Vr. Unit. do ve\xEDculo",w:3.4,align:"r"},{label:"Frete unit\xE1rio",w:3.4,align:"r"}],a.veicNovos.map(o=>[o.chassi,[o.cCor,o.xCor].filter(Boolean).join(" - "),o.cMod,N(o.vUnit),N(o.vFrete)]))),a.modal?.kind==="aereo"&&a.modal.peri.length>0&&e.push(...xa("Informa\xE7\xF5es sobre os artigos perigosos",[{label:"N\xFAmero ONU/UN",w:3,bold:!0},{label:"Qtd. total de volumes contendo artigos perigosos",w:7},{label:"Qtd. total de artigos perigosos",w:6.4,align:"r"},{label:"Unidade de medida",w:3.6}],a.modal.peri.map(o=>[o.nONU,o.qTotEmb,fa(o.qTotProd,2),Tt[o.uniAP]??o.uniAP]))),e}function Wt(a){if(a.kind==="cteOS")return null;let e=a.compl.fluxo;return{h:B+.68,draw:(o,r)=>X(o,"Previs\xE3o do fluxo da carga",r)+p(m(g,o+B,6.6,.68),"Sigla ou c\xF3d. int. filial/porto/esta\xE7\xE3o/aeroporto de origem",e.xOrig,r,{maxPt:8})+p(m(g+6.6,o+B,6.8,.68),"Sigla ou c\xF3d. int. filial/porto/esta\xE7\xE3o/aeroporto de passagem",e.xPass.join(" / "),r,{maxPt:8})+p(m(g+13.4,o+B,6.6,.68),"Sigla ou c\xF3d. int. filial/porto/esta\xE7\xE3o/aeroporto de destino",e.xDest,r,{maxPt:8})}}function Yt(a,e){let o=[];if(a.ide.tpEmis==="5"&&o.push("DACTE em Conting\xEAncia - impresso em decorr\xEAncia de problemas t\xE9cnicos."),a.compl.xObs&&o.push(a.compl.xObs),a.imp.infAdFisco&&o.push(a.imp.infAdFisco),a.cteSub?.chCte&&o.push(`CT-e substitu\xEDdo: ${a.cteSub.chCte}`),a.cteComp.length>0&&o.push(`CT-e complementado: ${a.cteComp.join(", ")}`),a.imp.icms.vCred&&Number(a.imp.icms.vCred)>0&&o.push(`Cr\xE9dito outorgado/presumido: ${N(a.imp.icms.vCred)}`),a.imp.icmsUFFim){let t=a.imp.icmsUFFim;o.push(`DIFAL \u2014 BC: ${N(t.vBCUFFim)} | FCP UF Fim: ${N(t.vFCPUFFim)} | ICMS UF Fim: ${N(t.vICMSUFFim)} | ICMS UF Ini: ${N(t.vICMSUFIni)}`)}a.imp.vTotTrib&&Number(a.imp.vTotTrib)>0&&o.push(`Valor aproximado dos tributos: ${N(a.imp.vTotTrib)}`),a.imp.vTotDFe&&Number(a.imp.vTotDFe)>0&&o.push(`Valor total do documento fiscal (com IBS/CBS): ${N(a.imp.vTotDFe)}`);let r=Da(Q);return o.flatMap(t=>U(t,r,7,!1,e))}function Zt(a,e){let o=Yt(a,e),r=o.length>0?o:[""],t={h:B,draw:(f,C)=>X(f,"Observa\xE7\xF5es gerais",C)},i=Math.max(3,Math.min(r.length,4)),n=r.slice(0,i),l=Math.max(i*fe+.1,1.05),d=(f,C,x,b)=>S(m(g,C,Q,x),"ct-obs",f.map(h).join("<br>"),b,`;font-size:7pt;line-height:${fe}cm`),u=[{h:B+l,draw:(f,C)=>t.draw(f,C)+d(n,f+B,l,C)}];for(let f=i;f<r.length;f++){let C=r[f];u.push({h:fe+.06,lead:t,draw:(x,b)=>S(m(g,x,Q,fe+.06),"ct-td",h(C),b,";font-size:7pt")})}return u}function $t(a){if(a.kind!=="cteOS")return[];let e=a.seguros.length>0?a.seguros.map(o=>[Bt[o.respSeg]??o.respSeg,o.xSeg,o.nApol]):[["","",""]];return xa("Seguro da viagem",[{label:"Respons\xE1vel",w:5},{label:"Nome da seguradora",w:9},{label:"N\xFAmero da ap\xF3lice",w:6}],e)}function _t(a){let e=a.modal;if(a.kind==="cteOS"){let o=e?.kind==="rodoOS"?e:null,r=o?.veic?.prop,t=r!=null;return[{h:B+.72+(t?.72:0),draw:(i,n)=>{let l=i+B,d=[X(i,"Informa\xE7\xF5es espec\xEDficas do modal rodovi\xE1rio",n),p(m(g,l,4.2,.72),"Termo de aut. de fretamento (TAF)",o?.TAF??"",n,{bold:!0,maxPt:8.5}),p(m(g+4.2,l,4.4,.72),"N\xBA de registro estadual",o?.NroRegEstadual??"",n,{maxPt:8.5}),p(m(g+8.6,l,3.2,.72),"Placa do ve\xEDculo",o?.veic?.placa??"",n,{bold:!0,maxPt:8.5}),p(m(g+11.8,l,3.8,.72),"RENAVAM do ve\xEDculo",o?.veic?.RENAVAM??"",n,{maxPt:8.5}),p(m(g+15.6,l,4.4,.72),"CNPJ / CPF propriet\xE1rio",r?.doc?V(r.doc):"",n,{maxPt:8.5})];if(t&&r){let u=l+.72;d.push(p(m(g,u,8.6,.72),"Propriet\xE1rio do ve\xEDculo",r.xNome,n,{maxPt:8})),d.push(p(m(g+8.6,u,5.7,.72),"TAF propriet\xE1rio",r.TAF,n,{maxPt:8})),d.push(p(m(g+14.3,u,5.7,.72),"N\xBA reg. estadual propriet\xE1rio",r.NroRegEstadual,n,{maxPt:8}))}return d.join("")}}]}if(!e)return a.ide.modal==="01"?[{h:B+.72,draw:(o,r)=>X(o,"Informa\xE7\xF5es espec\xEDficas do modal rodovi\xE1rio",r)+p(m(g,o+B,5,.72),"RNTRC da empresa","",r,{bold:!0,maxPt:8.5})+S(m(g+5,o+B,15,.72),"ct-msg","ESSE CONHECIMENTO DE TRANSPORTE ATENDE \xC0 LEGISLA\xC7\xC3O DE TRANSPORTE RODOVI\xC1RIO EM VIGOR",r,";font-size:6.5pt")}]:[];switch(e.kind){case"rodo":{let o=[{h:B+.72,draw:(r,t)=>X(r,"Informa\xE7\xF5es espec\xEDficas do modal rodovi\xE1rio",t)+p(m(g,r+B,5,.72),"RNTRC da empresa",e.RNTRC,t,{bold:!0,maxPt:8.5})+S(m(g+5,r+B,15,.72),"ct-msg","ESSE CONHECIMENTO DE TRANSPORTE ATENDE \xC0 LEGISLA\xC7\xC3O DE TRANSPORTE RODOVI\xC1RIO EM VIGOR",t,";font-size:6.5pt")}];return e.occ.length>0&&o.push(...xa("Ordens de coleta associadas (OCC)",[{label:"S\xE9rie",w:2},{label:"N\xBA OCC",w:3.4,bold:!0},{label:"Emiss\xE3o",w:3},{label:"CNPJ Emitente",w:5.4},{label:"IE",w:4.2},{label:"UF",w:2}],e.occ.map(r=>[r.serie,r.nOcc,y(r.dEmi).date,V(r.CNPJ),r.IE,r.UF]))),o}case"aereo":{let o=a.ide.retira==="0",r=e.cInfManu.map(t=>It[t]??t).join("; ");return[{h:B+2.16,draw:(t,i)=>{let n=t+B,l=n+.72,d=l+.72;return[X(t,"Informa\xE7\xF5es espec\xEDficas do modal a\xE9reo",i),p(m(g,n,6.2,.72),"N\xFAmero operacional do conhecimento a\xE9reo",e.nOCA,i,{bold:!0,maxPt:8.5}),p(m(g+6.2,n,4.4,.72),"Classe",Ft[e.CL]??e.CL,i,{maxPt:8}),p(m(g+10.6,n,4.4,.72),"C\xF3digo da tarifa",e.cTar,i,{maxPt:8}),p(m(g+15,n,5,.72),"Valor da tarifa",e.vTar?N(e.vTar):"",i,{align:"right",maxPt:8.5}),p(m(g,l,6.2,.72),"N\xFAmero da minuta",e.nMinu,i,{maxPt:8.5}),S(m(g+6.2,l,3.2,.72),"f",`<div class="l">RETIRA</div><div class="ct-chk">${Ga(o,"SIM")}${Ga(!o,"N\xC3O")}</div>`,i),p(m(g+9.4,l,10.6,.72),"Dados relativos \xE0 retirada da carga",a.ide.xDetRetira,i,{maxPt:8}),p(m(g,d,5,.72),"Caracter\xEDstica adicional do servi\xE7o",a.compl.xCaracSer,i,{maxPt:8}),p(m(g+5,d,3.6,.72),"Data prevista de entrega",y(e.dPrevAereo).date,i,{align:"center",maxPt:8}),p(m(g+8.6,d,4.2,.72),"Natureza da carga - Dimens\xE3o",e.xDime,i,{maxPt:8}),p(m(g+12.8,d,7.2,.72),"Informa\xE7\xF5es de manuseio",r,i,{maxPt:7.5,minPt:5.5})].join("")}}]}case"aquav":{let o=[];if(e.detCont.length>0)if(e.detCont.some(r=>r.nfes.length>0||r.nfs.length>0)&&a.docs.length===0){let r=a.rem?.doc?V(a.rem.doc):"",t=[];for(let i of e.detCont){let n=i.lacres.join(", ");for(let l of i.nfes)t.push(["NF-e",r,l,n,i.nCont]);for(let l of i.nfs)t.push(["NF",r,`${l.serie}/${l.nDoc}`,n,i.nCont]);i.nfes.length===0&&i.nfs.length===0&&t.push(["","","",n,i.nCont])}o.push(...xa("Detalhamento do container - informa\xE7\xF5es espec\xEDficas do modal aquavi\xE1rio (I)",[{label:"TP Doc.",w:1.5,bold:!0},{label:"CNPJ/CPF Emit.",w:3.4},{label:"S\xE9rie / N\xBA / Chave",w:8.5},{label:"Nro. Lacre",w:3.3},{label:"Nro. Container",w:3.3,bold:!0}],t))}else o.push(...xa("Detalhamento do container - informa\xE7\xF5es espec\xEDficas do modal aquavi\xE1rio (I)",[{label:"Lacre",w:10},{label:"Identifica\xE7\xE3o do container",w:10,bold:!0}],e.detCont.map(r=>[r.lacres.join(", "),r.nCont])));return o.push({h:B+.72,draw:(r,t)=>X(r,"Informa\xE7\xF5es espec\xEDficas do modal aquavi\xE1rio (II)",t)+p(m(g,r+B,7.6,.72),"Identifica\xE7\xE3o do navio / rebocador",e.xNavio,t,{bold:!0,maxPt:8.5})+p(m(g+7.6,r+B,7.4,.72),"Identifica\xE7\xE3o da balsa",e.balsas.join(", "),t,{maxPt:8.5})+p(m(g+15,r+B,5,.72),"Vlr. do AFRMM",e.vAFRMM?N(e.vAFRMM):"",t,{align:"right",bold:!0,maxPt:8.5})}),o}case"ferrov":{let o=[{h:B+.72,draw:(r,t)=>X(r,"Informa\xE7\xF5es espec\xEDficas do modal ferrovi\xE1rio",t)+p(m(g,r+B,3.6,.72),"Tipo de tr\xE1fego",Mt[e.tpTraf]??e.tpTraf,t,{bold:!0,maxPt:8})+p(m(g+3.6,r+B,3.4,.72),"Fluxo ferrovi\xE1rio",e.fluxo,t,{maxPt:8})+p(m(g+7,r+B,4.8,.72),"Ferrovia respons\xE1vel pelo faturamento",Mo[e.respFat]??e.respFat,t,{maxPt:8})+p(m(g+11.8,r+B,4.4,.72),"Ferrovia emitente do CT-e",Mo[e.ferrEmi]??e.ferrEmi,t,{maxPt:8})+p(m(g+16.2,r+B,3.8,.72),"Valor do frete",e.vFrete?N(e.vFrete):"",t,{align:"right",bold:!0,maxPt:8})}];return e.ferroEnv.length>0&&o.push(...xa("Informa\xE7\xF5es das ferrovias envolvidas",[{label:"CNPJ",w:4,bold:!0},{label:"IE",w:3.4},{label:"C\xF3d. Interno",w:3},{label:"Raz\xE3o Social",w:9.6}],e.ferroEnv.map(r=>[V(r.CNPJ),r.IE,r.cInt,r.xNome]))),o}case"duto":{let o=a.imp.icms;return[{h:B+.72,draw:(r,t)=>X(r,"Informa\xE7\xF5es espec\xEDficas do modal dutovi\xE1rio",t)+p(m(g,r+B,3.6,.72),"Valor da tarifa",e.vTar?ma(e.vTar,6):"",t,{align:"right",maxPt:8})+p(m(g+3.6,r+B,3.2,.72),"Data in\xEDcio presta\xE7\xE3o",y(e.dIni).date,t,{align:"center",maxPt:8})+p(m(g+6.8,r+B,3.2,.72),"Data fim presta\xE7\xE3o",y(e.dFim).date,t,{align:"center",maxPt:8})+p(m(g+10,r+B,3.6,.72),"Base de c\xE1lculo",o.vBC?N(o.vBC):"",t,{align:"right",maxPt:8})+p(m(g+13.6,r+B,2.8,.72),"Al\xEDquota",o.pICMS?`${ma(o.pICMS,2)}%`:"",t,{align:"right",maxPt:8})+p(m(g+16.4,r+B,3.6,.72),"Valor do imposto",o.vICMS?N(o.vICMS):"",t,{align:"right",maxPt:8})}]}case"multimodal":{let o=e.indNegociavel==="1",r=[{h:B+.72,draw:(t,i)=>X(t,"Informa\xE7\xF5es espec\xEDficas do transporte multimodal de cargas",i)+p(m(g,t+B,13,.72),"N\xBA do certificado do operador de transporte multimodal (COTM)",e.COTM,i,{bold:!0,maxPt:8.5})+S(m(g+13,t+B,7,.72),"f",`<div class="l">INDICADOR NEGOCI\xC1VEL</div><div class="ct-chk">${Ga(o,"NEGOCI\xC1VEL")}${Ga(!o,"N\xC3O NEGOCI\xC1VEL")}</div>`,i)}];if(e.seg){let t=e.seg;r.push({h:B+.72,draw:(i,n)=>X(i,"Informa\xE7\xF5es do seguro do multimodal",n)+p(m(g,i+B,4.2,.72),"CNPJ da seguradora",t.CNPJ?V(t.CNPJ):"",n,{maxPt:8})+p(m(g+4.2,i+B,6.8,.72),"Nome da seguradora",t.xSeg,n,{maxPt:8})+p(m(g+11,i+B,4.5,.72),"N\xFAmero da ap\xF3lice",t.nApol,n,{maxPt:8})+p(m(g+15.5,i+B,4.5,.72),"N\xFAmero da averba\xE7\xE3o",t.nAver,n,{maxPt:8})})}return r}case"rodoOS":return[]}}function ai(a,e){let o=Q-12.5,r=a.compl.obsCont.map(u=>`${u.xCampo}: ${u.xTexto}`).join(" | "),t=a.compl.obsFisco.map(u=>`${u.xCampo}: ${u.xTexto}`).join(" | "),i=r?U(r,12.5-.2,6.5,!1,e):[],n=t?U(t,o-.2,6.5,!1,e):[],l=Math.max(4,i.length,n.length),d=Math.max(1.3,l*.28+.14);return{h:B+d,draw:(u,f)=>S(m(g,u,12.5,B),"st","Uso exclusivo do emissor do CT-e",f)+S(m(g+12.5,u,o,B),"st","Reservado ao fisco",f)+S(m(g,u+B,12.5,d),"ct-obs",i.map(h).join("<br>"),f,";font-size:6.5pt;line-height:0.28cm")+S(m(g+12.5,u+B,o,d),"ct-obs",n.map(h).join("<br>"),f,";font-size:6.5pt;line-height:0.28cm")}}function ei(a,e={}){let o=e.fontFamily??"times",r={font:o,dy:0,logoDataUri:e.logoDataUri},t=e.cte?.canhoto!==!1?Dt(a,r):{html:"",nextY:Ce},i=t.nextY+Ao+.12,n=Ce+Ao+.12,l=[];a.ide.tpAmb==="2"&&a.ide.tpEmis==="5"&&l.push({h:.44,draw:(T,R)=>S(m(g,T,Q,.44),"ct-hom-bar","EMITIDO EM AMBIENTE DE HOMOLOGA\xC7\xC3O \u2013 SEM VALOR FISCAL",R)}),l.push(zt(a)),l.push(...qt(a));let d=Vt(a);d&&l.push(d),l.push(Ut(a)),l.push(Jt(a)),l.push(...Ht(a)),l.push(...Qt(a)),l.push(...Xt(a)),l.push(...Kt(a));let u=Wt(a);u&&l.push(u),l.push(...Zt(a,o)),l.push(...$t(a)),l.push(..._t(a)),l.push(ai(a,o));let f=Ot(l,i,n),C=f.length,x=a.ide.tpAmb==="2"?'<div class="wm">SEM VALOR FISCAL</div>':"",b=f.map((T,R)=>{let k=R===0?t.nextY:Ce,sa=Et(a,r,e,k,R+1,C),na=T.map(z=>z.atom.draw(z.y,r)).join("");return`<section class="page">${R===0?t.html:""}${sa}${na}${x}</section>`}).join(`
`),v=a.kind==="cteOS"?"DACTE OS":"DACTE",w=e.title??`${v} ${a.chave}`;return`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(w)}</title><style>${xt(o)}</style></head><body>
${b}
</body></html>`}function oi(a){return I(a,"infUnidTransp").map(e=>({tpUnidTransp:s(e,"tpUnidTransp"),idUnidTransp:s(e,"idUnidTransp"),cargas:I(e,"infUnidCarga").map(o=>({tpUnidCarga:s(o,"tpUnidCarga"),idUnidCarga:s(o,"idUnidCarga")}))}))}function ri(a){let e=[];for(let o of I(a,"infMunDescarga"))for(let[r,t,i]of[["infCTe","CT-e","chCTe"],["infNFe","NF-e","chNFe"],["infMDFeTransp","MDF-e","chMDFe"]])for(let n of I(o,r))e.push({tipo:t,chave:s(n,i),unidTransp:oi(n)});return e}function Fo(a){return{placa:s(a,"placa"),RENAVAM:s(a,"RENAVAM"),RNTRC:s(a,"prop","RNTRC")}}function ti(a){let e=c(a,"veicTracao");return{kind:"rodo",RNTRC:s(a,"infANTT","RNTRC"),veicTracao:e?Fo(e):null,veicReboque:I(a,"veicReboque").map(Fo),condutores:I(e,"condutor").map(o=>({xNome:s(o,"xNome"),CPF:s(o,"CPF")})),valePedagio:I(ja(a,"infANTT","valePed"),"disp").map(o=>({responsavel:s(o,"CNPJPg")||s(o,"CPFPg"),CNPJForn:s(o,"CNPJForn"),nCompra:s(o,"nCompra")}))}}function ii(a){return{kind:"aereo",nac:s(a,"nac"),matr:s(a,"matr"),nVoo:s(a,"nVoo"),dVoo:s(a,"dVoo"),cAerEmb:s(a,"cAerEmb"),cAerDes:s(a,"cAerDes")}}function si(a){let e=(o,r,t)=>I(a,o).map(i=>({cod:s(i,r),nome:s(i,t)}));return{kind:"aquav",cEmbar:s(a,"cEmbar"),xEmbar:s(a,"xEmbar"),termCarreg:e("infTermCarreg","cTermCarreg","xTermCarreg"),termDescarreg:e("infTermDescarreg","cTermDescarreg","xTermDescarreg"),transpVazia:I(a,"infUnidTranspVazia").map(o=>({id:s(o,"idUnidTranspVazia"),tipo:s(o,"tpUnidTranspVazia")})),cargaVazia:I(a,"infUnidCargaVazia").map(o=>({id:s(o,"idUnidCargaVazia"),tipo:s(o,"tpUnidCargaVazia")}))}}function ni(a){let e=c(a,"trem");return{kind:"ferrov",xPref:s(e,"xPref"),dhTrem:s(e,"dhTrem"),xOri:s(e,"xOri"),xDest:s(e,"xDest"),qVag:s(e,"qVag"),vagoes:I(a,"vag").map(o=>({serie:s(o,"serie"),nVag:s(o,"nVag"),nSeq:s(o,"nSeq"),TU:s(o,"TU")}))}}function li(a){let e=c(a,"rodo");if(e)return ti(e);let o=c(a,"aereo");if(o)return ii(o);let r=c(a,"aquav");if(r)return si(r);let t=c(a,"ferrov");return t?ni(t):null}function di(a){let e=a.documentElement,o,r=null;e.localName==="mdfeProc"?(o=c(e,"MDFe"),r=c(e,"protMDFe")):e.localName==="MDFe"&&(o=e);let t=c(o,"infMDFe");if(!o||!t)throw new da("unsupported-document",`Expected an MDF-e (mdfeProc/MDFe), got <${e.localName}>`);let i=c(t,"ide"),n=c(t,"emit"),l=c(t,"tot"),d=c(t,"infAdic");return{chave:(t.getAttribute("Id")??"").replace(/^MDFe/,"")||s(r,"infProt","chMDFe"),versao:t.getAttribute("versao")??"",ide:{tpAmb:s(i,"tpAmb"),tpEmis:s(i,"tpEmis"),mod:s(i,"mod"),serie:s(i,"serie"),nMDF:s(i,"nMDF"),modal:s(i,"modal"),dhEmi:s(i,"dhEmi"),UFIni:s(i,"UFIni"),UFFim:s(i,"UFFim")},emit:{doc:Ca(n),xNome:s(n,"xNome"),xFant:s(n,"xFant"),ender:Ua(c(n,"enderEmit")),IE:s(n,"IE"),IEST:"",IM:""},tot:{qCTe:s(l,"qCTe"),qNFe:s(l,"qNFe"),qMDFe:s(l,"qMDFe"),cUnid:s(l,"cUnid"),qCarga:s(l,"qCarga")},docs:ri(c(t,"infDoc")),modal:li(c(t,"infModal")),infAdic:{infAdFisco:s(d,"infAdFisco"),infCpl:s(d,"infCpl")},qrCod:s(o,"infMDFeSupl","qrCodMDFe"),prot:Ke(r)}}function ui(a){return ao(a)+`
.me .nome { font-size: 11pt; font-weight: bold; line-height: 1.15; white-space: nowrap }
.me .end { font-size: 8pt; line-height: 1.3; white-space: nowrap }
.me .ids { font-size: 8pt; line-height: 1.3; white-space: nowrap }
.ttl2 { font-size: 9.5pt; line-height: 0.5cm; white-space: nowrap }
.tt { font-size: 10pt; font-weight: bold; line-height: 0.6cm; white-space: nowrap }
.th { font-size: 6.5pt; font-weight: bold; line-height: 0.45cm; padding: 0 0.08cm; white-space: nowrap; overflow: hidden }
.td { padding: 0 0.08cm; white-space: nowrap; overflow: hidden }
.sm { font-size: 6pt; text-transform: uppercase; white-space: nowrap }
.url { font-size: 8pt; line-height: 0.45cm; white-space: nowrap }
.b.nb.rule { height: 0; border-top: 0.5pt dashed #666 }
.b.nb.rule.solid { border-top: 0.5pt solid #000 }
.b.cont { background: #000; color: #fff; font-size: 8pt; line-height: 1.25; padding: 0.1cm 0.15cm }
.b.hom { font-size: 8pt; font-weight: bold; text-align: center; text-transform: uppercase; line-height: 1.2; padding: 0.08cm 0.1cm }
.qr { display: block }
`}var Z=.5,ba=20,fi=Z+ba,mi=29,za=2.6,Ae=.5,Pa=.6,_a=.45,pe=6,Xo=.25,He=2.4,ce=.36,ee=.3,G={l:Z,w:9},W={l:Z+9.4,w:10.6},Ko=4.8,pi="https://dfe-portal.svrs.rs.gov.br/mdfe/consulta",ci="https://dfe-portal.svrs.rs.gov.br/mdfe/QRCode",xi={rodo:"Modelo Rodovi\xE1rio de Carga",aereo:"Modelo A\xE9reo de Carga",aquav:"Modelo Aquavi\xE1rio de Carga",ferrov:"Modelo Ferrovi\xE1rio de Carga"},Ci={1:"rodo",2:"aereo",3:"aquav",4:"ferrov"},Wo={1:"Rodovi\xE1rio Tra\xE7\xE3o",2:"Rodovi\xE1rio Reboque",3:"Navio",4:"Balsa",5:"Aeronave",6:"Vag\xE3o",7:"Outros"},Yo={1:"Container",2:"ULD",3:"Pallet",4:"Outros"},q=(a,e,o,r)=>({l:a,t:e,w:o,h:r});function Zo(a){let{date:e,time:o}=y(a);return[e,o].filter(Boolean).join(" ")}function $o(a){let e=Number(a);return a.trim()===""||!Number.isFinite(e)?a:e.toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:4})}function gi(a,e){let{date:o,time:r}=y(e),t=/(Z|[+-]\d{2}:\d{2})$/.exec(e.trim())?.[1]??"",i=o?`${o}${r?` \xE0s ${r}${t==="Z"?"+00:00":t}`:""}`:"";return[a,i].filter(Boolean).join(" - ")}function hi(a){let e=/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(a.trim());if(!e)return"DD/MM/AAAA HH:MM";let o=new Date(Date.UTC(Number(e[1]),Number(e[2])-1,Number(e[3])+7,Number(e[4]??0),Number(e[5]??0))),r=t=>String(t).padStart(2,"0");return`${r(o.getUTCDate())}/${r(o.getUTCMonth()+1)}/${o.getUTCFullYear()} ${r(o.getUTCHours())}:${r(o.getUTCMinutes())}`}var Si=(a,e)=>[Wo[a]??a,e].filter(Boolean).join(" "),Pi=(a,e)=>[Yo[a]??a,e].filter(Boolean).join(" "),eo=a=>a.cols.reduce((e,o)=>e+o.w,0);function bi(a,e,o){let r=a.l,t="";for(let i of a.cols){let n=D(i.label,i.w-.16,6.5,5,!0,o.font);t+=S(q(r,e,i.w,_a),`nb th${i.align==="r"?" r":""}`,h(i.label),o,n<6.5?`;font-size:${n}pt`:""),r+=i.w}return t+S(q(a.l,e+_a,eo(a),0),"nb rule solid","",o)}function _o(a,e,o){let r=a.w-.16;return Ha(e,pe,a.bold,o)<=r?{lines:[e],pt:D(e,r,9,pe,a.bold,o)}:{lines:U(e,r,pe,a.bold,o),pt:pe}}function vi(a,e,o){let r=Math.max(...a.cols.map((t,i)=>_o(t,e[i]??"",o).lines.length));return r>1?Math.max(Ae,r*Xo+.1):Ae}function Ai(a,e,o,r,t){let i=a.l,n="";return a.cols.forEach((l,d)=>{let u=_o(l,e[d]??"",t.font),f=u.lines.length>1;n+=S(q(i,o,l.w,r),`nb td${l.align==="r"?" r":""}${l.bold?" bold":""}`,u.lines.map(h).join("<br>"),t,`;font-size:${u.pt}pt;line-height:${f?Xo:Ae}cm${f?";padding-top:0.05cm":""}`),i+=l.w}),n+S(q(a.l,o+r,eo(a),0),"nb rule","",t)}function ar(a,e){let o=a.filter(d=>d.rows.length>0);if(o.length===0)return[];let r=Math.max(...o.map(d=>d.rows.length)),t={h:_a,draw:(d,u)=>o.map(f=>bi(f,d,u)).join("")},i=(d,u)=>{let f=Math.max(...o.map(C=>C.rows[d]?vi(C,C.rows[d],e):Ae));return{h:f,lead:u,draw:(C,x)=>o.map(b=>b.rows[d]?Ai(b,b.rows[d],C,f,x):"").join("")}},n=i(0),l=[{h:ee+Pa+_a+n.h,draw:(d,u)=>{let f=d+ee;return o.map(C=>C.title?S(q(C.l,f,eo(C),Pa),"nb tt",h(C.title),u):"").join("")+t.draw(f+Pa,u)+n.draw(f+Pa+_a,u)}}];for(let d=1;d<r;d++)l.push(i(d,t));return l}function Mi(a,e){let o=e.length?e:[""],r=i=>({h:ce,draw:(n,l)=>S(q(Z,n,ba,ce),"nb td",h(i),l,`;font-size:8pt;line-height:${ce}cm`)}),t=r(o[0]);return[{h:ee+Pa+.1+ce,draw:(i,n)=>{let l=i+ee;return S(q(Z,l,ba,Pa),"nb tt",h(a),n)+S(q(Z,l+Pa,ba,0),"nb rule solid","",n)+t.draw(l+Pa+.1,n)}},...o.slice(1).map(r)]}function Bi(a,e){let o=[[]],r=e;for(let t of a){let i=o[o.length-1];r+t.h>mi&&i.length>0&&(i=[],o.push(i),r=Ko,t.lead&&(i.push({y:r,atom:t.lead}),r+=t.lead.h)),i.push({y:r,atom:t}),r+=t.h}return o}function Fi(a,e){if(!a)return[];let o=r=>ar(r,e);switch(a.kind){case"rodo":{let r=[...a.veicTracao?[a.veicTracao]:[],...a.veicReboque],t={l:G.l,title:"Ve\xEDculo",cols:[{label:"Placa",w:3,bold:!0},{label:"RNTRC",w:5.9,bold:!0}],rows:r.map(l=>[l.placa,l.RNTRC||a.RNTRC])},i={l:W.l,title:"Condutor",cols:[{label:"CPF",w:3,bold:!0},{label:"Nome",w:7.6,bold:!0}],rows:a.condutores.map(l=>[Ye(l.CPF),l.xNome])},n={l:Z,title:"Vale Ped\xE1gio",cols:[{label:"Respons\xE1vel CNPJ/CPF",w:4.5},{label:"Fornecedor CNPJ",w:4.5},{label:"N\xBA Comprovante",w:5}],rows:a.valePedagio.map(l=>[V(l.responsavel),V(l.CNPJForn),l.nCompra])};return[...o([t,i]),...o([n])]}case"aereo":return[...o([{l:G.l,title:"Aeronave",cols:[{label:"Marca de Nacionalidade",w:4.5,bold:!0},{label:"Marca de Matr\xEDcula",w:4.4,bold:!0}],rows:[[a.nac,a.matr]]},{l:W.l,title:"Voo",cols:[{label:"N\xFAmero",w:5.3,bold:!0},{label:"Data",w:5.3,bold:!0}],rows:[[a.nVoo,y(a.dVoo).date||a.dVoo]]}]),...o([{l:Z,title:"Aer\xF3dromo",cols:[{label:"Embarque",w:9.9,bold:!0},{label:"Destino",w:10.1,bold:!0}],rows:[[a.cAerEmb,a.cAerDes]]}])];case"aquav":{let r=(i,n,l)=>({l:n,title:i,cols:[{label:"C\xF3digo",w:2.4},{label:"Nome",w:(n===G.l?G.w:W.w)-2.4}],rows:l.map(d=>[d.cod,d.nome])}),t=(i,n,l,d)=>({l:n,title:i,cols:[{label:"Identifica\xE7\xE3o",w:l/2},{label:"Tipo",w:l/2}],rows:d.map(u=>[u.id,u.tipo])});return[...o([{l:Z,title:"Embarca\xE7\xE3o",cols:[{label:"C\xF3digo - Nome",w:ba,bold:!0}],rows:[[[a.cEmbar,a.xEmbar].filter(Boolean).join(" - ")]]}]),...o([r("Terminal de carregamento",G.l,a.termCarreg),r("Terminal de descarregamento",W.l,a.termDescarreg)]),...o([t("Unidade de transporte vazia",G.l,G.w,a.transpVazia.map(i=>({id:i.id,tipo:Wo[i.tipo]??i.tipo}))),t("Unidade de carga vazia",W.l,W.w,a.cargaVazia.map(i=>({id:i.id,tipo:Yo[i.tipo]??i.tipo})))])]}case"ferrov":{let r=(d,u,f)=>({l:d,title:f,cols:[{label:"S\xE9rie de ident.",w:2.6},{label:"N\xFAm. ident.",w:3},{label:"Seq",w:1.4},{label:"Ton. \xDAtil",w:2,align:"r"}],rows:u}),t=a.vagoes.map(d=>[d.serie,d.nVag,d.nSeq,$o(d.TU)]),i=Math.ceil(t.length/2),n=r(G.l,t.slice(0,i),"Informa\xE7\xF5es dos vag\xF5es"),l=r(W.l,t.slice(i));return[...o([{l:Z,title:"Informa\xE7\xF5es da composi\xE7\xE3o do trem",cols:[{label:"Prefixo do trem",w:4,bold:!0},{label:"Data e hora",w:5,bold:!0},{label:"Origem do trem",w:4,bold:!0},{label:"Destino do trem",w:4,bold:!0},{label:"Qtd. de vag\xF5es carregados",w:3,bold:!0}],rows:[[a.xPref,Zo(a.dhTrem),a.xOri,a.xDest,a.qVag]]}]),...o([n,l])]}}}function Ti(a,e){let o=t=>ar(t,e),r=[];for(let t of a){let i=`${t.tipo}  ${Aa(t.chave)}`;t.unidTransp.length===0&&r.push([i,"",""]),t.unidTransp.forEach((n,l)=>r.push([l===0?i:"",Si(n.tpUnidTransp,n.idUnidTransp),n.cargas.map(d=>Pi(d.tpUnidCarga,d.idUnidCarga)).join(", ")]))}return o([{l:Z,title:"Informa\xE7\xF5es da Composi\xE7\xE3o da Carga",cols:[{label:"Informa\xE7\xF5es dos documentos fiscais vinculados ao manifesto",w:10},{label:"Informa\xE7\xF5es da unidade de transporte",w:5},{label:"Informa\xE7\xF5es da unidade de carga",w:5}],rows:r}])}function Ii(a){return a.qrCod?a.qrCod:a.ide.tpEmis==="2"||a.chave===""?"":`${ci}?chMDFe=${a.chave}&tpAmb=${a.ide.tpAmb||"1"}`}function wi(a,e,o,r){let t=_e(a),i=f=>/^(CEP|Fone): /.test(f),n=[...t.filter(f=>!i(f)),t.filter(i).join("   ")].filter(Boolean),l=[`CNPJ/CPF: ${V(a.emit.doc)}`,a.emit.IE?`IE: ${a.emit.IE}`:"",o?`RNTRC: ${o}`:""].filter(Boolean).join("   "),d=(f,C,x)=>{let b=U(a.emit.xNome,e,f,!0,r).slice(0,2),v=x.flatMap(R=>U(R,e,C,!1,r)),w=D(l,e,C,5,!0,r),T=(b.length*f*1.15+v.length*C*1.3+w*1.3)*Te;return{nome:b,end:v,nomePt:f,endPt:C,idsPt:w,h:T}},u=d(11,8,t);u.h>He&&(u=d(11,8,n));for(let f=1;u.h>He&&f<=6;f++)u=d(11-f*.5,Math.max(6,8-f*.5),n);return u}function Ri(a,e,o,r){let t=Ie(e.logoDataUri),i=t?3.4:0,n=ba-za-.4-i,l=a.modal?.kind==="rodo"?a.modal.RNTRC:"",d=wi(a,n,l,e.font),u=(w,T)=>w===T?"":` style="font-size:${w}pt"`,f=[`<b>CNPJ/CPF:</b> ${h(V(a.emit.doc))}`,a.emit.IE?`<b>IE:</b> ${h(a.emit.IE)}`:"",l?`<b>RNTRC:</b> ${h(l)}`:""].filter(Boolean).join("&nbsp;&nbsp;&nbsp;"),C=Ii(a),x=[];t&&x.push(S(q(Z,.5,3.2,2.3),"nb",`<img alt="" src="${h(t)}" style="max-width:3.2cm;max-height:2.3cm;object-fit:contain">`,e)),x.push(S(q(Z+i,.5,n,He),"nb me",`<div class="nome"${u(d.nomePt,11)}>${d.nome.map(h).join("<br>")}</div><div class="end"${u(d.endPt,8)}>${d.end.map(h).join("<br>")}</div><div class="ids"${u(d.idsPt,8)}>${f}</div>`,e)),C&&x.push(S(q(fi-za,.5,za,za),"nb",$e(C,{sizeCm:za,label:"QR Code de consulta do MDF-e"}),e)),x.push(S(q(Z,3.05,ba-za,.5),"nb ttl2","<b>DAMDFE</b> - Documento Auxiliar de Manifesto Eletr\xF4nico de Documentos Fiscais",e));let b=[["Modelo",a.ide.mod||"58",1.7],["S\xE9rie",a.ide.serie,1.7],["N\xFAmero",a.ide.nMDF,2.8],["FL",`${o}/${r}`,1.7],["Data e hora de emiss\xE3o",Zo(a.ide.dhEmi),4.6,!0],["UF Carreg.",a.ide.UFIni,2.6,!0],["UF Descarreg.",a.ide.UFFim,2.6,!0]],v=Z;for(let[w,T,R,k]of b)x.push(p(q(v,3.65,R,.85),w,T,e,{bold:k===!0})),v+=R;return x.join("")}function Ni(a,e,o){let r=a.modal?.kind??Ci[a.ide.modal]??"",t=[],i=Ko;t.push(S(q(G.l,i,G.w,.6),"nb tt",h(xi[r]??"Modelo de Carga"),e,";font-size:12pt"));let n=r==="aquav"||a.tot.qMDFe!=="",l=a.tot.cUnid==="02"?"Peso total (Ton)":"Peso total (Kg)",d=2,u=[["Qtd. CT-e",a.tot.qCTe||"0",d],["Qtd. NF-e",a.tot.qNFe||"0",d]];n&&u.push(["Qtd. MDF-e Ref.",a.tot.qMDFe||"0",2.4]);let f=u.reduce((w,T)=>w+T[2],0);u.push([l,$o(a.tot.qCarga),G.w-f]);let C=G.l;for(let[w,T,R]of u)t.push(p(q(C,i+.7,R,.85),w,T,e,{bold:!0})),C+=R;t.push(S(q(W.l,i,W.w,.35),"nb sm","Controle do fisco",e)),t.push(S(q(W.l,i+.4,W.w,1.8),"nb",ae(a.chave,{widthCm:9,heightCm:1.8,label:`Chave de acesso ${a.chave}`}),e)),t.push(p(q(W.l,i+2.35,W.w,.85),"Chave de acesso",Aa(a.chave),e,{bold:!0,minPt:e.font==="courier"?6.5:7})),t.push(S(q(W.l,i+3.3,W.w,.45),"nb url",`Consulte em <b>${h(pi)}</b>`,e));let x=o.protocol?{nProt:o.protocol.nProt,dt:o.protocol.dateTime}:a.prot?{nProt:a.prot.nProt,dt:a.prot.dhRecbto}:null,b=a.ide.tpEmis==="2"&&!x,v=i+2.35;if(b){let w=`<b>EMISS\xC3O EM CONTING\xCANCIA.</b> Obrigat\xF3ria a autoriza\xE7\xE3o em 168 horas ap\xF3s esta emiss\xE3o (${hi(a.ide.dhEmi)})`;t.push(S(q(G.l,v,G.w,.35),"nb sm","Protocolo de autoriza\xE7\xE3o",e)),t.push(S(q(G.l,v+.4,G.w,1.2),"cont",w,e)),v+=1.75}else t.push(p(q(G.l,v,G.w,.85),"Protocolo de autoriza\xE7\xE3o",x?gi(x.nProt,x.dt):"MDF-e sem protocolo de autoriza\xE7\xE3o",e,{bold:!0})),v+=1;return a.ide.tpAmb==="2"&&(t.push(S(q(G.l,v,G.w,.7),"hom","EMITIDO EM AMBIENTE DE HOMOLOGA\xC7\xC3O \u2013 SEM VALOR FISCAL",e)),v+=.85),{html:t.join(""),end:Math.max(v,i+3.75)+ee}}function Di(a,e){let o=Da(ba);return[a.infAdic.infAdFisco,a.infAdic.infCpl].filter(r=>r.trim()!=="").flatMap(r=>U(r,o,8,!1,e.font))}function Li(a,e={}){let o=e.fontFamily??"times",r={font:o,dy:0,logoDataUri:e.logoDataUri},t=Ni(a,r,e),i=[...Fi(a.modal,o),...a.ide.tpEmis==="2"?Ti(a.docs,o):[],...Mi("Observa\xE7\xF5es",Di(a,r))],n=Bi(i,t.end),l=n.length,d=a.ide.tpAmb==="2"?'<div class="wm">SEM VALOR FISCAL</div>':"",u=n.map((C,x)=>{let b=C.map(v=>v.atom.draw(v.y,r)).join("");return`<section class="page">${Ri(a,r,x+1,l)}${x===0?t.html:""}${b}${d}</section>`}).join(`
`),f=e.title??`DAMDFE ${a.chave}`;return`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(f)}</title><style>${ui(o)}</style></head><body>
${u}
</body></html>`}var ka=a=>`${Math.round(a*100)/100}mm`;function Ei(a,e,o,r,t){return`
@page { size: ${ka(e)} ${ka(o)}; margin: 0 }
* { box-sizing: border-box }
html, body { margin: 0; padding: 0 }
body { font-family: ${Ho[a]}; font-size: 8pt; color: #000; background: #fff; -webkit-print-color-adjust: exact; print-color-adjust: exact }
.page { position: relative; width: ${ka(e)}; height: ${ka(o)}; padding: ${ka(t)} ${ka(r)} 0; overflow: hidden; background: #fff }
@media screen {
  body { background: #8a8a8a; padding: 16px 0 }
  .page { margin: 0 auto 16px; box-shadow: 0 1px 6px rgba(0,0,0,.5) }
}
.ln { white-space: nowrap; overflow: hidden }
.c { text-align: center }
.r { text-align: right }
.bold { font-weight: bold }
.ln.pair, .ln.row { display: flex; justify-content: space-between }
.ln > span { flex: none; white-space: nowrap; overflow: hidden }
.ln.row > span.r { text-align: right }
.hd { display: flex; align-items: center; gap: 2mm; overflow: hidden }
.hd img { flex: none; width: 18mm; max-height: 18mm; object-fit: contain }
.hd .hdt { flex: 1; min-width: 0 }
.cont { display: flex; flex-direction: column; justify-content: center; align-items: center; overflow: hidden;
  background: repeating-linear-gradient(to bottom, #fff 0 0.35mm, #000 0.35mm 0.5mm) }
.cont > div { background: #fff; padding: 0 2mm; font-weight: bold; white-space: nowrap; line-height: 1.2 }
.qrw { display: flex; justify-content: center; overflow: hidden }
.qr { display: block }
`}var To=4,Io=3,Oi=5,qi=56,zi=210,ki=Te*10,ge=1.6,Va=1.2,wo=18,Gi=22,Vi=.4,Ui={"01":"Dinheiro","02":"Cheque","03":"Cart\xE3o de Cr\xE9dito","04":"Cart\xE3o de D\xE9bito","05":"Cart\xE3o da Loja (Private Label), Credi\xE1rio Digital, Outros Credi\xE1rios",10:"Vale Alimenta\xE7\xE3o",11:"Vale Refei\xE7\xE3o",12:"Vale Presente",13:"Vale Combust\xEDvel",14:"Duplicata Mercantil",15:"Boleto Banc\xE1rio",16:"Dep\xF3sito Banc\xE1rio",17:"Pagamento Instant\xE2neo (PIX) - Din\xE2mico",18:"TED (Transfer\xEAncia Eletr\xF4nica Dispon\xEDvel)",19:"Programa de fidelidade, Cashback, Cr\xE9dito Virtual",20:"Pagamento Instant\xE2neo (PIX) - Est\xE1tico",21:"Cr\xE9dito em Loja",22:"Pagamento Eletr\xF4nico n\xE3o Informado - falha de hardware do sistema emissor",23:"Pagamento Instant\xE2neo (PIX) - Autom\xE1tico",24:'TEF - "Book Transfer"',90:"Sem Pagamento",91:"Pagamento Posterior",99:"Outros"},va=a=>`${Math.round(a*100)/100}mm`,Qe=a=>Math.round(a*ki*1.22*100)/100,he=a=>a.trim()===""?0:Number(a)||0;function er(a){let{date:e,time:o}=y(a);return[e,o].filter(Boolean).join(" ")}var Ro=/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?(Z|[+-]\d{2}:\d{2})$/,No=a=>a==="Z"?0:(a[0]==="-"?-1:1)*(Number(a.slice(1,3))*60+Number(a.slice(4,6)));function Ji(a,e){let o=Ro.exec(a.trim()),r=Ro.exec(e.trim())?.[7];if(!o||!r)return er(a);let t=Date.UTC(Number(o[1]),Number(o[2])-1,Number(o[3]),Number(o[4]),Number(o[5]),Number(o[6]??0)),i=new Date(t-No(o[7])*6e4+No(r)*6e4),n=l=>String(l).padStart(2,"0");return`${n(i.getUTCDate())}/${n(i.getUTCMonth()+1)}/${i.getUTCFullYear()} ${n(i.getUTCHours())}:${n(i.getUTCMinutes())}:${n(i.getUTCSeconds())}`}function Do(a,e,o){let r=Number(a);return a.trim()===""||!Number.isFinite(r)?a:r.toLocaleString("pt-BR",{minimumFractionDigits:e,maximumFractionDigits:o})}function Xe(a){return[...[a.xLgr,a.nro,a.xCpl,a.xBairro,a.xMun,a.UF].filter(Boolean),a.CEP?`CEP: ${ie(a.CEP)}`:""].filter(Boolean).join(", ")}var Me=class{constructor(e,o){this.w=e,this.font=o}w;font;parts=[];h=0;width(e,o,r=!1){return Ha(e,o,r,this.font)*10}wrap(e,o,r=!1,t=this.w){return U(e,t/10+1e-6,o,r,this.font)}line(e,o,r=""){let t=Qe(o);this.parts.push(`<div class="ln${r?` ${r}`:""}" style="height:${va(t)};line-height:${va(t)};font-size:${o}pt">${e}</div>`),this.h+=t}block(e,o){this.parts.push(e),this.h+=o}gap(e=ge){this.block(`<div style="height:${va(e)}"></div>`,e)}after(e,o){let r=this.parts.length,t=this.h;this.gap(e),o(),this.parts.length===r+1&&(this.parts.length=r,this.h=t)}text(e,o,r={}){let t=this.wrap(e,o,r.bold||!!r.lead),i=[r.align??"",r.bold?"bold":""].filter(Boolean).join(" ");t.forEach((n,l)=>{let d=l===0&&r.lead&&n.startsWith(r.lead)?`<b>${h(r.lead)}</b>${h(n.slice(r.lead.length))}`:h(n);this.line(d,o,i)})}pair(e,o,r,t=!1){let i=f=>this.width(e,f,t)+Va+this.width(o,f,t)<=this.w,n=r;for(;n>r-1.5&&!i(n);)n-=.5;i(n)||(n=r);let l=this.width(o,n,t),d=this.wrap(e,n,t,Math.max(this.w-l-Va,this.w*.4)),u=`pair${t?" bold":""}`;d.forEach((f,C)=>this.line(`<span>${h(f)}</span>${C===0?`<span>${h(o)}</span>`:""}`,n,u))}};function yi(a,e,o){let r=Ie(o),t=new Me(r?a.w-wo-2:a.w,a.font),i=r?void 0:"c",n=8,l=`CNPJ: ${V(e.emit.doc)}`,d=e.emit.xNome;if(t.width(`${l} ${d}`,n,!0)<=t.w?t.line(`${h(l)} <b>${h(d)}</b>`,n,i):(t.text(l,n,{align:i}),t.text(d,n,{align:i,bold:!0})),t.text(Xe(e.emit.ender),7.5,{align:i}),t.text("Documento Auxiliar da Nota Fiscal de Consumidor Eletr\xF4nica",7.5,{align:i}),!r){a.block(t.parts.join(""),t.h);return}let u=Math.max(wo,t.h);a.block(`<div class="hd" style="height:${va(u)}"><img alt="" src="${h(r)}"><div class="hdt">${t.parts.join("")}</div></div>`,u)}function ji(a){let e="EMITIDA EM CONTING\xCANCIA",o="Pendente de autoriza\xE7\xE3o",r=D(e,(a.w-6)/10,11,7,!0,a.font),t=D(o,(a.w-6)/10,7.5,6,!0,a.font),i=Qe(r)+Qe(t)+1.6;a.block(`<div class="cont" style="height:${va(i)}"><div style="font-size:${r}pt">${e}</div><div style="font-size:${t}pt">${o}</div></div>`,i)}function Hi(a,e){let o={cod:"C\xF3digo",desc:"Descri\xE7\xE3o",q:"Qtde",un:"UN",vu:"Vl Unit",vt:"Vl Total"},r=e.itens.map(C=>({cod:C.cProd,desc:C.xProd,q:Do(C.qCom,0,4),un:C.uCom,vu:Do(C.vUnCom,2,10),vt:L(C.vProd)})),t=C=>Math.max(...[o,...r].map(x=>a.width(x[C],7,x===o)))+Va,i=t("q"),n=t("un"),l=t("vu"),d=t("vt"),u=Math.min(t("cod"),a.w*.22),f=a.w-u-i-n-l-d;if(f>=a.w*.3){let C=[["cod",u,!1],["desc",f,!1],["q",i,!0],["un",n,!1],["vu",l,!0],["vt",d,!0]],x=(b,v)=>a.line(C.map(([w,T,R],k)=>`<span${R?' class="r"':""} style="width:${va(T)};padding-${k===0?"right":"left"}:${va(Va)}">${h(b[w]??"")}</span>`).join(""),7,v);x(o,"row bold");for(let b of r){let v=a.wrap(b.cod,7,!1,u-Va),w=a.wrap(b.desc,7,!1,f-Va),T=Math.max(v.length,w.length,1);for(let R=0;R<T;R++)x(R===0?{...b,cod:v[0]??"",desc:w[0]??""}:{cod:v[R]??"",desc:w[R]??""},"row")}return}a.text("C\xF3digo Descri\xE7\xE3o",7,{bold:!0}),a.pair("Qtde UN x Vl Unit","Vl Total",7,!0);for(let C of r)a.text(`${C.cod} ${C.desc}`,7),a.pair(`${C.q} ${C.un} x ${C.vu}`,C.vt,7)}function Qi(a,e){let o=e.total;a.pair("Qtde. total de itens",String(e.itens.length),8),a.pair("Valor total R$",L(o.vProd),8);let r=[["Desconto R$",o.vDesc],["Frete R$",o.vFrete],["Seguro R$",o.vSeg],["Outras despesas R$",o.vOutro]],t=!1;for(let[i,n]of r)he(n)!==0&&(a.pair(i,L(n),8),t=!0);(t||he(o.vNF)!==he(o.vProd))&&a.pair("Valor a Pagar R$",L(o.vNF),8,!0),a.gap(.8),a.pair("FORMA PAGAMENTO","VALOR PAGO R$",8);for(let i of e.pag.detPag)a.pair(i.xPag||Ui[i.tPag]||i.tPag,L(i.vPag),8);e.pag.vTroco!==""&&a.pair("Troco R$",L(e.pag.vTroco),8)}function Xi(a,e){a.text("Consulte pela Chave de Acesso em",7.5,{align:"c",bold:!0}),e.supl.urlChave&&a.text(e.supl.urlChave,7.5,{align:"c"});let o=Aa(e.chave),r=D(o,a.w/10,8,6,!1,a.font);if(a.width(o,r)<=a.w){a.line(h(o),r,"c");return}let t=o.split(" "),i=[t.slice(0,6).join(" "),t.slice(6).join(" ")],n=D(i[0],a.w/10,8,6,!1,a.font);for(let l of i)a.line(h(l),n,"c")}function Ki(a,e){let o=e.dest,r=e.entrega,t=o?.doc??"",i=o?.xNome??"",n=r?.xNome&&r.xNome!==i?`${r.xNome}, `:"",l=r?`Entrega: ${n}${Xe(r)}`:o&&o.ender.xLgr?Xe(o.ender):"";if(!t&&!i&&!l){a.text("CONSUMIDOR N\xC3O IDENTIFICADO",7.5,{align:"c",bold:!0});return}let d=["CONSUMIDOR",[t?o?.docTipo==="idEstrangeiro"?`Id. Estrangeiro: ${t}`:`${o?.docTipo==="CPF"?"CPF":"CNPJ"}: ${V(t)}`:"",i,l].filter(Boolean).join(" - ")].filter(Boolean).join(" ");a.text(d,7.5,{align:"c",lead:"CONSUMIDOR"})}function Wi(a,e,o,r){let t=e.ide.nNF.replace(/\D/g,"").padStart(9,"0"),i=e.ide.serie.replace(/\D/g,"").padStart(3,"0"),n=`NFC-e n\xBA ${t} S\xE9rie ${i} ${er(e.ide.dhEmi)}${r?` - ${r}`:""}`;a.text(n,8,{align:"c",bold:!0}),o&&(a.text(`Protocolo de autoriza\xE7\xE3o: ${o.nProt}`,7.5,{align:"c",lead:"Protocolo de autoriza\xE7\xE3o:"}),a.text(`Data de autoriza\xE7\xE3o: ${Ji(o.dt,e.ide.dhEmi)}`,7.5,{align:"c",lead:"Data de autoriza\xE7\xE3o:"}))}function Yi(a,e,o){let r=a.h,t=()=>{a.h>r&&a.gap(.8)};o&&e.ide.tpEmis==="4"?(a.text("DANFE-NFC-e impresso em conting\xEAncia - EPEC",D("DANFE-NFC-e impresso em conting\xEAncia - EPEC",a.w/10,10,7,!0,a.font),{align:"c",bold:!0}),a.text("Regularmente recebido pela administra\xE7\xE3o tribut\xE1ria autorizadora",7.5,{align:"c",bold:!0})):o&&(a.text("EMITIDA EM CONTING\xCANCIA",D("EMITIDA EM CONTING\xCANCIA",a.w/10,11,7,!0,a.font),{align:"c",bold:!0}),a.text("Pendente de autoriza\xE7\xE3o",8,{align:"c"})),e.infAdic.infAdFisco&&(t(),a.text(e.infAdic.infAdFisco,7,{align:"c"})),e.prot?.xMsg&&(t(),a.text(e.prot.xMsg,7,{align:"c"})),e.ide.tpAmb==="2"&&(t(),a.text("EMITIDA EM AMBIENTE DE HOMOLOGA\xC7\xC3O \u2013 SEM VALOR FISCAL",7.5,{align:"c",bold:!0}))}function Zi(a,e){let o=Vo(e),r=o.length,t=Math.max(4,Math.ceil(r/18)),i=Math.min(Math.max(Gi/r,Vi),a.w/(r+t*2)),n=Math.round(i*(r+t*2)*100)/100;a.block(`<div class="qrw" style="height:${va(n)}">${Uo(o,{sizeCm:n/10,quietModules:t,label:"QR Code de consulta da NFC-e"})}</div>`,n)}function $i(a,e){he(e.total.vTotTrib)>0&&a.text(`Tributos Totais Incidentes (Lei Federal 12.741/2012): R$ ${L(e.total.vTotTrib)}`,7,{align:"c"}),e.infAdic.infCpl&&a.text(e.infAdic.infCpl,7,{align:"c"})}function _i(a,e={}){let o=e.fontFamily??"times",r=e.nfce??{},t=Math.min(zi,Math.max(qi,Number.isFinite(r.paperWidthMm)?r.paperWidthMm:80)),i=new Me(t-To*2,o),n=e.protocol?{nProt:e.protocol.nProt,dt:e.protocol.dateTime}:a.prot?{nProt:a.prot.nProt,dt:a.prot.dhRecbto}:null,l=(a.ide.tpEmis==="9"||a.ide.tpEmis==="4")&&!n,d=l?r.via==="estabelecimento"?"Via estabelecimento":"Via consumidor":"";yi(i,a,e.logoDataUri),l&&(i.gap(1),ji(i)),i.gap(),!r.resumido&&a.itens.length>0&&(Hi(i,a),i.gap()),Qi(i,a),i.gap(),Xi(i,a),i.gap(),Ki(i,a),i.gap(1),Wi(i,a,n,d),i.after(ge,()=>Yi(i,a,l)),a.supl.qrCode&&i.after(ge,()=>Zi(i,a.supl.qrCode)),i.after(ge,()=>$i(i,a));let u=Math.ceil((Io+i.h+Oi)*10)/10,f=e.title??`DANFE NFC-e ${a.chave}`;return`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(f)}</title><style>${Ei(o,t,u,To,Io)}</style></head><body>
<section class="page">${i.parts.join("")}</section>
</body></html>`}function E(a,...e){return Object.fromEntries(e.map(o=>[o,s(a,o)]))}function xe(a,e=null){let o=c(a,"end"),r=c(e,"enderNac"),t=c(o,"endNac")??(o?null:r),i=c(o,"endExt");return{CNPJ:s(a,"CNPJ"),CPF:s(a,"CPF"),NIF:s(a,"NIF"),IM:s(a,"IM")||s(e,"IM"),xNome:s(a,"xNome")||s(e,"xNome"),fone:s(a,"fone")||s(e,"fone"),email:s(a,"email")||s(e,"email"),end:{...E(o??r,"xLgr","nro","xCpl","xBairro"),...E(t,"cMun","CEP","UF"),...E(i,"xCidade","xEstProvReg","cPais","cEndPost")}}}function a0(a,e){let o=c(a,"IBSCBS"),r=ja(e,"valores","trib"),t=c(r,"gIBSCBS"),i=c(o,"valores"),n=c(o,"totCIBS");return{...E(e,"cIndOp"),CST:s(r,"CST")||s(t,"CST"),cClassTrib:s(r,"cClassTrib")||s(t,"cClassTrib"),...E(o,"cLocalidadeIncid","xLocalidadeIncid"),...E(i,"vBC","vCalcReeRepRes","vCalcAjusteBCIBSCBS","vCalcAjusteBCLocImoveis"),...E(c(i,"uf"),"pIBSUF","pRedAliqUF","pAliqEfetUF"),...E(c(i,"mun"),"pIBSMun","pRedAliqMun","pAliqEfetMun"),...E(c(i,"fed"),"pCBS","pRedAliqCBS","pAliqEfetCBS"),vIBSUF:s(n,"gIBS","gIBSUFTot","vIBSUF"),vIBSMun:s(n,"gIBS","gIBSMunTot","vIBSMun"),vIBSTot:s(n,"gIBS","vIBSTot"),vCBS:s(n,"gCBS","vCBS"),vTotNF:s(n,"vTotNF")}}function e0(a,e,o,r,t){let i=c(o,"infoCompl"),n=c(t,"totTrib"),l=c(r,"imovel"),d=I(l,"gUnidImob").map(u=>s(u,"inscImobFisc")).filter(Boolean);return{...E(i,"xInfComp","docRef","idDocTec","xPed"),chSubstda:s(e,"subst","chSubstda"),cObra:s(o,"obra","cObra"),inscImobFisc:d.join(", ")||s(l,"inscImobFisc")||s(o,"obra","inscImobFisc"),idAtvEvt:s(o,"atvEvento","idAtvEvt"),xItemPed:I(c(i,"gItemPed"),"xItemPed").map(u=>u.textContent?.trim()??""),xOutInf:s(a,"xOutInf")||s(a,"valores","xOutInf"),...E(c(n,"vTotTrib"),"vTotTribFed","vTotTribEst","vTotTribMun"),...E(c(n,"pTotTrib"),"pTotTribFed","pTotTribEst","pTotTribMun"),...E(n,"pTotTribSN")}}function o0(a){let e=a.documentElement,o=c(e,"infNFSe"),r=ja(o,"DPS","infDPS"),t=c(r,"prest");if(e.localName!=="NFSe"||e.namespaceURI!=="http://www.sped.fazenda.gov.br/nfse"||!o||!r||!t)throw new da("unsupported-document","Expected a national NFS-e XML (NFSe/infNFSe with an embedded DPS)");let i=o.getAttribute("Id")??"";if(!/^NFS[A-Z0-9]{50}$/.test(i))throw new da("invalid-xml","Invalid national NFS-e access key in infNFSe/@Id");let n=c(o,"emit"),l=c(r,"toma"),d=c(r,"interm"),u=c(r,"IBSCBS"),f=c(r,"dest")??c(u,"dest"),C=c(t,"regTrib"),x=c(r,"serv"),b=c(o,"valores"),v=c(r,"valores"),w=c(v,"trib"),T=c(w,"tribMun"),R=c(w,"tribFed");return{chave:i.slice(3),versao:e.getAttribute("versao")??"",ide:{...E(o,"xLocEmi","nNFSe","dhProc","ambGer","cStat"),...E(r,"cLocEmi","tpAmb","tpEmit","dCompet","nDPS","serie","dhEmi"),finNFSe:s(r,"finNFSe")||s(u,"finNFSe"),UFEmi:s(n,"enderNac","UF")},prest:xe(t,s(r,"tpEmit")==="1"?n:null),toma:l?xe(l,s(r,"tpEmit")==="2"?n:null):null,dest:f?xe(f):null,interm:d?xe(d,s(r,"tpEmit")==="3"?n:null):null,indDest:s(r,"indDest")||s(u,"indDest"),regTrib:E(C,"opSimpNac","regApTribSN","regEspTrib"),serv:{...E(c(x,"cServ"),"cTribNac","cTribMun","cNBS","xDescServ"),...E(c(x,"locPrest"),"cLocPrestacao","cPaisPrestacao"),...E(o,"xLocPrestacao","xTribNac","xTribMun")},issqn:{...E(T,"tribISSQN","tpImunidade","tpRetISSQN","cPaisResult"),...E(c(T,"exigSusp"),"tpSusp","nProcesso"),...E(o,"cLocIncid","xLocIncid"),...E(b,"tpBM","vCalcBM","vCalcDR","vCalcAjusteBCISSQN","vBC","pAliqAplic","vISSQN"),vRedBCBM:s(T,"BM","vRedBCBM"),vDR:s(v,"vDedRed","vDR"),vAjusteBCISSQN:s(v,"vAjusteBC","vAjusteBCISSQN")},federal:{...E(R,"vRetIRRF","vRetCP","vRetCSLL"),...E(c(R,"piscofins"),"tpRetPisCofins","vPis","vCofins")},ibsCbs:{...a0(o,u),vAjusteBCIBSCBSComExt:s(v,"vAjusteBC","vAjusteBCIBSCBSComExt")},totals:{...E(b,"vTotalRet","vLiq"),...E(c(v,"vDescCondIncond"),"vDescIncond","vDescCond"),vServ:s(v,"vServPrest","vServ")},complement:e0(o,r,x,u,w)}}var r0=`0000000	\xC1GUAS MAR\xCDTIMAS
1100015	Alta Floresta D'Oeste
1100023	Ariquemes
1100031	Cabixi
1100049	Cacoal
1100056	Cerejeiras
1100064	Colorado do Oeste
1100072	Corumbiara
1100080	Costa Marques
1100098	Espig\xE3o D'Oeste
1100106	Guajar\xE1-Mirim
1100114	Jaru
1100122	Ji-Paran\xE1
1100130	Machadinho D'Oeste
1100148	Nova Brasil\xE2ndia D'Oeste
1100155	Ouro Preto do Oeste
1100189	Pimenta Bueno
1100205	Porto Velho
1100254	Presidente M\xE9dici
1100262	Rio Crespo
1100288	Rolim de Moura
1100296	Santa Luzia D'Oeste
1100304	Vilhena
1100320	S\xE3o Miguel do Guapor\xE9
1100338	Nova Mamor\xE9
1100346	Alvorada D'Oeste
1100379	Alto Alegre dos Parecis
1100403	Alto Para\xEDso
1100452	Buritis
1100502	Novo Horizonte do Oeste
1100601	Cacaul\xE2ndia
1100700	Campo Novo de Rond\xF4nia
1100809	Candeias do Jamari
1100908	Castanheiras
1100924	Chupinguaia
1100940	Cujubim
1101005	Governador Jorge Teixeira
1101104	Itapu\xE3 do Oeste
1101203	Ministro Andreazza
1101302	Mirante da Serra
1101401	Monte Negro
1101435	Nova Uni\xE3o
1101450	Parecis
1101468	Pimenteiras do Oeste
1101476	Primavera de Rond\xF4nia
1101484	S\xE3o Felipe D'Oeste
1101492	S\xE3o Francisco do Guapor\xE9
1101500	Seringueiras
1101559	Teixeir\xF3polis
1101609	Theobroma
1101708	Urup\xE1
1101757	Vale do Anari
1101807	Vale do Para\xEDso
1200013	Acrel\xE2ndia
1200054	Assis Brasil
1200104	Brasil\xE9ia
1200138	Bujari
1200179	Capixaba
1200203	Cruzeiro do Sul
1200252	Epitaciol\xE2ndia
1200302	Feij\xF3
1200328	Jord\xE3o
1200336	M\xE2ncio Lima
1200344	Manoel Urbano
1200351	Marechal Thaumaturgo
1200385	Pl\xE1cido de Castro
1200393	Porto Walter
1200401	Rio Branco
1200427	Rodrigues Alves
1200435	Santa Rosa do Purus
1200450	Senador Guiomard
1200500	Sena Madureira
1200609	Tarauac\xE1
1200708	Xapuri
1200807	Porto Acre
1300029	Alvar\xE3es
1300060	Amatur\xE1
1300086	Anam\xE3
1300102	Anori
1300144	Apu\xED
1300201	Atalaia do Norte
1300300	Autazes
1300409	Barcelos
1300508	Barreirinha
1300607	Benjamin Constant
1300631	Beruri
1300680	Boa Vista do Ramos
1300706	Boca do Acre
1300805	Borba
1300839	Caapiranga
1300904	Canutama
1301001	Carauari
1301100	Careiro
1301159	Careiro da V\xE1rzea
1301209	Coari
1301308	Codaj\xE1s
1301407	Eirunep\xE9
1301506	Envira
1301605	Fonte Boa
1301654	Guajar\xE1
1301704	Humait\xE1
1301803	Ipixuna
1301852	Iranduba
1301902	Itacoatiara
1301951	Itamarati
1302009	Itapiranga
1302108	Japur\xE1
1302207	Juru\xE1
1302306	Juta\xED
1302405	L\xE1brea
1302504	Manacapuru
1302553	Manaquiri
1302603	Manaus
1302702	Manicor\xE9
1302801	Mara\xE3
1302900	Mau\xE9s
1303007	Nhamund\xE1
1303106	Nova Olinda do Norte
1303205	Novo Air\xE3o
1303304	Novo Aripuan\xE3
1303403	Parintins
1303502	Pauini
1303536	Presidente Figueiredo
1303569	Rio Preto da Eva
1303601	Santa Isabel do Rio Negro
1303700	Santo Ant\xF4nio do I\xE7\xE1
1303809	S\xE3o Gabriel da Cachoeira
1303908	S\xE3o Paulo de Oliven\xE7a
1303957	S\xE3o Sebasti\xE3o do Uatum\xE3
1304005	Silves
1304062	Tabatinga
1304104	Tapau\xE1
1304203	Tef\xE9
1304237	Tonantins
1304260	Uarini
1304302	Urucar\xE1
1304401	Urucurituba
1400027	Amajari
1400050	Alto Alegre
1400100	Boa Vista
1400159	Bonfim
1400175	Cant\xE1
1400209	Caracara\xED
1400233	Caroebe
1400282	Iracema
1400308	Mucaja\xED
1400407	Normandia
1400456	Pacaraima
1400472	Rorain\xF3polis
1400506	S\xE3o Jo\xE3o da Baliza
1400605	S\xE3o Luiz
1400704	Uiramut\xE3
1500107	Abaetetuba
1500131	Abel Figueiredo
1500206	Acar\xE1
1500305	Afu\xE1
1500347	\xC1gua Azul do Norte
1500404	Alenquer
1500503	Almeirim
1500602	Altamira
1500701	Anaj\xE1s
1500800	Ananindeua
1500859	Anapu
1500909	Augusto Corr\xEAa
1500958	Aurora do Par\xE1
1501006	Aveiro
1501105	Bagre
1501204	Bai\xE3o
1501253	Bannach
1501303	Barcarena
1501402	Bel\xE9m
1501451	Belterra
1501501	Benevides
1501576	Bom Jesus do Tocantins
1501600	Bonito
1501709	Bragan\xE7a
1501725	Brasil Novo
1501758	Brejo Grande do Araguaia
1501782	Breu Branco
1501808	Breves
1501907	Bujaru
1501956	Cachoeira do Piri\xE1
1502004	Cachoeira do Arari
1502103	Camet\xE1
1502152	Cana\xE3 dos Caraj\xE1s
1502202	Capanema
1502301	Capit\xE3o Po\xE7o
1502400	Castanhal
1502509	Chaves
1502608	Colares
1502707	Concei\xE7\xE3o do Araguaia
1502756	Conc\xF3rdia do Par\xE1
1502764	Cumaru do Norte
1502772	Curion\xF3polis
1502806	Curralinho
1502855	Curu\xE1
1502905	Curu\xE7\xE1
1502939	Dom Eliseu
1502954	Eldorado do Caraj\xE1s
1503002	Faro
1503044	Floresta do Araguaia
1503077	Garraf\xE3o do Norte
1503093	Goian\xE9sia do Par\xE1
1503101	Gurup\xE1
1503200	Igarap\xE9-A\xE7u
1503309	Igarap\xE9-Miri
1503408	Inhangapi
1503457	Ipixuna do Par\xE1
1503507	Irituia
1503606	Itaituba
1503705	Itupiranga
1503754	Jacareacanga
1503804	Jacund\xE1
1503903	Juruti
1504000	Limoeiro do Ajuru
1504059	M\xE3e do Rio
1504109	Magalh\xE3es Barata
1504208	Marab\xE1
1504307	Maracan\xE3
1504406	Marapanim
1504422	Marituba
1504455	Medicil\xE2ndia
1504505	Melga\xE7o
1504604	Mocajuba
1504703	Moju
1504752	Moju\xED dos Campos
1504802	Monte Alegre
1504901	Muan\xE1
1504950	Nova Esperan\xE7a do Piri\xE1
1504976	Nova Ipixuna
1505007	Nova Timboteua
1505031	Novo Progresso
1505064	Novo Repartimento
1505106	\xD3bidos
1505205	Oeiras do Par\xE1
1505304	Oriximin\xE1
1505403	Our\xE9m
1505437	Ouril\xE2ndia do Norte
1505486	Pacaj\xE1
1505494	Palestina do Par\xE1
1505502	Paragominas
1505536	Parauapebas
1505551	Pau D'Arco
1505601	Peixe-Boi
1505635	Pi\xE7arra
1505650	Placas
1505700	Ponta de Pedras
1505809	Portel
1505908	Porto de Moz
1506005	Prainha
1506104	Primavera
1506112	Quatipuru
1506138	Reden\xE7\xE3o
1506161	Rio Maria
1506187	Rondon do Par\xE1
1506195	Rur\xF3polis
1506203	Salin\xF3polis
1506302	Salvaterra
1506351	Santa B\xE1rbara do Par\xE1
1506401	Santa Cruz do Arari
1506500	Santa Izabel do Par\xE1
1506559	Santa Luzia do Par\xE1
1506583	Santa Maria das Barreiras
1506609	Santa Maria do Par\xE1
1506708	Santana do Araguaia
1506807	Santar\xE9m
1506906	Santar\xE9m Novo
1507003	Santo Ant\xF4nio do Tau\xE1
1507102	S\xE3o Caetano de Odivelas
1507151	S\xE3o Domingos do Araguaia
1507201	S\xE3o Domingos do Capim
1507300	S\xE3o F\xE9lix do Xingu
1507409	S\xE3o Francisco do Par\xE1
1507458	S\xE3o Geraldo do Araguaia
1507466	S\xE3o Jo\xE3o da Ponta
1507474	S\xE3o Jo\xE3o de Pirabas
1507508	S\xE3o Jo\xE3o do Araguaia
1507607	S\xE3o Miguel do Guam\xE1
1507706	S\xE3o Sebasti\xE3o da Boa Vista
1507755	Sapucaia
1507805	Senador Jos\xE9 Porf\xEDrio
1507904	Soure
1507953	Tail\xE2ndia
1507961	Terra Alta
1507979	Terra Santa
1508001	Tom\xE9-A\xE7u
1508035	Tracuateua
1508050	Trair\xE3o
1508084	Tucum\xE3
1508100	Tucuru\xED
1508126	Ulian\xF3polis
1508159	Uruar\xE1
1508209	Vigia
1508308	Viseu
1508357	Vit\xF3ria do Xingu
1508407	Xinguara
1600055	Serra do Navio
1600105	Amap\xE1
1600154	Pedra Branca do Amapari
1600204	Cal\xE7oene
1600212	Cutias
1600238	Ferreira Gomes
1600253	Itaubal
1600279	Laranjal do Jari
1600303	Macap\xE1
1600402	Mazag\xE3o
1600501	Oiapoque
1600535	Porto Grande
1600550	Pracu\xFAba
1600600	Santana
1600709	Tartarugalzinho
1600808	Vit\xF3ria do Jari
1700251	Abreul\xE2ndia
1700301	Aguiarn\xF3polis
1700350	Alian\xE7a do Tocantins
1700400	Almas
1700707	Alvorada
1701002	Anan\xE1s
1701051	Angico
1701101	Aparecida do Rio Negro
1701309	Aragominas
1701903	Araguacema
1702000	Aragua\xE7u
1702109	Aragua\xEDna
1702158	Araguan\xE3
1702208	Araguatins
1702307	Arapoema
1702406	Arraias
1702554	Augustin\xF3polis
1702703	Aurora do Tocantins
1702901	Axix\xE1 do Tocantins
1703008	Baba\xE7ul\xE2ndia
1703057	Bandeirantes do Tocantins
1703073	Barra do Ouro
1703107	Barrol\xE2ndia
1703206	Bernardo Say\xE3o
1703305	Bom Jesus do Tocantins
1703602	Brasil\xE2ndia do Tocantins
1703701	Brejinho de Nazar\xE9
1703800	Buriti do Tocantins
1703826	Cachoeirinha
1703842	Campos Lindos
1703867	Cariri do Tocantins
1703883	Carmol\xE2ndia
1703891	Carrasco Bonito
1703909	Caseara
1704105	Centen\xE1rio
1704600	Chapada de Areia
1705102	Chapada da Natividade
1705508	Colinas do Tocantins
1705557	Combinado
1705607	Concei\xE7\xE3o do Tocantins
1706001	Couto Magalh\xE3es
1706100	Cristal\xE2ndia
1706258	Crix\xE1s do Tocantins
1706506	Darcin\xF3polis
1707009	Dian\xF3polis
1707108	Divin\xF3polis do Tocantins
1707207	Dois Irm\xE3os do Tocantins
1707306	Duer\xE9
1707405	Esperantina
1707553	F\xE1tima
1707652	Figueir\xF3polis
1707702	Filad\xE9lfia
1708205	Formoso do Araguaia
1708254	Fortaleza do Taboc\xE3o
1708304	Goianorte
1709005	Goiatins
1709302	Guara\xED
1709500	Gurupi
1709807	Ipueiras
1710508	Itacaj\xE1
1710706	Itaguatins
1710904	Itapiratins
1711100	Itapor\xE3 do Tocantins
1711506	Ja\xFA do Tocantins
1711803	Juarina
1711902	Lagoa da Confus\xE3o
1711951	Lagoa do Tocantins
1712009	Lajeado
1712157	Lavandeira
1712405	Lizarda
1712454	Luzin\xF3polis
1712504	Marian\xF3polis do Tocantins
1712702	Mateiros
1712801	Mauril\xE2ndia do Tocantins
1713205	Miracema do Tocantins
1713304	Miranorte
1713601	Monte do Carmo
1713700	Monte Santo do Tocantins
1713809	Palmeiras do Tocantins
1713957	Muricil\xE2ndia
1714203	Natividade
1714302	Nazar\xE9
1714880	Nova Olinda
1715002	Nova Rosal\xE2ndia
1715101	Novo Acordo
1715150	Novo Alegre
1715259	Novo Jardim
1715507	Oliveira de F\xE1tima
1715705	Palmeirante
1715754	Palmeir\xF3polis
1716109	Para\xEDso do Tocantins
1716208	Paran\xE3
1716307	Pau D'Arco
1716505	Pedro Afonso
1716604	Peixe
1716653	Pequizeiro
1716703	Colm\xE9ia
1717008	Pindorama do Tocantins
1717206	Piraqu\xEA
1717503	Pium
1717800	Ponte Alta do Bom Jesus
1717909	Ponte Alta do Tocantins
1718006	Porto Alegre do Tocantins
1718204	Porto Nacional
1718303	Praia Norte
1718402	Presidente Kennedy
1718451	Pugmil
1718501	Recursol\xE2ndia
1718550	Riachinho
1718659	Rio da Concei\xE7\xE3o
1718709	Rio dos Bois
1718758	Rio Sono
1718808	Sampaio
1718840	Sandol\xE2ndia
1718865	Santa F\xE9 do Araguaia
1718881	Santa Maria do Tocantins
1718899	Santa Rita do Tocantins
1718907	Santa Rosa do Tocantins
1719004	Santa Tereza do Tocantins
1720002	Santa Terezinha do Tocantins
1720101	S\xE3o Bento do Tocantins
1720150	S\xE3o F\xE9lix do Tocantins
1720200	S\xE3o Miguel do Tocantins
1720259	S\xE3o Salvador do Tocantins
1720309	S\xE3o Sebasti\xE3o do Tocantins
1720499	S\xE3o Val\xE9rio
1720655	Silvan\xF3polis
1720804	S\xEDtio Novo do Tocantins
1720853	Sucupira
1720903	Taguatinga
1720937	Taipas do Tocantins
1720978	Talism\xE3
1721000	Palmas
1721109	Tocant\xEDnia
1721208	Tocantin\xF3polis
1721257	Tupirama
1721307	Tupiratins
1722081	Wanderl\xE2ndia
1722107	Xambio\xE1
2100055	A\xE7ail\xE2ndia
2100105	Afonso Cunha
2100154	\xC1gua Doce do Maranh\xE3o
2100204	Alc\xE2ntara
2100303	Aldeias Altas
2100402	Altamira do Maranh\xE3o
2100436	Alto Alegre do Maranh\xE3o
2100477	Alto Alegre do Pindar\xE9
2100501	Alto Parna\xEDba
2100550	Amap\xE1 do Maranh\xE3o
2100600	Amarante do Maranh\xE3o
2100709	Anajatuba
2100808	Anapurus
2100832	Apicum-A\xE7u
2100873	Araguan\xE3
2100907	Araioses
2100956	Arame
2101004	Arari
2101103	Axix\xE1
2101202	Bacabal
2101251	Bacabeira
2101301	Bacuri
2101350	Bacurituba
2101400	Balsas
2101509	Bar\xE3o de Graja\xFA
2101608	Barra do Corda
2101707	Barreirinhas
2101731	Bel\xE1gua
2101772	Bela Vista do Maranh\xE3o
2101806	Benedito Leite
2101905	Bequim\xE3o
2101939	Bernardo do Mearim
2101970	Boa Vista do Gurupi
2102002	Bom Jardim
2102036	Bom Jesus das Selvas
2102077	Bom Lugar
2102101	Brejo
2102150	Brejo de Areia
2102200	Buriti
2102309	Buriti Bravo
2102325	Buriticupu
2102358	Buritirana
2102374	Cachoeira Grande
2102408	Cajapi\xF3
2102507	Cajari
2102556	Campestre do Maranh\xE3o
2102606	C\xE2ndido Mendes
2102705	Cantanhede
2102754	Capinzal do Norte
2102804	Carolina
2102903	Carutapera
2103000	Caxias
2103109	Cedral
2103125	Central do Maranh\xE3o
2103158	Centro do Guilherme
2103174	Centro Novo do Maranh\xE3o
2103208	Chapadinha
2103257	Cidel\xE2ndia
2103307	Cod\xF3
2103406	Coelho Neto
2103505	Colinas
2103554	Concei\xE7\xE3o do Lago-A\xE7u
2103604	Coroat\xE1
2103703	Cururupu
2103752	Davin\xF3polis
2103802	Dom Pedro
2103901	Duque Bacelar
2104008	Esperantin\xF3polis
2104057	Estreito
2104073	Feira Nova do Maranh\xE3o
2104081	Fernando Falc\xE3o
2104099	Formosa da Serra Negra
2104107	Fortaleza dos Nogueiras
2104206	Fortuna
2104305	Godofredo Viana
2104404	Gon\xE7alves Dias
2104503	Governador Archer
2104552	Governador Edison Lob\xE3o
2104602	Governador Eug\xEAnio Barros
2104628	Governador Luiz Rocha
2104651	Governador Newton Bello
2104677	Governador Nunes Freire
2104701	Gra\xE7a Aranha
2104800	Graja\xFA
2104909	Guimar\xE3es
2105005	Humberto de Campos
2105104	Icatu
2105153	Igarap\xE9 do Meio
2105203	Igarap\xE9 Grande
2105302	Imperatriz
2105351	Itaipava do Graja\xFA
2105401	Itapecuru Mirim
2105427	Itinga do Maranh\xE3o
2105450	Jatob\xE1
2105476	Jenipapo dos Vieiras
2105500	Jo\xE3o Lisboa
2105609	Josel\xE2ndia
2105658	Junco do Maranh\xE3o
2105708	Lago da Pedra
2105807	Lago do Junco
2105906	Lago Verde
2105922	Lagoa do Mato
2105948	Lago dos Rodrigues
2105963	Lagoa Grande do Maranh\xE3o
2105989	Lajeado Novo
2106003	Lima Campos
2106102	Loreto
2106201	Lu\xEDs Domingues
2106300	Magalh\xE3es de Almeida
2106326	Maraca\xE7um\xE9
2106359	Maraj\xE1 do Sena
2106375	Maranh\xE3ozinho
2106409	Mata Roma
2106508	Matinha
2106607	Mat\xF5es
2106631	Mat\xF5es do Norte
2106672	Milagres do Maranh\xE3o
2106706	Mirador
2106755	Miranda do Norte
2106805	Mirinzal
2106904	Mon\xE7\xE3o
2107001	Montes Altos
2107100	Morros
2107209	Nina Rodrigues
2107258	Nova Colinas
2107308	Nova Iorque
2107357	Nova Olinda do Maranh\xE3o
2107407	Olho d'\xC1gua das Cunh\xE3s
2107456	Olinda Nova do Maranh\xE3o
2107506	Pa\xE7o do Lumiar
2107605	Palmeir\xE2ndia
2107704	Paraibano
2107803	Parnarama
2107902	Passagem Franca
2108009	Pastos Bons
2108058	Paulino Neves
2108108	Paulo Ramos
2108207	Pedreiras
2108256	Pedro do Ros\xE1rio
2108306	Penalva
2108405	Peri Mirim
2108454	Peritor\xF3
2108504	Pindar\xE9-Mirim
2108603	Pinheiro
2108702	Pio XII
2108801	Pirapemas
2108900	Po\xE7\xE3o de Pedras
2109007	Porto Franco
2109056	Porto Rico do Maranh\xE3o
2109106	Presidente Dutra
2109205	Presidente Juscelino
2109239	Presidente M\xE9dici
2109270	Presidente Sarney
2109304	Presidente Vargas
2109403	Primeira Cruz
2109452	Raposa
2109502	Riach\xE3o
2109551	Ribamar Fiquene
2109601	Ros\xE1rio
2109700	Samba\xEDba
2109759	Santa Filomena do Maranh\xE3o
2109809	Santa Helena
2109908	Santa In\xEAs
2110005	Santa Luzia
2110039	Santa Luzia do Paru\xE1
2110104	Santa Quit\xE9ria do Maranh\xE3o
2110203	Santa Rita
2110237	Santana do Maranh\xE3o
2110278	Santo Amaro do Maranh\xE3o
2110302	Santo Ant\xF4nio dos Lopes
2110401	S\xE3o Benedito do Rio Preto
2110500	S\xE3o Bento
2110609	S\xE3o Bernardo
2110658	S\xE3o Domingos do Azeit\xE3o
2110708	S\xE3o Domingos do Maranh\xE3o
2110807	S\xE3o F\xE9lix de Balsas
2110856	S\xE3o Francisco do Brej\xE3o
2110906	S\xE3o Francisco do Maranh\xE3o
2111003	S\xE3o Jo\xE3o Batista
2111029	S\xE3o Jo\xE3o do Car\xFA
2111052	S\xE3o Jo\xE3o do Para\xEDso
2111078	S\xE3o Jo\xE3o do Soter
2111102	S\xE3o Jo\xE3o dos Patos
2111201	S\xE3o Jos\xE9 de Ribamar
2111250	S\xE3o Jos\xE9 dos Bas\xEDlios
2111300	S\xE3o Lu\xEDs
2111409	S\xE3o Lu\xEDs Gonzaga do Maranh\xE3o
2111508	S\xE3o Mateus do Maranh\xE3o
2111532	S\xE3o Pedro da \xC1gua Branca
2111573	S\xE3o Pedro dos Crentes
2111607	S\xE3o Raimundo das Mangabeiras
2111631	S\xE3o Raimundo do Doca Bezerra
2111672	S\xE3o Roberto
2111706	S\xE3o Vicente Ferrer
2111722	Satubinha
2111748	Senador Alexandre Costa
2111763	Senador La Rocque
2111789	Serrano do Maranh\xE3o
2111805	S\xEDtio Novo
2111904	Sucupira do Norte
2111953	Sucupira do Riach\xE3o
2112001	Tasso Fragoso
2112100	Timbiras
2112209	Timon
2112233	Trizidela do Vale
2112274	Tufil\xE2ndia
2112308	Tuntum
2112407	Turia\xE7u
2112456	Turil\xE2ndia
2112506	Tut\xF3ia
2112605	Urbano Santos
2112704	Vargem Grande
2112803	Viana
2112852	Vila Nova dos Mart\xEDrios
2112902	Vit\xF3ria do Mearim
2113009	Vitorino Freire
2114007	Z\xE9 Doca
2200053	Acau\xE3
2200103	Agricol\xE2ndia
2200202	\xC1gua Branca
2200251	Alagoinha do Piau\xED
2200277	Alegrete do Piau\xED
2200301	Alto Long\xE1
2200400	Altos
2200459	Alvorada do Gurgu\xE9ia
2200509	Amarante
2200608	Angical do Piau\xED
2200707	An\xEDsio de Abreu
2200806	Ant\xF4nio Almeida
2200905	Aroazes
2200954	Aroeiras do Itaim
2201002	Arraial
2201051	Assun\xE7\xE3o do Piau\xED
2201101	Avelino Lopes
2201150	Baixa Grande do Ribeiro
2201176	Barra D'Alc\xE2ntara
2201200	Barras
2201309	Barreiras do Piau\xED
2201408	Barro Duro
2201507	Batalha
2201556	Bela Vista do Piau\xED
2201572	Bel\xE9m do Piau\xED
2201606	Beneditinos
2201705	Bertol\xEDnia
2201739	Bet\xE2nia do Piau\xED
2201770	Boa Hora
2201804	Bocaina
2201903	Bom Jesus
2201919	Bom Princ\xEDpio do Piau\xED
2201929	Bonfim do Piau\xED
2201945	Boqueir\xE3o do Piau\xED
2201960	Brasileira
2201988	Brejo do Piau\xED
2202000	Buriti dos Lopes
2202026	Buriti dos Montes
2202059	Cabeceiras do Piau\xED
2202075	Cajazeiras do Piau\xED
2202083	Cajueiro da Praia
2202091	Caldeir\xE3o Grande do Piau\xED
2202109	Campinas do Piau\xED
2202117	Campo Alegre do Fidalgo
2202133	Campo Grande do Piau\xED
2202174	Campo Largo do Piau\xED
2202208	Campo Maior
2202251	Canavieira
2202307	Canto do Buriti
2202406	Capit\xE3o de Campos
2202455	Capit\xE3o Gerv\xE1sio Oliveira
2202505	Caracol
2202539	Cara\xFAbas do Piau\xED
2202554	Caridade do Piau\xED
2202604	Castelo do Piau\xED
2202653	Caxing\xF3
2202703	Cocal
2202711	Cocal de Telha
2202729	Cocal dos Alves
2202737	Coivaras
2202752	Col\xF4nia do Gurgu\xE9ia
2202778	Col\xF4nia do Piau\xED
2202802	Concei\xE7\xE3o do Canind\xE9
2202851	Coronel Jos\xE9 Dias
2202901	Corrente
2203008	Cristal\xE2ndia do Piau\xED
2203107	Cristino Castro
2203206	Curimat\xE1
2203230	Currais
2203255	Curralinhos
2203271	Curral Novo do Piau\xED
2203305	Demerval Lob\xE3o
2203354	Dirceu Arcoverde
2203404	Dom Expedito Lopes
2203420	Domingos Mour\xE3o
2203453	Dom Inoc\xEAncio
2203503	Elesb\xE3o Veloso
2203602	Eliseu Martins
2203701	Esperantina
2203750	Fartura do Piau\xED
2203800	Flores do Piau\xED
2203859	Floresta do Piau\xED
2203909	Floriano
2204006	Francin\xF3polis
2204105	Francisco Ayres
2204154	Francisco Macedo
2204204	Francisco Santos
2204303	Fronteiras
2204352	Geminiano
2204402	Gilbu\xE9s
2204501	Guadalupe
2204550	Guaribas
2204600	Hugo Napole\xE3o
2204659	Ilha Grande
2204709	Inhuma
2204808	Ipiranga do Piau\xED
2204907	Isa\xEDas Coelho
2205003	Itain\xF3polis
2205102	Itaueira
2205151	Jacobina do Piau\xED
2205201	Jaic\xF3s
2205250	Jardim do Mulato
2205276	Jatob\xE1 do Piau\xED
2205300	Jerumenha
2205359	Jo\xE3o Costa
2205409	Joaquim Pires
2205458	Joca Marques
2205508	Jos\xE9 de Freitas
2205516	Juazeiro do Piau\xED
2205524	J\xFAlio Borges
2205532	Jurema
2205540	Lagoinha do Piau\xED
2205557	Lagoa Alegre
2205565	Lagoa do Barro do Piau\xED
2205573	Lagoa de S\xE3o Francisco
2205581	Lagoa do Piau\xED
2205599	Lagoa do S\xEDtio
2205607	Landri Sales
2205706	Lu\xEDs Correia
2205805	Luzil\xE2ndia
2205854	Madeiro
2205904	Manoel Em\xEDdio
2205953	Marcol\xE2ndia
2206001	Marcos Parente
2206050	Massap\xEA do Piau\xED
2206100	Matias Ol\xEDmpio
2206209	Miguel Alves
2206308	Miguel Le\xE3o
2206357	Milton Brand\xE3o
2206407	Monsenhor Gil
2206506	Monsenhor Hip\xF3lito
2206605	Monte Alegre do Piau\xED
2206654	Morro Cabe\xE7a no Tempo
2206670	Morro do Chap\xE9u do Piau\xED
2206696	Murici dos Portelas
2206704	Nazar\xE9 do Piau\xED
2206720	Naz\xE1ria
2206753	Nossa Senhora de Nazar\xE9
2206803	Nossa Senhora dos Rem\xE9dios
2206902	Novo Oriente do Piau\xED
2206951	Novo Santo Ant\xF4nio
2207009	Oeiras
2207108	Olho D'\xC1gua do Piau\xED
2207207	Padre Marcos
2207306	Paes Landim
2207355	Paje\xFA do Piau\xED
2207405	Palmeira do Piau\xED
2207504	Palmeirais
2207553	Paquet\xE1
2207603	Parnagu\xE1
2207702	Parna\xEDba
2207751	Passagem Franca do Piau\xED
2207777	Patos do Piau\xED
2207793	Pau D'Arco do Piau\xED
2207801	Paulistana
2207850	Pavussu
2207900	Pedro II
2207934	Pedro Laurentino
2207959	Nova Santa Rita
2208007	Picos
2208106	Pimenteiras
2208205	Pio IX
2208304	Piracuruca
2208403	Piripiri
2208502	Porto
2208551	Porto Alegre do Piau\xED
2208601	Prata do Piau\xED
2208650	Queimada Nova
2208700	Reden\xE7\xE3o do Gurgu\xE9ia
2208809	Regenera\xE7\xE3o
2208858	Riacho Frio
2208874	Ribeira do Piau\xED
2208908	Ribeiro Gon\xE7alves
2209005	Rio Grande do Piau\xED
2209104	Santa Cruz do Piau\xED
2209153	Santa Cruz dos Milagres
2209203	Santa Filomena
2209302	Santa Luz
2209351	Santana do Piau\xED
2209377	Santa Rosa do Piau\xED
2209401	Santo Ant\xF4nio de Lisboa
2209450	Santo Ant\xF4nio dos Milagres
2209500	Santo In\xE1cio do Piau\xED
2209559	S\xE3o Braz do Piau\xED
2209609	S\xE3o F\xE9lix do Piau\xED
2209658	S\xE3o Francisco de Assis do Piau\xED
2209708	S\xE3o Francisco do Piau\xED
2209757	S\xE3o Gon\xE7alo do Gurgu\xE9ia
2209807	S\xE3o Gon\xE7alo do Piau\xED
2209856	S\xE3o Jo\xE3o da Canabrava
2209872	S\xE3o Jo\xE3o da Fronteira
2209906	S\xE3o Jo\xE3o da Serra
2209955	S\xE3o Jo\xE3o da Varjota
2209971	S\xE3o Jo\xE3o do Arraial
2210003	S\xE3o Jo\xE3o do Piau\xED
2210052	S\xE3o Jos\xE9 do Divino
2210102	S\xE3o Jos\xE9 do Peixe
2210201	S\xE3o Jos\xE9 do Piau\xED
2210300	S\xE3o Juli\xE3o
2210359	S\xE3o Louren\xE7o do Piau\xED
2210375	S\xE3o Luis do Piau\xED
2210383	S\xE3o Miguel da Baixa Grande
2210391	S\xE3o Miguel do Fidalgo
2210409	S\xE3o Miguel do Tapuio
2210508	S\xE3o Pedro do Piau\xED
2210607	S\xE3o Raimundo Nonato
2210623	Sebasti\xE3o Barros
2210631	Sebasti\xE3o Leal
2210656	Sigefredo Pacheco
2210706	Sim\xF5es
2210805	Simpl\xEDcio Mendes
2210904	Socorro do Piau\xED
2210938	Sussuapara
2210953	Tamboril do Piau\xED
2210979	Tanque do Piau\xED
2211001	Teresina
2211100	Uni\xE3o
2211209	Uru\xE7u\xED
2211308	Valen\xE7a do Piau\xED
2211357	V\xE1rzea Branca
2211407	V\xE1rzea Grande
2211506	Vera Mendes
2211605	Vila Nova do Piau\xED
2211704	Wall Ferraz
2300101	Abaiara
2300150	Acarape
2300200	Acara\xFA
2300309	Acopiara
2300408	Aiuaba
2300507	Alc\xE2ntaras
2300606	Altaneira
2300705	Alto Santo
2300754	Amontada
2300804	Antonina do Norte
2300903	Apuiar\xE9s
2301000	Aquiraz
2301109	Aracati
2301208	Aracoiaba
2301257	Ararend\xE1
2301307	Araripe
2301406	Aratuba
2301505	Arneiroz
2301604	Assar\xE9
2301703	Aurora
2301802	Baixio
2301851	Banabui\xFA
2301901	Barbalha
2301950	Barreira
2302008	Barro
2302057	Barroquinha
2302107	Baturit\xE9
2302206	Beberibe
2302305	Bela Cruz
2302404	Boa Viagem
2302503	Brejo Santo
2302602	Camocim
2302701	Campos Sales
2302800	Canind\xE9
2302909	Capistrano
2303006	Caridade
2303105	Carir\xE9
2303204	Cariria\xE7u
2303303	Cari\xFAs
2303402	Carnaubal
2303501	Cascavel
2303600	Catarina
2303659	Catunda
2303709	Caucaia
2303808	Cedro
2303907	Chaval
2303931	Chor\xF3
2303956	Chorozinho
2304004	Corea\xFA
2304103	Crate\xFAs
2304202	Crato
2304236	Croat\xE1
2304251	Cruz
2304269	Deputado Irapuan Pinheiro
2304277	Erer\xEA
2304285	Eus\xE9bio
2304301	Farias Brito
2304350	Forquilha
2304400	Fortaleza
2304459	Fortim
2304509	Frecheirinha
2304608	General Sampaio
2304657	Gra\xE7a
2304707	Granja
2304806	Granjeiro
2304905	Groa\xEDras
2304954	Guai\xFAba
2305001	Guaraciaba do Norte
2305100	Guaramiranga
2305209	Hidrol\xE2ndia
2305233	Horizonte
2305266	Ibaretama
2305308	Ibiapina
2305332	Ibicuitinga
2305357	Icapu\xED
2305407	Ic\xF3
2305506	Iguatu
2305605	Independ\xEAncia
2305654	Ipaporanga
2305704	Ipaumirim
2305803	Ipu
2305902	Ipueiras
2306009	Iracema
2306108	Irau\xE7uba
2306207	Itai\xE7aba
2306256	Itaitinga
2306306	Itapaj\xE9
2306405	Itapipoca
2306504	Itapi\xFAna
2306553	Itarema
2306603	Itatira
2306702	Jaguaretama
2306801	Jaguaribara
2306900	Jaguaribe
2307007	Jaguaruana
2307106	Jardim
2307205	Jati
2307254	Jijoca de Jericoacoara
2307304	Juazeiro do Norte
2307403	Juc\xE1s
2307502	Lavras da Mangabeira
2307601	Limoeiro do Norte
2307635	Madalena
2307650	Maracana\xFA
2307700	Maranguape
2307809	Marco
2307908	Martin\xF3pole
2308005	Massap\xEA
2308104	Mauriti
2308203	Meruoca
2308302	Milagres
2308351	Milh\xE3
2308377	Mira\xEDma
2308401	Miss\xE3o Velha
2308500	Momba\xE7a
2308609	Monsenhor Tabosa
2308708	Morada Nova
2308807	Mora\xFAjo
2308906	Morrinhos
2309003	Mucambo
2309102	Mulungu
2309201	Nova Olinda
2309300	Nova Russas
2309409	Novo Oriente
2309458	Ocara
2309508	Or\xF3s
2309607	Pacajus
2309706	Pacatuba
2309805	Pacoti
2309904	Pacuj\xE1
2310001	Palhano
2310100	Palm\xE1cia
2310209	Paracuru
2310258	Paraipaba
2310308	Parambu
2310407	Paramoti
2310506	Pedra Branca
2310605	Penaforte
2310704	Pentecoste
2310803	Pereiro
2310852	Pindoretama
2310902	Piquet Carneiro
2310951	Pires Ferreira
2311009	Poranga
2311108	Porteiras
2311207	Potengi
2311231	Potiretama
2311264	Quiterian\xF3polis
2311306	Quixad\xE1
2311355	Quixel\xF4
2311405	Quixeramobim
2311504	Quixer\xE9
2311603	Reden\xE7\xE3o
2311702	Reriutaba
2311801	Russas
2311900	Saboeiro
2311959	Salitre
2312007	Santana do Acara\xFA
2312106	Santana do Cariri
2312205	Santa Quit\xE9ria
2312304	S\xE3o Benedito
2312403	S\xE3o Gon\xE7alo do Amarante
2312502	S\xE3o Jo\xE3o do Jaguaribe
2312601	S\xE3o Lu\xEDs do Curu
2312700	Senador Pompeu
2312809	Senador S\xE1
2312908	Sobral
2313005	Solon\xF3pole
2313104	Tabuleiro do Norte
2313203	Tamboril
2313252	Tarrafas
2313302	Tau\xE1
2313351	Teju\xE7uoca
2313401	Tiangu\xE1
2313500	Trairi
2313559	Tururu
2313609	Ubajara
2313708	Umari
2313757	Umirim
2313807	Uruburetama
2313906	Uruoca
2313955	Varjota
2314003	V\xE1rzea Alegre
2314102	Vi\xE7osa do Cear\xE1
2400109	Acari
2400208	A\xE7u
2400307	Afonso Bezerra
2400406	\xC1gua Nova
2400505	Alexandria
2400604	Almino Afonso
2400703	Alto do Rodrigues
2400802	Angicos
2400901	Ant\xF4nio Martins
2401008	Apodi
2401107	Areia Branca
2401206	Ar\xEAs
2401305	Augusto Severo
2401404	Ba\xEDa Formosa
2401453	Bara\xFAna
2401503	Barcelona
2401602	Bento Fernandes
2401651	Bod\xF3
2401701	Bom Jesus
2401800	Brejinho
2401859	Cai\xE7ara do Norte
2401909	Cai\xE7ara do Rio do Vento
2402006	Caic\xF3
2402105	Campo Redondo
2402204	Canguaretama
2402303	Cara\xFAbas
2402402	Carna\xFAba dos Dantas
2402501	Carnaubais
2402600	Cear\xE1-Mirim
2402709	Cerro Cor\xE1
2402808	Coronel Ezequiel
2402907	Coronel Jo\xE3o Pessoa
2403004	Cruzeta
2403103	Currais Novos
2403202	Doutor Severiano
2403251	Parnamirim
2403301	Encanto
2403400	Equador
2403509	Esp\xEDrito Santo
2403608	Extremoz
2403707	Felipe Guerra
2403756	Fernando Pedroza
2403806	Flor\xE2nia
2403905	Francisco Dantas
2404002	Frutuoso Gomes
2404101	Galinhos
2404200	Goianinha
2404309	Governador Dix-Sept Rosado
2404408	Grossos
2404507	Guamar\xE9
2404606	Ielmo Marinho
2404705	Ipangua\xE7u
2404804	Ipueira
2404853	Itaj\xE1
2404903	Ita\xFA
2405009	Ja\xE7an\xE3
2405108	Janda\xEDra
2405207	Jandu\xEDs
2405306	Janu\xE1rio Cicco
2405405	Japi
2405504	Jardim de Angicos
2405603	Jardim de Piranhas
2405702	Jardim do Serid\xF3
2405801	Jo\xE3o C\xE2mara
2405900	Jo\xE3o Dias
2406007	Jos\xE9 da Penha
2406106	Jucurutu
2406155	Jundi\xE1
2406205	Lagoa d'Anta
2406304	Lagoa de Pedras
2406403	Lagoa de Velhos
2406502	Lagoa Nova
2406601	Lagoa Salgada
2406700	Lajes
2406809	Lajes Pintadas
2406908	Lucr\xE9cia
2407005	Lu\xEDs Gomes
2407104	Maca\xEDba
2407203	Macau
2407252	Major Sales
2407302	Marcelino Vieira
2407401	Martins
2407500	Maxaranguape
2407609	Messias Targino
2407708	Montanhas
2407807	Monte Alegre
2407906	Monte das Gameleiras
2408003	Mossor\xF3
2408102	Natal
2408201	N\xEDsia Floresta
2408300	Nova Cruz
2408409	Olho d'\xC1gua do Borges
2408508	Ouro Branco
2408607	Paran\xE1
2408706	Para\xFA
2408805	Parazinho
2408904	Parelhas
2408953	Rio do Fogo
2409100	Passa e Fica
2409209	Passagem
2409308	Patu
2409332	Santa Maria
2409407	Pau dos Ferros
2409506	Pedra Grande
2409605	Pedra Preta
2409704	Pedro Avelino
2409803	Pedro Velho
2409902	Pend\xEAncias
2410009	Pil\xF5es
2410108	Po\xE7o Branco
2410207	Portalegre
2410256	Porto do Mangue
2410306	Serra Caiada
2410405	Pureza
2410504	Rafael Fernandes
2410603	Rafael Godeiro
2410702	Riacho da Cruz
2410801	Riacho de Santana
2410900	Riachuelo
2411007	Rodolfo Fernandes
2411056	Tibau
2411106	Ruy Barbosa
2411205	Santa Cruz
2411403	Santana do Matos
2411429	Santana do Serid\xF3
2411502	Santo Ant\xF4nio
2411601	S\xE3o Bento do Norte
2411700	S\xE3o Bento do Trair\xED
2411809	S\xE3o Fernando
2411908	S\xE3o Francisco do Oeste
2412005	S\xE3o Gon\xE7alo do Amarante
2412104	S\xE3o Jo\xE3o do Sabugi
2412203	S\xE3o Jos\xE9 de Mipibu
2412302	S\xE3o Jos\xE9 do Campestre
2412401	S\xE3o Jos\xE9 do Serid\xF3
2412500	S\xE3o Miguel
2412559	S\xE3o Miguel do Gostoso
2412609	S\xE3o Paulo do Potengi
2412708	S\xE3o Pedro
2412807	S\xE3o Rafael
2412906	S\xE3o Tom\xE9
2413003	S\xE3o Vicente
2413102	Senador El\xF3i de Souza
2413201	Senador Georgino Avelino
2413300	Serra de S\xE3o Bento
2413359	Serra do Mel
2413409	Serra Negra do Norte
2413508	Serrinha
2413557	Serrinha dos Pintos
2413607	Severiano Melo
2413706	S\xEDtio Novo
2413805	Taboleiro Grande
2413904	Taipu
2414001	Tangar\xE1
2414100	Tenente Ananias
2414159	Tenente Laurentino Cruz
2414209	Tibau do Sul
2414308	Timba\xFAba dos Batistas
2414407	Touros
2414456	Triunfo Potiguar
2414506	Umarizal
2414605	Upanema
2414704	V\xE1rzea
2414753	Venha-Ver
2414803	Vera Cruz
2414902	Vi\xE7osa
2415008	Vila Flor
2500106	\xC1gua Branca
2500205	Aguiar
2500304	Alagoa Grande
2500403	Alagoa Nova
2500502	Alagoinha
2500536	Alcantil
2500577	Algod\xE3o de Janda\xEDra
2500601	Alhandra
2500700	S\xE3o Jo\xE3o do Rio do Peixe
2500734	Amparo
2500775	Aparecida
2500809	Ara\xE7agi
2500908	Arara
2501005	Araruna
2501104	Areia
2501153	Areia de Bara\xFAnas
2501203	Areial
2501302	Aroeiras
2501351	Assun\xE7\xE3o
2501401	Ba\xEDa da Trai\xE7\xE3o
2501500	Bananeiras
2501534	Bara\xFAna
2501575	Barra de Santana
2501609	Barra de Santa Rosa
2501708	Barra de S\xE3o Miguel
2501807	Bayeux
2501906	Bel\xE9m
2502003	Bel\xE9m do Brejo do Cruz
2502052	Bernardino Batista
2502102	Boa Ventura
2502151	Boa Vista
2502201	Bom Jesus
2502300	Bom Sucesso
2502409	Bonito de Santa F\xE9
2502508	Boqueir\xE3o
2502607	Igaracy
2502706	Borborema
2502805	Brejo do Cruz
2502904	Brejo dos Santos
2503001	Caapor\xE3
2503100	Cabaceiras
2503209	Cabedelo
2503308	Cachoeira dos \xCDndios
2503407	Cacimba de Areia
2503506	Cacimba de Dentro
2503555	Cacimbas
2503605	Cai\xE7ara
2503704	Cajazeiras
2503753	Cajazeirinhas
2503803	Caldas Brand\xE3o
2503902	Camala\xFA
2504009	Campina Grande
2504033	Capim
2504074	Cara\xFAbas
2504108	Carrapateira
2504157	Casserengue
2504207	Catingueira
2504306	Catol\xE9 do Rocha
2504355	Caturit\xE9
2504405	Concei\xE7\xE3o
2504504	Condado
2504603	Conde
2504702	Congo
2504801	Coremas
2504850	Coxixola
2504900	Cruz do Esp\xEDrito Santo
2505006	Cubati
2505105	Cuit\xE9
2505204	Cuitegi
2505238	Cuit\xE9 de Mamanguape
2505279	Curral de Cima
2505303	Curral Velho
2505352	Dami\xE3o
2505402	Desterro
2505501	Vista Serrana
2505600	Diamante
2505709	Dona In\xEAs
2505808	Duas Estradas
2505907	Emas
2506004	Esperan\xE7a
2506103	Fagundes
2506202	Frei Martinho
2506251	Gado Bravo
2506301	Guarabira
2506400	Gurinh\xE9m
2506509	Gurj\xE3o
2506608	Ibiara
2506707	Imaculada
2506806	Ing\xE1
2506905	Itabaiana
2507002	Itaporanga
2507101	Itapororoca
2507200	Itatuba
2507309	Jacara\xFA
2507408	Jeric\xF3
2507507	Jo\xE3o Pessoa
2507606	Juarez T\xE1vora
2507705	Juazeirinho
2507804	Junco do Serid\xF3
2507903	Juripiranga
2508000	Juru
2508109	Lagoa
2508208	Lagoa de Dentro
2508307	Lagoa Seca
2508406	Lastro
2508505	Livramento
2508554	Logradouro
2508604	Lucena
2508703	M\xE3e d'\xC1gua
2508802	Malta
2508901	Mamanguape
2509008	Mana\xEDra
2509057	Marca\xE7\xE3o
2509107	Mari
2509156	Mariz\xF3polis
2509206	Massaranduba
2509305	Mataraca
2509339	Matinhas
2509370	Mato Grosso
2509396	Matur\xE9ia
2509404	Mogeiro
2509503	Montadas
2509602	Monte Horebe
2509701	Monteiro
2509800	Mulungu
2509909	Natuba
2510006	Nazarezinho
2510105	Nova Floresta
2510204	Nova Olinda
2510303	Nova Palmeira
2510402	Olho d'\xC1gua
2510501	Olivedos
2510600	Ouro Velho
2510659	Parari
2510709	Passagem
2510808	Patos
2510907	Paulista
2511004	Pedra Branca
2511103	Pedra Lavrada
2511202	Pedras de Fogo
2511301	Pianc\xF3
2511400	Picu\xED
2511509	Pilar
2511608	Pil\xF5es
2511707	Pil\xF5ezinhos
2511806	Pirpirituba
2511905	Pitimbu
2512002	Pocinhos
2512036	Po\xE7o Dantas
2512077	Po\xE7o de Jos\xE9 de Moura
2512101	Pombal
2512200	Prata
2512309	Princesa Isabel
2512408	Puxinan\xE3
2512507	Queimadas
2512606	Quixaba
2512705	Rem\xEDgio
2512721	Pedro R\xE9gis
2512747	Riach\xE3o
2512754	Riach\xE3o do Bacamarte
2512762	Riach\xE3o do Po\xE7o
2512788	Riacho de Santo Ant\xF4nio
2512804	Riacho dos Cavalos
2512903	Rio Tinto
2513000	Salgadinho
2513109	Salgado de S\xE3o F\xE9lix
2513158	Santa Cec\xEDlia
2513208	Santa Cruz
2513307	Santa Helena
2513356	Santa In\xEAs
2513406	Santa Luzia
2513505	Santana de Mangueira
2513604	Santana dos Garrotes
2513653	Joca Claudino
2513703	Santa Rita
2513802	Santa Teresinha
2513851	Santo Andr\xE9
2513901	S\xE3o Bento
2513927	S\xE3o Bentinho
2513943	S\xE3o Domingos do Cariri
2513968	S\xE3o Domingos
2513984	S\xE3o Francisco
2514008	S\xE3o Jo\xE3o do Cariri
2514107	S\xE3o Jo\xE3o do Tigre
2514206	S\xE3o Jos\xE9 da Lagoa Tapada
2514305	S\xE3o Jos\xE9 de Caiana
2514404	S\xE3o Jos\xE9 de Espinharas
2514453	S\xE3o Jos\xE9 dos Ramos
2514503	S\xE3o Jos\xE9 de Piranhas
2514552	S\xE3o Jos\xE9 de Princesa
2514602	S\xE3o Jos\xE9 do Bonfim
2514651	S\xE3o Jos\xE9 do Brejo do Cruz
2514701	S\xE3o Jos\xE9 do Sabugi
2514800	S\xE3o Jos\xE9 dos Cordeiros
2514909	S\xE3o Mamede
2515005	S\xE3o Miguel de Taipu
2515104	S\xE3o Sebasti\xE3o de Lagoa de Ro\xE7a
2515203	S\xE3o Sebasti\xE3o do Umbuzeiro
2515302	Sap\xE9
2515401	S\xE3o Vicente do Serid\xF3
2515500	Serra Branca
2515609	Serra da Raiz
2515708	Serra Grande
2515807	Serra Redonda
2515906	Serraria
2515930	Sert\xE3ozinho
2515971	Sobrado
2516003	Sol\xE2nea
2516102	Soledade
2516151	Soss\xEAgo
2516201	Sousa
2516300	Sum\xE9
2516409	Tacima
2516508	Tapero\xE1
2516607	Tavares
2516706	Teixeira
2516755	Ten\xF3rio
2516805	Triunfo
2516904	Uira\xFAna
2517001	Umbuzeiro
2517100	V\xE1rzea
2517209	Vieir\xF3polis
2517407	Zabel\xEA
2600054	Abreu e Lima
2600104	Afogados da Ingazeira
2600203	Afr\xE2nio
2600302	Agrestina
2600401	\xC1gua Preta
2600500	\xC1guas Belas
2600609	Alagoinha
2600708	Alian\xE7a
2600807	Altinho
2600906	Amaraji
2601003	Angelim
2601052	Ara\xE7oiaba
2601102	Araripina
2601201	Arcoverde
2601300	Barra de Guabiraba
2601409	Barreiros
2601508	Bel\xE9m de Maria
2601607	Bel\xE9m do S\xE3o Francisco
2601706	Belo Jardim
2601805	Bet\xE2nia
2601904	Bezerros
2602001	Bodoc\xF3
2602100	Bom Conselho
2602209	Bom Jardim
2602308	Bonito
2602407	Brej\xE3o
2602506	Brejinho
2602605	Brejo da Madre de Deus
2602704	Buenos Aires
2602803	Bu\xEDque
2602902	Cabo de Santo Agostinho
2603009	Cabrob\xF3
2603108	Cachoeirinha
2603207	Caet\xE9s
2603306	Cal\xE7ado
2603405	Calumbi
2603454	Camaragibe
2603504	Camocim de S\xE3o F\xE9lix
2603603	Camutanga
2603702	Canhotinho
2603801	Capoeiras
2603900	Carna\xEDba
2603926	Carnaubeira da Penha
2604007	Carpina
2604106	Caruaru
2604155	Casinhas
2604205	Catende
2604304	Cedro
2604403	Ch\xE3 de Alegria
2604502	Ch\xE3 Grande
2604601	Condado
2604700	Correntes
2604809	Cort\xEAs
2604908	Cumaru
2605004	Cupira
2605103	Cust\xF3dia
2605152	Dormentes
2605202	Escada
2605301	Exu
2605400	Feira Nova
2605459	Fernando de Noronha
2605509	Ferreiros
2605608	Flores
2605707	Floresta
2605806	Frei Miguelinho
2605905	Gameleira
2606002	Garanhuns
2606101	Gl\xF3ria do Goit\xE1
2606200	Goiana
2606309	Granito
2606408	Gravat\xE1
2606507	Iati
2606606	Ibimirim
2606705	Ibirajuba
2606804	Igarassu
2606903	Iguaracy
2607000	Inaj\xE1
2607109	Ingazeira
2607208	Ipojuca
2607307	Ipubi
2607406	Itacuruba
2607505	Ita\xEDba
2607604	Ilha de Itamarac\xE1
2607653	Itamb\xE9
2607703	Itapetim
2607752	Itapissuma
2607802	Itaquitinga
2607901	Jaboat\xE3o dos Guararapes
2607950	Jaqueira
2608008	Jata\xFAba
2608057	Jatob\xE1
2608107	Jo\xE3o Alfredo
2608206	Joaquim Nabuco
2608255	Jucati
2608305	Jupi
2608404	Jurema
2608453	Lagoa do Carro
2608503	Lagoa de Itaenga
2608602	Lagoa do Ouro
2608701	Lagoa dos Gatos
2608750	Lagoa Grande
2608800	Lajedo
2608909	Limoeiro
2609006	Macaparana
2609105	Machados
2609154	Manari
2609204	Maraial
2609303	Mirandiba
2609402	Moreno
2609501	Nazar\xE9 da Mata
2609600	Olinda
2609709	Orob\xF3
2609808	Oroc\xF3
2609907	Ouricuri
2610004	Palmares
2610103	Palmeirina
2610202	Panelas
2610301	Paranatama
2610400	Parnamirim
2610509	Passira
2610608	Paudalho
2610707	Paulista
2610806	Pedra
2610905	Pesqueira
2611002	Petrol\xE2ndia
2611101	Petrolina
2611200	Po\xE7\xE3o
2611309	Pombos
2611408	Primavera
2611507	Quipap\xE1
2611533	Quixaba
2611606	Recife
2611705	Riacho das Almas
2611804	Ribeir\xE3o
2611903	Rio Formoso
2612000	Sair\xE9
2612109	Salgadinho
2612208	Salgueiro
2612307	Salo\xE1
2612406	Sanhar\xF3
2612455	Santa Cruz
2612471	Santa Cruz da Baixa Verde
2612505	Santa Cruz do Capibaribe
2612554	Santa Filomena
2612604	Santa Maria da Boa Vista
2612703	Santa Maria do Cambuc\xE1
2612802	Santa Terezinha
2612901	S\xE3o Benedito do Sul
2613008	S\xE3o Bento do Una
2613107	S\xE3o Caitano
2613206	S\xE3o Jo\xE3o
2613305	S\xE3o Joaquim do Monte
2613404	S\xE3o Jos\xE9 da Coroa Grande
2613503	S\xE3o Jos\xE9 do Belmonte
2613602	S\xE3o Jos\xE9 do Egito
2613701	S\xE3o Louren\xE7o da Mata
2613800	S\xE3o Vicente F\xE9rrer
2613909	Serra Talhada
2614006	Serrita
2614105	Sert\xE2nia
2614204	Sirinha\xE9m
2614303	Moreil\xE2ndia
2614402	Solid\xE3o
2614501	Surubim
2614600	Tabira
2614709	Tacaimb\xF3
2614808	Tacaratu
2614857	Tamandar\xE9
2615003	Taquaritinga do Norte
2615102	Terezinha
2615201	Terra Nova
2615300	Timba\xFAba
2615409	Toritama
2615508	Tracunha\xE9m
2615607	Trindade
2615706	Triunfo
2615805	Tupanatinga
2615904	Tuparetama
2616001	Venturosa
2616100	Verdejante
2616183	Vertente do L\xE9rio
2616209	Vertentes
2616308	Vic\xEAncia
2616407	Vit\xF3ria de Santo Ant\xE3o
2616506	Xex\xE9u
2700102	\xC1gua Branca
2700201	Anadia
2700300	Arapiraca
2700409	Atalaia
2700508	Barra de Santo Ant\xF4nio
2700607	Barra de S\xE3o Miguel
2700706	Batalha
2700805	Bel\xE9m
2700904	Belo Monte
2701001	Boca da Mata
2701100	Branquinha
2701209	Cacimbinhas
2701308	Cajueiro
2701357	Campestre
2701407	Campo Alegre
2701506	Campo Grande
2701605	Canapi
2701704	Capela
2701803	Carneiros
2701902	Ch\xE3 Preta
2702009	Coit\xE9 do N\xF3ia
2702108	Col\xF4nia Leopoldina
2702207	Coqueiro Seco
2702306	Coruripe
2702355	Cra\xEDbas
2702405	Delmiro Gouveia
2702504	Dois Riachos
2702553	Estrela de Alagoas
2702603	Feira Grande
2702702	Feliz Deserto
2702801	Flexeiras
2702900	Girau do Ponciano
2703007	Ibateguara
2703106	Igaci
2703205	Igreja Nova
2703304	Inhapi
2703403	Jacar\xE9 dos Homens
2703502	Jacu\xEDpe
2703601	Japaratinga
2703700	Jaramataia
2703759	Jequi\xE1 da Praia
2703809	Joaquim Gomes
2703908	Jundi\xE1
2704005	Junqueiro
2704104	Lagoa da Canoa
2704203	Limoeiro de Anadia
2704302	Macei\xF3
2704401	Major Isidoro
2704500	Maragogi
2704609	Maravilha
2704708	Marechal Deodoro
2704807	Maribondo
2704906	Mar Vermelho
2705002	Mata Grande
2705101	Matriz de Camaragibe
2705200	Messias
2705309	Minador do Negr\xE3o
2705408	Monteir\xF3polis
2705507	Murici
2705606	Novo Lino
2705705	Olho d'\xC1gua das Flores
2705804	Olho d'\xC1gua do Casado
2705903	Olho d'\xC1gua Grande
2706000	Oliven\xE7a
2706109	Ouro Branco
2706208	Palestina
2706307	Palmeira dos \xCDndios
2706406	P\xE3o de A\xE7\xFAcar
2706422	Pariconha
2706448	Paripueira
2706505	Passo de Camaragibe
2706604	Paulo Jacinto
2706703	Penedo
2706802	Pia\xE7abu\xE7u
2706901	Pilar
2707008	Pindoba
2707107	Piranhas
2707206	Po\xE7o das Trincheiras
2707305	Porto Calvo
2707404	Porto de Pedras
2707503	Porto Real do Col\xE9gio
2707602	Quebrangulo
2707701	Rio Largo
2707800	Roteiro
2707909	Santa Luzia do Norte
2708006	Santana do Ipanema
2708105	Santana do Munda\xFA
2708204	S\xE3o Br\xE1s
2708303	S\xE3o Jos\xE9 da Laje
2708402	S\xE3o Jos\xE9 da Tapera
2708501	S\xE3o Lu\xEDs do Quitunde
2708600	S\xE3o Miguel dos Campos
2708709	S\xE3o Miguel dos Milagres
2708808	S\xE3o Sebasti\xE3o
2708907	Satuba
2708956	Senador Rui Palmeira
2709004	Tanque d'Arca
2709103	Taquarana
2709152	Teot\xF4nio Vilela
2709202	Traipu
2709301	Uni\xE3o dos Palmares
2709400	Vi\xE7osa
2800100	Amparo de S\xE3o Francisco
2800209	Aquidab\xE3
2800308	Aracaju
2800407	Arau\xE1
2800506	Areia Branca
2800605	Barra dos Coqueiros
2800670	Boquim
2800704	Brejo Grande
2801009	Campo do Brito
2801108	Canhoba
2801207	Canind\xE9 de S\xE3o Francisco
2801306	Capela
2801405	Carira
2801504	Carm\xF3polis
2801603	Cedro de S\xE3o Jo\xE3o
2801702	Cristin\xE1polis
2801900	Cumbe
2802007	Divina Pastora
2802106	Est\xE2ncia
2802205	Feira Nova
2802304	Frei Paulo
2802403	Gararu
2802502	General Maynard
2802601	Gracho Cardoso
2802700	Ilha das Flores
2802809	Indiaroba
2802908	Itabaiana
2803005	Itabaianinha
2803104	Itabi
2803203	Itaporanga d'Ajuda
2803302	Japaratuba
2803401	Japoat\xE3
2803500	Lagarto
2803609	Laranjeiras
2803708	Macambira
2803807	Malhada dos Bois
2803906	Malhador
2804003	Maruim
2804102	Moita Bonita
2804201	Monte Alegre de Sergipe
2804300	Muribeca
2804409	Ne\xF3polis
2804458	Nossa Senhora Aparecida
2804508	Nossa Senhora da Gl\xF3ria
2804607	Nossa Senhora das Dores
2804706	Nossa Senhora de Lourdes
2804805	Nossa Senhora do Socorro
2804904	Pacatuba
2805000	Pedra Mole
2805109	Pedrinhas
2805208	Pinh\xE3o
2805307	Pirambu
2805406	Po\xE7o Redondo
2805505	Po\xE7o Verde
2805604	Porto da Folha
2805703	Propri\xE1
2805802	Riach\xE3o do Dantas
2805901	Riachuelo
2806008	Ribeir\xF3polis
2806107	Ros\xE1rio do Catete
2806206	Salgado
2806305	Santa Luzia do Itanhy
2806404	Santana do S\xE3o Francisco
2806503	Santa Rosa de Lima
2806602	Santo Amaro das Brotas
2806701	S\xE3o Crist\xF3v\xE3o
2806800	S\xE3o Domingos
2806909	S\xE3o Francisco
2807006	S\xE3o Miguel do Aleixo
2807105	Sim\xE3o Dias
2807204	Siriri
2807303	Telha
2807402	Tobias Barreto
2807501	Tomar do Geru
2807600	Umba\xFAba
2900108	Aba\xEDra
2900207	Abar\xE9
2900306	Acajutiba
2900355	Adustina
2900405	\xC1gua Fria
2900504	\xC9rico Cardoso
2900603	Aiquara
2900702	Alagoinhas
2900801	Alcoba\xE7a
2900900	Almadina
2901007	Amargosa
2901106	Am\xE9lia Rodrigues
2901155	Am\xE9rica Dourada
2901205	Anag\xE9
2901304	Andara\xED
2901353	Andorinha
2901403	Angical
2901502	Anguera
2901601	Antas
2901700	Ant\xF4nio Cardoso
2901809	Ant\xF4nio Gon\xE7alves
2901908	Apor\xE1
2901957	Apuarema
2902005	Aracatu
2902054	Ara\xE7\xE1s
2902104	Araci
2902203	Aramari
2902252	Arataca
2902302	Aratu\xEDpe
2902401	Aurelino Leal
2902500	Baian\xF3polis
2902609	Baixa Grande
2902658	Banza\xEA
2902708	Barra
2902807	Barra da Estiva
2902906	Barra do Cho\xE7a
2903003	Barra do Mendes
2903102	Barra do Rocha
2903201	Barreiras
2903235	Barro Alto
2903276	Barrocas
2903300	Barro Preto
2903409	Belmonte
2903508	Belo Campo
2903607	Biritinga
2903706	Boa Nova
2903805	Boa Vista do Tupim
2903904	Bom Jesus da Lapa
2903953	Bom Jesus da Serra
2904001	Boninal
2904050	Bonito
2904100	Boquira
2904209	Botupor\xE3
2904308	Brej\xF5es
2904407	Brejol\xE2ndia
2904506	Brotas de Maca\xFAbas
2904605	Brumado
2904704	Buerarema
2904753	Buritirama
2904803	Caatiba
2904852	Cabaceiras do Paragua\xE7u
2904902	Cachoeira
2905008	Cacul\xE9
2905107	Ca\xE9m
2905156	Caetanos
2905206	Caetit\xE9
2905305	Cafarnaum
2905404	Cairu
2905503	Caldeir\xE3o Grande
2905602	Camacan
2905701	Cama\xE7ari
2905800	Camamu
2905909	Campo Alegre de Lourdes
2906006	Campo Formoso
2906105	Can\xE1polis
2906204	Canarana
2906303	Canavieiras
2906402	Candeal
2906501	Candeias
2906600	Candiba
2906709	C\xE2ndido Sales
2906808	Cansan\xE7\xE3o
2906824	Canudos
2906857	Capela do Alto Alegre
2906873	Capim Grosso
2906899	Cara\xEDbas
2906907	Caravelas
2907004	Cardeal da Silva
2907103	Carinhanha
2907202	Casa Nova
2907301	Castro Alves
2907400	Catol\xE2ndia
2907509	Catu
2907558	Caturama
2907608	Central
2907707	Chorroch\xF3
2907806	C\xEDcero Dantas
2907905	Cip\xF3
2908002	Coaraci
2908101	Cocos
2908200	Concei\xE7\xE3o da Feira
2908309	Concei\xE7\xE3o do Almeida
2908408	Concei\xE7\xE3o do Coit\xE9
2908507	Concei\xE7\xE3o do Jacu\xEDpe
2908606	Conde
2908705	Conde\xFAba
2908804	Contendas do Sincor\xE1
2908903	Cora\xE7\xE3o de Maria
2909000	Cordeiros
2909109	Coribe
2909208	Coronel Jo\xE3o S\xE1
2909307	Correntina
2909406	Cotegipe
2909505	Cravol\xE2ndia
2909604	Cris\xF3polis
2909703	Crist\xF3polis
2909802	Cruz das Almas
2909901	Cura\xE7\xE1
2910008	D\xE1rio Meira
2910057	Dias d'\xC1vila
2910107	Dom Bas\xEDlio
2910206	Dom Macedo Costa
2910305	El\xEDsio Medrado
2910404	Encruzilhada
2910503	Entre Rios
2910602	Esplanada
2910701	Euclides da Cunha
2910727	Eun\xE1polis
2910750	F\xE1tima
2910776	Feira da Mata
2910800	Feira de Santana
2910859	Filad\xE9lfia
2910909	Firmino Alves
2911006	Floresta Azul
2911105	Formosa do Rio Preto
2911204	Gandu
2911253	Gavi\xE3o
2911303	Gentio do Ouro
2911402	Gl\xF3ria
2911501	Gongogi
2911600	Governador Mangabeira
2911659	Guajeru
2911709	Guanambi
2911808	Guaratinga
2911857	Heli\xF3polis
2911907	Ia\xE7u
2912004	Ibiassuc\xEA
2912103	Ibicara\xED
2912202	Ibicoara
2912301	Ibicu\xED
2912400	Ibipeba
2912509	Ibipitanga
2912608	Ibiquera
2912707	Ibirapitanga
2912806	Ibirapu\xE3
2912905	Ibirataia
2913002	Ibitiara
2913101	Ibitit\xE1
2913200	Ibotirama
2913309	Ichu
2913408	Igapor\xE3
2913457	Igrapi\xFAna
2913507	Igua\xED
2913606	Ilh\xE9us
2913705	Inhambupe
2913804	Ipecaet\xE1
2913903	Ipia\xFA
2914000	Ipir\xE1
2914109	Ipupiara
2914208	Irajuba
2914307	Iramaia
2914406	Iraquara
2914505	Irar\xE1
2914604	Irec\xEA
2914653	Itabela
2914703	Itaberaba
2914802	Itabuna
2914901	Itacar\xE9
2915007	Itaet\xE9
2915106	Itagi
2915205	Itagib\xE1
2915304	Itagimirim
2915353	Itagua\xE7u da Bahia
2915403	Itaju do Col\xF4nia
2915502	Itaju\xEDpe
2915601	Itamaraju
2915700	Itamari
2915809	Itamb\xE9
2915908	Itanagra
2916005	Itanh\xE9m
2916104	Itaparica
2916203	Itap\xE9
2916302	Itapebi
2916401	Itapetinga
2916500	Itapicuru
2916609	Itapitanga
2916708	Itaquara
2916807	Itarantim
2916856	Itatim
2916906	Itiru\xE7u
2917003	Iti\xFAba
2917102	Itoror\xF3
2917201	Itua\xE7u
2917300	Ituber\xE1
2917334	Iuiu
2917359	Jaborandi
2917409	Jacaraci
2917508	Jacobina
2917607	Jaguaquara
2917706	Jaguarari
2917805	Jaguaripe
2917904	Janda\xEDra
2918001	Jequi\xE9
2918100	Jeremoabo
2918209	Jiquiri\xE7\xE1
2918308	Jita\xFAna
2918357	Jo\xE3o Dourado
2918407	Juazeiro
2918456	Jucuru\xE7u
2918506	Jussara
2918555	Jussari
2918605	Jussiape
2918704	Lafaiete Coutinho
2918753	Lagoa Real
2918803	Laje
2918902	Lajed\xE3o
2919009	Lajedinho
2919058	Lajedo do Tabocal
2919108	Lamar\xE3o
2919157	Lap\xE3o
2919207	Lauro de Freitas
2919306	Len\xE7\xF3is
2919405	Lic\xEDnio de Almeida
2919504	Livramento de Nossa Senhora
2919553	Lu\xEDs Eduardo Magalh\xE3es
2919603	Macajuba
2919702	Macarani
2919801	Maca\xFAbas
2919900	Macurur\xE9
2919926	Madre de Deus
2919959	Maetinga
2920007	Maiquinique
2920106	Mairi
2920205	Malhada
2920304	Malhada de Pedras
2920403	Manoel Vitorino
2920452	Mansid\xE3o
2920502	Marac\xE1s
2920601	Maragogipe
2920700	Mara\xFA
2920809	Marcion\xEDlio Souza
2920908	Mascote
2921005	Mata de S\xE3o Jo\xE3o
2921054	Matina
2921104	Medeiros Neto
2921203	Miguel Calmon
2921302	Milagres
2921401	Mirangaba
2921450	Mirante
2921500	Monte Santo
2921609	Morpar\xE1
2921708	Morro do Chap\xE9u
2921807	Mortugaba
2921906	Mucug\xEA
2922003	Mucuri
2922052	Mulungu do Morro
2922102	Mundo Novo
2922201	Muniz Ferreira
2922250	Muqu\xE9m do S\xE3o Francisco
2922300	Muritiba
2922409	Mutu\xEDpe
2922508	Nazar\xE9
2922607	Nilo Pe\xE7anha
2922656	Nordestina
2922706	Nova Cana\xE3
2922730	Nova F\xE1tima
2922755	Nova Ibi\xE1
2922805	Nova Itarana
2922854	Nova Reden\xE7\xE3o
2922904	Nova Soure
2923001	Nova Vi\xE7osa
2923035	Novo Horizonte
2923050	Novo Triunfo
2923100	Olindina
2923209	Oliveira dos Brejinhos
2923308	Ouri\xE7angas
2923357	Ourol\xE2ndia
2923407	Palmas de Monte Alto
2923506	Palmeiras
2923605	Paramirim
2923704	Paratinga
2923803	Paripiranga
2923902	Pau Brasil
2924009	Paulo Afonso
2924058	P\xE9 de Serra
2924108	Pedr\xE3o
2924207	Pedro Alexandre
2924306	Piat\xE3
2924405	Pil\xE3o Arcado
2924504	Pinda\xED
2924603	Pindoba\xE7u
2924652	Pintadas
2924678	Pira\xED do Norte
2924702	Pirip\xE1
2924801	Piritiba
2924900	Planaltino
2925006	Planalto
2925105	Po\xE7\xF5es
2925204	Pojuca
2925253	Ponto Novo
2925303	Porto Seguro
2925402	Potiragu\xE1
2925501	Prado
2925600	Presidente Dutra
2925709	Presidente J\xE2nio Quadros
2925758	Presidente Tancredo Neves
2925808	Queimadas
2925907	Quijingue
2925931	Quixabeira
2925956	Rafael Jambeiro
2926004	Remanso
2926103	Retirol\xE2ndia
2926202	Riach\xE3o das Neves
2926301	Riach\xE3o do Jacu\xEDpe
2926400	Riacho de Santana
2926509	Ribeira do Amparo
2926608	Ribeira do Pombal
2926657	Ribeir\xE3o do Largo
2926707	Rio de Contas
2926806	Rio do Ant\xF4nio
2926905	Rio do Pires
2927002	Rio Real
2927101	Rodelas
2927200	Ruy Barbosa
2927309	Salinas da Margarida
2927408	Salvador
2927507	Santa B\xE1rbara
2927606	Santa Br\xEDgida
2927705	Santa Cruz Cabr\xE1lia
2927804	Santa Cruz da Vit\xF3ria
2927903	Santa In\xEAs
2928000	Santaluz
2928059	Santa Luzia
2928109	Santa Maria da Vit\xF3ria
2928208	Santana
2928307	Santan\xF3polis
2928406	Santa Rita de C\xE1ssia
2928505	Santa Terezinha
2928604	Santo Amaro
2928703	Santo Ant\xF4nio de Jesus
2928802	Santo Est\xEAv\xE3o
2928901	S\xE3o Desid\xE9rio
2928950	S\xE3o Domingos
2929008	S\xE3o F\xE9lix
2929057	S\xE3o F\xE9lix do Coribe
2929107	S\xE3o Felipe
2929206	S\xE3o Francisco do Conde
2929255	S\xE3o Gabriel
2929305	S\xE3o Gon\xE7alo dos Campos
2929354	S\xE3o Jos\xE9 da Vit\xF3ria
2929370	S\xE3o Jos\xE9 do Jacu\xEDpe
2929404	S\xE3o Miguel das Matas
2929503	S\xE3o Sebasti\xE3o do Pass\xE9
2929602	Sapea\xE7u
2929701	S\xE1tiro Dias
2929750	Saubara
2929800	Sa\xFAde
2929909	Seabra
2930006	Sebasti\xE3o Laranjeiras
2930105	Senhor do Bonfim
2930154	Serra do Ramalho
2930204	Sento S\xE9
2930303	Serra Dourada
2930402	Serra Preta
2930501	Serrinha
2930600	Serrol\xE2ndia
2930709	Sim\xF5es Filho
2930758	S\xEDtio do Mato
2930766	S\xEDtio do Quinto
2930774	Sobradinho
2930808	Souto Soares
2930907	Tabocas do Brejo Velho
2931004	Tanha\xE7u
2931053	Tanque Novo
2931103	Tanquinho
2931202	Tapero\xE1
2931301	Tapiramut\xE1
2931350	Teixeira de Freitas
2931400	Teodoro Sampaio
2931509	Teofil\xE2ndia
2931608	Teol\xE2ndia
2931707	Terra Nova
2931806	Tremedal
2931905	Tucano
2932002	Uau\xE1
2932101	Uba\xEDra
2932200	Ubaitaba
2932309	Ubat\xE3
2932408	Uiba\xED
2932457	Umburanas
2932507	Una
2932606	Urandi
2932705	Uru\xE7uca
2932804	Utinga
2932903	Valen\xE7a
2933000	Valente
2933059	V\xE1rzea da Ro\xE7a
2933109	V\xE1rzea do Po\xE7o
2933158	V\xE1rzea Nova
2933174	Varzedo
2933208	Vera Cruz
2933257	Vereda
2933307	Vit\xF3ria da Conquista
2933406	Wagner
2933455	Wanderley
2933505	Wenceslau Guimar\xE3es
2933604	Xique-Xique
3100104	Abadia dos Dourados
3100203	Abaet\xE9
3100302	Abre Campo
3100401	Acaiaca
3100500	A\xE7ucena
3100609	\xC1gua Boa
3100708	\xC1gua Comprida
3100807	Aguanil
3100906	\xC1guas Formosas
3101003	\xC1guas Vermelhas
3101102	Aimor\xE9s
3101201	Aiuruoca
3101300	Alagoa
3101409	Albertina
3101508	Al\xE9m Para\xEDba
3101607	Alfenas
3101631	Alfredo Vasconcelos
3101706	Almenara
3101805	Alpercata
3101904	Alpin\xF3polis
3102001	Alterosa
3102050	Alto Capara\xF3
3102100	Alto Rio Doce
3102209	Alvarenga
3102308	Alvin\xF3polis
3102407	Alvorada de Minas
3102506	Amparo do Serra
3102605	Andradas
3102704	Cachoeira de Paje\xFA
3102803	Andrel\xE2ndia
3102852	Angel\xE2ndia
3102902	Ant\xF4nio Carlos
3103009	Ant\xF4nio Dias
3103108	Ant\xF4nio Prado de Minas
3103207	Ara\xE7a\xED
3103306	Aracitaba
3103405	Ara\xE7ua\xED
3103504	Araguari
3103603	Arantina
3103702	Araponga
3103751	Arapor\xE3
3103801	Arapu\xE1
3103900	Ara\xFAjos
3104007	Arax\xE1
3104106	Arceburgo
3104205	Arcos
3104304	Areado
3104403	Argirita
3104452	Aricanduva
3104502	Arinos
3104601	Astolfo Dutra
3104700	Atal\xE9ia
3104809	Augusto de Lima
3104908	Baependi
3105004	Baldim
3105103	Bambu\xED
3105202	Bandeira
3105301	Bandeira do Sul
3105400	Bar\xE3o de Cocais
3105509	Bar\xE3o de Monte Alto
3105608	Barbacena
3105707	Barra Longa
3105905	Barroso
3106002	Bela Vista de Minas
3106101	Belmiro Braga
3106200	Belo Horizonte
3106309	Belo Oriente
3106408	Belo Vale
3106507	Berilo
3106606	Bert\xF3polis
3106655	Berizal
3106705	Betim
3106804	Bias Fortes
3106903	Bicas
3107000	Biquinhas
3107109	Boa Esperan\xE7a
3107208	Bocaina de Minas
3107307	Bocai\xFAva
3107406	Bom Despacho
3107505	Bom Jardim de Minas
3107604	Bom Jesus da Penha
3107703	Bom Jesus do Amparo
3107802	Bom Jesus do Galho
3107901	Bom Repouso
3108008	Bom Sucesso
3108107	Bonfim
3108206	Bonfin\xF3polis de Minas
3108255	Bonito de Minas
3108305	Borda da Mata
3108404	Botelhos
3108503	Botumirim
3108552	Brasil\xE2ndia de Minas
3108602	Bras\xEDlia de Minas
3108701	Br\xE1s Pires
3108800	Bra\xFAnas
3108909	Braz\xF3polis
3109006	Brumadinho
3109105	Bueno Brand\xE3o
3109204	Buen\xF3polis
3109253	Bugre
3109303	Buritis
3109402	Buritizeiro
3109451	Cabeceira Grande
3109501	Cabo Verde
3109600	Cachoeira da Prata
3109709	Cachoeira de Minas
3109808	Cachoeira Dourada
3109907	Caetan\xF3polis
3110004	Caet\xE9
3110103	Caiana
3110202	Cajuri
3110301	Caldas
3110400	Camacho
3110509	Camanducaia
3110608	Cambu\xED
3110707	Cambuquira
3110806	Campan\xE1rio
3110905	Campanha
3111002	Campestre
3111101	Campina Verde
3111150	Campo Azul
3111200	Campo Belo
3111309	Campo do Meio
3111408	Campo Florido
3111507	Campos Altos
3111606	Campos Gerais
3111705	Cana\xE3
3111804	Can\xE1polis
3111903	Cana Verde
3112000	Candeias
3112059	Cantagalo
3112109	Capara\xF3
3112208	Capela Nova
3112307	Capelinha
3112406	Capetinga
3112505	Capim Branco
3112604	Capin\xF3polis
3112653	Capit\xE3o Andrade
3112703	Capit\xE3o En\xE9as
3112802	Capit\xF3lio
3112901	Caputira
3113008	Cara\xED
3113107	Carana\xEDba
3113206	Caranda\xED
3113305	Carangola
3113404	Caratinga
3113503	Carbonita
3113602	Carea\xE7u
3113701	Carlos Chagas
3113800	Carm\xE9sia
3113909	Carmo da Cachoeira
3114006	Carmo da Mata
3114105	Carmo de Minas
3114204	Carmo do Cajuru
3114303	Carmo do Parana\xEDba
3114402	Carmo do Rio Claro
3114501	Carm\xF3polis de Minas
3114550	Carneirinho
3114600	Carrancas
3114709	Carvalh\xF3polis
3114808	Carvalhos
3114907	Casa Grande
3115003	Cascalho Rico
3115102	C\xE1ssia
3115201	Concei\xE7\xE3o da Barra de Minas
3115300	Cataguases
3115359	Catas Altas
3115409	Catas Altas da Noruega
3115458	Catuji
3115474	Catuti
3115508	Caxambu
3115607	Cedro do Abaet\xE9
3115706	Central de Minas
3115805	Centralina
3115904	Ch\xE1cara
3116001	Chal\xE9
3116100	Chapada do Norte
3116159	Chapada Ga\xFAcha
3116209	Chiador
3116308	Cipot\xE2nea
3116407	Claraval
3116506	Claro dos Po\xE7\xF5es
3116605	Cl\xE1udio
3116704	Coimbra
3116803	Coluna
3116902	Comendador Gomes
3117009	Comercinho
3117108	Concei\xE7\xE3o da Aparecida
3117207	Concei\xE7\xE3o das Pedras
3117306	Concei\xE7\xE3o das Alagoas
3117405	Concei\xE7\xE3o de Ipanema
3117504	Concei\xE7\xE3o do Mato Dentro
3117603	Concei\xE7\xE3o do Par\xE1
3117702	Concei\xE7\xE3o do Rio Verde
3117801	Concei\xE7\xE3o dos Ouros
3117836	C\xF4nego Marinho
3117876	Confins
3117900	Congonhal
3118007	Congonhas
3118106	Congonhas do Norte
3118205	Conquista
3118304	Conselheiro Lafaiete
3118403	Conselheiro Pena
3118502	Consola\xE7\xE3o
3118601	Contagem
3118700	Coqueiral
3118809	Cora\xE7\xE3o de Jesus
3118908	Cordisburgo
3119005	Cordisl\xE2ndia
3119104	Corinto
3119203	Coroaci
3119302	Coromandel
3119401	Coronel Fabriciano
3119500	Coronel Murta
3119609	Coronel Pacheco
3119708	Coronel Xavier Chaves
3119807	C\xF3rrego Danta
3119906	C\xF3rrego do Bom Jesus
3119955	C\xF3rrego Fundo
3120003	C\xF3rrego Novo
3120102	Couto de Magalh\xE3es de Minas
3120151	Cris\xF3lita
3120201	Cristais
3120300	Crist\xE1lia
3120409	Cristiano Otoni
3120508	Cristina
3120607	Crucil\xE2ndia
3120706	Cruzeiro da Fortaleza
3120805	Cruz\xEDlia
3120839	Cuparaque
3120870	Curral de Dentro
3120904	Curvelo
3121001	Datas
3121100	Delfim Moreira
3121209	Delfin\xF3polis
3121258	Delta
3121308	Descoberto
3121407	Desterro de Entre Rios
3121506	Desterro do Melo
3121605	Diamantina
3121704	Diogo de Vasconcelos
3121803	Dion\xEDsio
3121902	Divin\xE9sia
3122009	Divino
3122108	Divino das Laranjeiras
3122207	Divinol\xE2ndia de Minas
3122306	Divin\xF3polis
3122355	Divisa Alegre
3122405	Divisa Nova
3122454	Divis\xF3polis
3122470	Dom Bosco
3122504	Dom Cavati
3122603	Dom Joaquim
3122702	Dom Silv\xE9rio
3122801	Dom Vi\xE7oso
3122900	Dona Eus\xE9bia
3123007	Dores de Campos
3123106	Dores de Guanh\xE3es
3123205	Dores do Indai\xE1
3123304	Dores do Turvo
3123403	Dores\xF3polis
3123502	Douradoquara
3123528	Durand\xE9
3123601	El\xF3i Mendes
3123700	Engenheiro Caldas
3123809	Engenheiro Navarro
3123858	Entre Folhas
3123908	Entre Rios de Minas
3124005	Erv\xE1lia
3124104	Esmeraldas
3124203	Espera Feliz
3124302	Espinosa
3124401	Esp\xEDrito Santo do Dourado
3124500	Estiva
3124609	Estrela Dalva
3124708	Estrela do Indai\xE1
3124807	Estrela do Sul
3124906	Eugen\xF3polis
3125002	Ewbank da C\xE2mara
3125101	Extrema
3125200	Fama
3125309	Faria Lemos
3125408	Fel\xEDcio dos Santos
3125507	S\xE3o Gon\xE7alo do Rio Preto
3125606	Felisburgo
3125705	Felixl\xE2ndia
3125804	Fernandes Tourinho
3125903	Ferros
3125952	Fervedouro
3126000	Florestal
3126109	Formiga
3126208	Formoso
3126307	Fortaleza de Minas
3126406	Fortuna de Minas
3126505	Francisco Badar\xF3
3126604	Francisco Dumont
3126703	Francisco S\xE1
3126752	Francisc\xF3polis
3126802	Frei Gaspar
3126901	Frei Inoc\xEAncio
3126950	Frei Lagonegro
3127008	Fronteira
3127057	Fronteira dos Vales
3127073	Fruta de Leite
3127107	Frutal
3127206	Funil\xE2ndia
3127305	Galil\xE9ia
3127339	Gameleiras
3127354	Glaucil\xE2ndia
3127370	Goiabeira
3127388	Goian\xE1
3127404	Gon\xE7alves
3127503	Gonzaga
3127602	Gouveia
3127701	Governador Valadares
3127800	Gr\xE3o Mogol
3127909	Grupiara
3128006	Guanh\xE3es
3128105	Guap\xE9
3128204	Guaraciaba
3128253	Guaraciama
3128303	Guaran\xE9sia
3128402	Guarani
3128501	Guarar\xE1
3128600	Guarda-Mor
3128709	Guaxup\xE9
3128808	Guidoval
3128907	Guimar\xE2nia
3129004	Guiricema
3129103	Gurinhat\xE3
3129202	Heliodora
3129301	Iapu
3129400	Ibertioga
3129509	Ibi\xE1
3129608	Ibia\xED
3129657	Ibiracatu
3129707	Ibiraci
3129806	Ibirit\xE9
3129905	Ibiti\xFAra de Minas
3130002	Ibituruna
3130051	Icara\xED de Minas
3130101	Igarap\xE9
3130200	Igaratinga
3130309	Iguatama
3130408	Ijaci
3130507	Ilic\xEDnea
3130556	Imb\xE9 de Minas
3130606	Inconfidentes
3130655	Indaiabira
3130705	Indian\xF3polis
3130804	Inga\xED
3130903	Inhapim
3131000	Inha\xFAma
3131109	Inimutaba
3131158	Ipaba
3131208	Ipanema
3131307	Ipatinga
3131406	Ipia\xE7u
3131505	Ipui\xFAna
3131604	Ira\xED de Minas
3131703	Itabira
3131802	Itabirinha
3131901	Itabirito
3132008	Itacambira
3132107	Itacarambi
3132206	Itaguara
3132305	Itaip\xE9
3132404	Itajub\xE1
3132503	Itamarandiba
3132602	Itamarati de Minas
3132701	Itambacuri
3132800	Itamb\xE9 do Mato Dentro
3132909	Itamogi
3133006	Itamonte
3133105	Itanhandu
3133204	Itanhomi
3133303	Itaobim
3133402	Itapagipe
3133501	Itapecerica
3133600	Itapeva
3133709	Itatiaiu\xE7u
3133758	Ita\xFA de Minas
3133808	Ita\xFAna
3133907	Itaverava
3134004	Itinga
3134103	Itueta
3134202	Ituiutaba
3134301	Itumirim
3134400	Iturama
3134509	Itutinga
3134608	Jaboticatubas
3134707	Jacinto
3134806	Jacu\xED
3134905	Jacutinga
3135001	Jaguara\xE7u
3135050	Ja\xEDba
3135076	Jampruca
3135100	Jana\xFAba
3135209	Janu\xE1ria
3135308	Japara\xEDba
3135357	Japonvar
3135407	Jeceaba
3135456	Jenipapo de Minas
3135506	Jequeri
3135605	Jequita\xED
3135704	Jequitib\xE1
3135803	Jequitinhonha
3135902	Jesu\xE2nia
3136009	Joa\xEDma
3136108	Joan\xE9sia
3136207	Jo\xE3o Monlevade
3136306	Jo\xE3o Pinheiro
3136405	Joaquim Fel\xEDcio
3136504	Jord\xE2nia
3136520	Jos\xE9 Gon\xE7alves de Minas
3136553	Jos\xE9 Raydan
3136579	Josen\xF3polis
3136603	Nova Uni\xE3o
3136652	Juatuba
3136702	Juiz de Fora
3136801	Juramento
3136900	Juruaia
3136959	Juven\xEDlia
3137007	Ladainha
3137106	Lagamar
3137205	Lagoa da Prata
3137304	Lagoa dos Patos
3137403	Lagoa Dourada
3137502	Lagoa Formosa
3137536	Lagoa Grande
3137601	Lagoa Santa
3137700	Lajinha
3137809	Lambari
3137908	Lamim
3138005	Laranjal
3138104	Lassance
3138203	Lavras
3138302	Leandro Ferreira
3138351	Leme do Prado
3138401	Leopoldina
3138500	Liberdade
3138609	Lima Duarte
3138625	Limeira do Oeste
3138658	Lontra
3138674	Luisburgo
3138682	Luisl\xE2ndia
3138708	Lumin\xE1rias
3138807	Luz
3138906	Machacalis
3139003	Machado
3139102	Madre de Deus de Minas
3139201	Malacacheta
3139250	Mamonas
3139300	Manga
3139409	Manhua\xE7u
3139508	Manhumirim
3139607	Mantena
3139706	Maravilhas
3139805	Mar de Espanha
3139904	Maria da F\xE9
3140001	Mariana
3140100	Marilac
3140159	M\xE1rio Campos
3140209	Marip\xE1 de Minas
3140308	Marli\xE9ria
3140407	Marmel\xF3polis
3140506	Martinho Campos
3140530	Martins Soares
3140555	Mata Verde
3140605	Materl\xE2ndia
3140704	Mateus Leme
3140803	Matias Barbosa
3140852	Matias Cardoso
3140902	Matip\xF3
3141009	Mato Verde
3141108	Matozinhos
3141207	Matutina
3141306	Medeiros
3141405	Medina
3141504	Mendes Pimentel
3141603	Merc\xEAs
3141702	Mesquita
3141801	Minas Novas
3141900	Minduri
3142007	Mirabela
3142106	Miradouro
3142205	Mira\xED
3142254	Mirav\xE2nia
3142304	Moeda
3142403	Moema
3142502	Monjolos
3142601	Monsenhor Paulo
3142700	Montalv\xE2nia
3142809	Monte Alegre de Minas
3142908	Monte Azul
3143005	Monte Belo
3143104	Monte Carmelo
3143153	Monte Formoso
3143203	Monte Santo de Minas
3143302	Montes Claros
3143401	Monte Si\xE3o
3143450	Montezuma
3143500	Morada Nova de Minas
3143609	Morro da Gar\xE7a
3143708	Morro do Pilar
3143807	Munhoz
3143906	Muria\xE9
3144003	Mutum
3144102	Muzambinho
3144201	Nacip Raydan
3144300	Nanuque
3144359	Naque
3144375	Natal\xE2ndia
3144409	Nat\xE9rcia
3144508	Nazareno
3144607	Nepomuceno
3144656	Ninheira
3144672	Nova Bel\xE9m
3144706	Nova Era
3144805	Nova Lima
3144904	Nova M\xF3dica
3145000	Nova Ponte
3145059	Nova Porteirinha
3145109	Nova Resende
3145208	Nova Serrana
3145307	Novo Cruzeiro
3145356	Novo Oriente de Minas
3145372	Novorizonte
3145406	Olaria
3145455	Olhos-d'\xC1gua
3145505	Ol\xEDmpio Noronha
3145604	Oliveira
3145703	Oliveira Fortes
3145802	On\xE7a de Pitangui
3145851	Orat\xF3rios
3145877	Oriz\xE2nia
3145901	Ouro Branco
3146008	Ouro Fino
3146107	Ouro Preto
3146206	Ouro Verde de Minas
3146255	Padre Carvalho
3146305	Padre Para\xEDso
3146404	Paineiras
3146503	Pains
3146552	Pai Pedro
3146602	Paiva
3146701	Palma
3146750	Palm\xF3polis
3146909	Papagaios
3147006	Paracatu
3147105	Par\xE1 de Minas
3147204	Paragua\xE7u
3147303	Parais\xF3polis
3147402	Paraopeba
3147501	Passab\xE9m
3147600	Passa Quatro
3147709	Passa Tempo
3147808	Passa Vinte
3147907	Passos
3147956	Patis
3148004	Patos de Minas
3148103	Patroc\xEDnio
3148202	Patroc\xEDnio do Muria\xE9
3148301	Paula C\xE2ndido
3148400	Paulistas
3148509	Pav\xE3o
3148608	Pe\xE7anha
3148707	Pedra Azul
3148756	Pedra Bonita
3148806	Pedra do Anta
3148905	Pedra do Indai\xE1
3149002	Pedra Dourada
3149101	Pedralva
3149150	Pedras de Maria da Cruz
3149200	Pedrin\xF3polis
3149309	Pedro Leopoldo
3149408	Pedro Teixeira
3149507	Pequeri
3149606	Pequi
3149705	Perdig\xE3o
3149804	Perdizes
3149903	Perd\xF5es
3149952	Periquito
3150000	Pescador
3150109	Piau
3150158	Piedade de Caratinga
3150208	Piedade de Ponte Nova
3150307	Piedade do Rio Grande
3150406	Piedade dos Gerais
3150505	Pimenta
3150539	Pingo d'\xC1gua
3150570	Pint\xF3polis
3150604	Piracema
3150703	Pirajuba
3150802	Piranga
3150901	Pirangu\xE7u
3151008	Piranguinho
3151107	Pirapetinga
3151206	Pirapora
3151305	Pira\xFAba
3151404	Pitangui
3151503	Piumhi
3151602	Planura
3151701	Po\xE7o Fundo
3151800	Po\xE7os de Caldas
3151909	Pocrane
3152006	Pomp\xE9u
3152105	Ponte Nova
3152131	Ponto Chique
3152170	Ponto dos Volantes
3152204	Porteirinha
3152303	Porto Firme
3152402	Pot\xE9
3152501	Pouso Alegre
3152600	Pouso Alto
3152709	Prados
3152808	Prata
3152907	Prat\xE1polis
3153004	Pratinha
3153103	Presidente Bernardes
3153202	Presidente Juscelino
3153301	Presidente Kubitschek
3153400	Presidente Oleg\xE1rio
3153509	Alto Jequitib\xE1
3153608	Prudente de Morais
3153707	Quartel Geral
3153806	Queluzito
3153905	Raposos
3154002	Raul Soares
3154101	Recreio
3154150	Reduto
3154200	Resende Costa
3154309	Resplendor
3154408	Ressaquinha
3154457	Riachinho
3154507	Riacho dos Machados
3154606	Ribeir\xE3o das Neves
3154705	Ribeir\xE3o Vermelho
3154804	Rio Acima
3154903	Rio Casca
3155009	Rio Doce
3155108	Rio do Prado
3155207	Rio Espera
3155306	Rio Manso
3155405	Rio Novo
3155504	Rio Parana\xEDba
3155603	Rio Pardo de Minas
3155702	Rio Piracicaba
3155801	Rio Pomba
3155900	Rio Preto
3156007	Rio Vermelho
3156106	Rit\xE1polis
3156205	Rochedo de Minas
3156304	Rodeiro
3156403	Romaria
3156452	Ros\xE1rio da Limeira
3156502	Rubelita
3156601	Rubim
3156700	Sabar\xE1
3156809	Sabin\xF3polis
3156908	Sacramento
3157005	Salinas
3157104	Salto da Divisa
3157203	Santa B\xE1rbara
3157252	Santa B\xE1rbara do Leste
3157278	Santa B\xE1rbara do Monte Verde
3157302	Santa B\xE1rbara do Tug\xFArio
3157336	Santa Cruz de Minas
3157377	Santa Cruz de Salinas
3157401	Santa Cruz do Escalvado
3157500	Santa Efig\xEAnia de Minas
3157609	Santa F\xE9 de Minas
3157658	Santa Helena de Minas
3157708	Santa Juliana
3157807	Santa Luzia
3157906	Santa Margarida
3158003	Santa Maria de Itabira
3158102	Santa Maria do Salto
3158201	Santa Maria do Sua\xE7u\xED
3158300	Santana da Vargem
3158409	Santana de Cataguases
3158508	Santana de Pirapama
3158607	Santana do Deserto
3158706	Santana do Garamb\xE9u
3158805	Santana do Jacar\xE9
3158904	Santana do Manhua\xE7u
3158953	Santana do Para\xEDso
3159001	Santana do Riacho
3159100	Santana dos Montes
3159209	Santa Rita de Caldas
3159308	Santa Rita de Jacutinga
3159357	Santa Rita de Minas
3159407	Santa Rita de Ibitipoca
3159506	Santa Rita do Itueto
3159605	Santa Rita do Sapuca\xED
3159704	Santa Rosa da Serra
3159803	Santa Vit\xF3ria
3159902	Santo Ant\xF4nio do Amparo
3160009	Santo Ant\xF4nio do Aventureiro
3160108	Santo Ant\xF4nio do Grama
3160207	Santo Ant\xF4nio do Itamb\xE9
3160306	Santo Ant\xF4nio do Jacinto
3160405	Santo Ant\xF4nio do Monte
3160454	Santo Ant\xF4nio do Retiro
3160504	Santo Ant\xF4nio do Rio Abaixo
3160603	Santo Hip\xF3lito
3160702	Santos Dumont
3160801	S\xE3o Bento Abade
3160900	S\xE3o Br\xE1s do Sua\xE7u\xED
3160959	S\xE3o Domingos das Dores
3161007	S\xE3o Domingos do Prata
3161056	S\xE3o F\xE9lix de Minas
3161106	S\xE3o Francisco
3161205	S\xE3o Francisco de Paula
3161304	S\xE3o Francisco de Sales
3161403	S\xE3o Francisco do Gl\xF3ria
3161502	S\xE3o Geraldo
3161601	S\xE3o Geraldo da Piedade
3161650	S\xE3o Geraldo do Baixio
3161700	S\xE3o Gon\xE7alo do Abaet\xE9
3161809	S\xE3o Gon\xE7alo do Par\xE1
3161908	S\xE3o Gon\xE7alo do Rio Abaixo
3162005	S\xE3o Gon\xE7alo do Sapuca\xED
3162104	S\xE3o Gotardo
3162203	S\xE3o Jo\xE3o Batista do Gl\xF3ria
3162252	S\xE3o Jo\xE3o da Lagoa
3162302	S\xE3o Jo\xE3o da Mata
3162401	S\xE3o Jo\xE3o da Ponte
3162450	S\xE3o Jo\xE3o das Miss\xF5es
3162500	S\xE3o Jo\xE3o del Rei
3162559	S\xE3o Jo\xE3o do Manhua\xE7u
3162575	S\xE3o Jo\xE3o do Manteninha
3162609	S\xE3o Jo\xE3o do Oriente
3162658	S\xE3o Jo\xE3o do Pacu\xED
3162708	S\xE3o Jo\xE3o do Para\xEDso
3162807	S\xE3o Jo\xE3o Evangelista
3162906	S\xE3o Jo\xE3o Nepomuceno
3162922	S\xE3o Joaquim de Bicas
3162948	S\xE3o Jos\xE9 da Barra
3162955	S\xE3o Jos\xE9 da Lapa
3163003	S\xE3o Jos\xE9 da Safira
3163102	S\xE3o Jos\xE9 da Varginha
3163201	S\xE3o Jos\xE9 do Alegre
3163300	S\xE3o Jos\xE9 do Divino
3163409	S\xE3o Jos\xE9 do Goiabal
3163508	S\xE3o Jos\xE9 do Jacuri
3163607	S\xE3o Jos\xE9 do Mantimento
3163706	S\xE3o Louren\xE7o
3163805	S\xE3o Miguel do Anta
3163904	S\xE3o Pedro da Uni\xE3o
3164001	S\xE3o Pedro dos Ferros
3164100	S\xE3o Pedro do Sua\xE7u\xED
3164209	S\xE3o Rom\xE3o
3164308	S\xE3o Roque de Minas
3164407	S\xE3o Sebasti\xE3o da Bela Vista
3164431	S\xE3o Sebasti\xE3o da Vargem Alegre
3164472	S\xE3o Sebasti\xE3o do Anta
3164506	S\xE3o Sebasti\xE3o do Maranh\xE3o
3164605	S\xE3o Sebasti\xE3o do Oeste
3164704	S\xE3o Sebasti\xE3o do Para\xEDso
3164803	S\xE3o Sebasti\xE3o do Rio Preto
3164902	S\xE3o Sebasti\xE3o do Rio Verde
3165008	S\xE3o Tiago
3165107	S\xE3o Tom\xE1s de Aquino
3165206	S\xE3o Thom\xE9 das Letras
3165305	S\xE3o Vicente de Minas
3165404	Sapuca\xED-Mirim
3165503	Sardo\xE1
3165537	Sarzedo
3165552	Setubinha
3165560	Sem-Peixe
3165578	Senador Amaral
3165602	Senador Cortes
3165701	Senador Firmino
3165800	Senador Jos\xE9 Bento
3165909	Senador Modestino Gon\xE7alves
3166006	Senhora de Oliveira
3166105	Senhora do Porto
3166204	Senhora dos Rem\xE9dios
3166303	Sericita
3166402	Seritinga
3166501	Serra Azul de Minas
3166600	Serra da Saudade
3166709	Serra dos Aimor\xE9s
3166808	Serra do Salitre
3166907	Serrania
3166956	Serran\xF3polis de Minas
3167004	Serranos
3167103	Serro
3167202	Sete Lagoas
3167301	Silveir\xE2nia
3167400	Silvian\xF3polis
3167509	Sim\xE3o Pereira
3167608	Simon\xE9sia
3167707	Sobr\xE1lia
3167806	Soledade de Minas
3167905	Tabuleiro
3168002	Taiobeiras
3168051	Taparuba
3168101	Tapira
3168200	Tapira\xED
3168309	Taquara\xE7u de Minas
3168408	Tarumirim
3168507	Teixeiras
3168606	Te\xF3filo Otoni
3168705	Tim\xF3teo
3168804	Tiradentes
3168903	Tiros
3169000	Tocantins
3169059	Tocos do Moji
3169109	Toledo
3169208	Tombos
3169307	Tr\xEAs Cora\xE7\xF5es
3169356	Tr\xEAs Marias
3169406	Tr\xEAs Pontas
3169505	Tumiritinga
3169604	Tupaciguara
3169703	Turmalina
3169802	Turvol\xE2ndia
3169901	Ub\xE1
3170008	Uba\xED
3170057	Ubaporanga
3170107	Uberaba
3170206	Uberl\xE2ndia
3170305	Umburatiba
3170404	Una\xED
3170438	Uni\xE3o de Minas
3170479	Uruana de Minas
3170503	Uruc\xE2nia
3170529	Urucuia
3170578	Vargem Alegre
3170602	Vargem Bonita
3170651	Vargem Grande do Rio Pardo
3170701	Varginha
3170750	Varj\xE3o de Minas
3170800	V\xE1rzea da Palma
3170909	Varzel\xE2ndia
3171006	Vazante
3171030	Verdel\xE2ndia
3171071	Veredinha
3171105	Ver\xEDssimo
3171154	Vermelho Novo
3171204	Vespasiano
3171303	Vi\xE7osa
3171402	Vieiras
3171501	Mathias Lobato
3171600	Virgem da Lapa
3171709	Virg\xEDnia
3171808	Virgin\xF3polis
3171907	Virgol\xE2ndia
3172004	Visconde do Rio Branco
3172103	Volta Grande
3172202	Wenceslau Braz
3200102	Afonso Cl\xE1udio
3200136	\xC1guia Branca
3200169	\xC1gua Doce do Norte
3200201	Alegre
3200300	Alfredo Chaves
3200359	Alto Rio Novo
3200409	Anchieta
3200508	Apiac\xE1
3200607	Aracruz
3200706	At\xEDlio Vivacqua
3200805	Baixo Guandu
3200904	Barra de S\xE3o Francisco
3201001	Boa Esperan\xE7a
3201100	Bom Jesus do Norte
3201159	Brejetuba
3201209	Cachoeiro de Itapemirim
3201308	Cariacica
3201407	Castelo
3201506	Colatina
3201605	Concei\xE7\xE3o da Barra
3201704	Concei\xE7\xE3o do Castelo
3201803	Divino de S\xE3o Louren\xE7o
3201902	Domingos Martins
3202009	Dores do Rio Preto
3202108	Ecoporanga
3202207	Fund\xE3o
3202256	Governador Lindenberg
3202306	Gua\xE7u\xED
3202405	Guarapari
3202454	Ibatiba
3202504	Ibira\xE7u
3202553	Ibitirama
3202603	Iconha
3202652	Irupi
3202702	Itagua\xE7u
3202801	Itapemirim
3202900	Itarana
3203007	I\xFAna
3203056	Jaguar\xE9
3203106	Jer\xF4nimo Monteiro
3203130	Jo\xE3o Neiva
3203163	Laranja da Terra
3203205	Linhares
3203304	Manten\xF3polis
3203320	Marata\xEDzes
3203346	Marechal Floriano
3203353	Maril\xE2ndia
3203403	Mimoso do Sul
3203502	Montanha
3203601	Mucurici
3203700	Muniz Freire
3203809	Muqui
3203908	Nova Ven\xE9cia
3204005	Pancas
3204054	Pedro Can\xE1rio
3204104	Pinheiros
3204203	Pi\xFAma
3204252	Ponto Belo
3204302	Presidente Kennedy
3204351	Rio Bananal
3204401	Rio Novo do Sul
3204500	Santa Leopoldina
3204559	Santa Maria de Jetib\xE1
3204609	Santa Teresa
3204658	S\xE3o Domingos do Norte
3204708	S\xE3o Gabriel da Palha
3204807	S\xE3o Jos\xE9 do Cal\xE7ado
3204906	S\xE3o Mateus
3204955	S\xE3o Roque do Cana\xE3
3205002	Serra
3205010	Sooretama
3205036	Vargem Alta
3205069	Venda Nova do Imigrante
3205101	Viana
3205150	Vila Pav\xE3o
3205176	Vila Val\xE9rio
3205200	Vila Velha
3205309	Vit\xF3ria
3300100	Angra dos Reis
3300159	Aperib\xE9
3300209	Araruama
3300225	Areal
3300233	Arma\xE7\xE3o dos B\xFAzios
3300258	Arraial do Cabo
3300308	Barra do Pira\xED
3300407	Barra Mansa
3300456	Belford Roxo
3300506	Bom Jardim
3300605	Bom Jesus do Itabapoana
3300704	Cabo Frio
3300803	Cachoeiras de Macacu
3300902	Cambuci
3300936	Carapebus
3300951	Comendador Levy Gasparian
3301009	Campos dos Goytacazes
3301108	Cantagalo
3301157	Cardoso Moreira
3301207	Carmo
3301306	Casimiro de Abreu
3301405	Concei\xE7\xE3o de Macabu
3301504	Cordeiro
3301603	Duas Barras
3301702	Duque de Caxias
3301801	Engenheiro Paulo de Frontin
3301850	Guapimirim
3301876	Iguaba Grande
3301900	Itabora\xED
3302007	Itagua\xED
3302056	Italva
3302106	Itaocara
3302205	Itaperuna
3302254	Itatiaia
3302270	Japeri
3302304	Laje do Muria\xE9
3302403	Maca\xE9
3302452	Macuco
3302502	Mag\xE9
3302601	Mangaratiba
3302700	Maric\xE1
3302809	Mendes
3302858	Mesquita
3302908	Miguel Pereira
3303005	Miracema
3303104	Natividade
3303203	Nil\xF3polis
3303302	Niter\xF3i
3303401	Nova Friburgo
3303500	Nova Igua\xE7u
3303609	Paracambi
3303708	Para\xEDba do Sul
3303807	Paraty
3303856	Paty do Alferes
3303906	Petr\xF3polis
3303955	Pinheiral
3304003	Pira\xED
3304102	Porci\xFAncula
3304110	Porto Real
3304128	Quatis
3304144	Queimados
3304151	Quissam\xE3
3304201	Resende
3304300	Rio Bonito
3304409	Rio Claro
3304508	Rio das Flores
3304524	Rio das Ostras
3304557	Rio de Janeiro
3304607	Santa Maria Madalena
3304706	Santo Ant\xF4nio de P\xE1dua
3304755	S\xE3o Francisco de Itabapoana
3304805	S\xE3o Fid\xE9lis
3304904	S\xE3o Gon\xE7alo
3305000	S\xE3o Jo\xE3o da Barra
3305109	S\xE3o Jo\xE3o de Meriti
3305133	S\xE3o Jos\xE9 de Ub\xE1
3305158	S\xE3o Jos\xE9 do Vale do Rio Preto
3305208	S\xE3o Pedro da Aldeia
3305307	S\xE3o Sebasti\xE3o do Alto
3305406	Sapucaia
3305505	Saquarema
3305554	Serop\xE9dica
3305604	Silva Jardim
3305703	Sumidouro
3305752	Tangu\xE1
3305802	Teres\xF3polis
3305901	Trajano de Moraes
3306008	Tr\xEAs Rios
3306107	Valen\xE7a
3306156	Varre-Sai
3306206	Vassouras
3306305	Volta Redonda
3500105	Adamantina
3500204	Adolfo
3500303	Agua\xED
3500402	\xC1guas da Prata
3500501	\xC1guas de Lind\xF3ia
3500550	\xC1guas de Santa B\xE1rbara
3500600	\xC1guas de S\xE3o Pedro
3500709	Agudos
3500758	Alambari
3500808	Alfredo Marcondes
3500907	Altair
3501004	Altin\xF3polis
3501103	Alto Alegre
3501152	Alum\xEDnio
3501202	\xC1lvares Florence
3501301	\xC1lvares Machado
3501400	\xC1lvaro de Carvalho
3501509	Alvinl\xE2ndia
3501608	Americana
3501707	Am\xE9rico Brasiliense
3501806	Am\xE9rico de Campos
3501905	Amparo
3502002	Anal\xE2ndia
3502101	Andradina
3502200	Angatuba
3502309	Anhembi
3502408	Anhumas
3502507	Aparecida
3502606	Aparecida d'Oeste
3502705	Apia\xED
3502754	Ara\xE7ariguama
3502804	Ara\xE7atuba
3502903	Ara\xE7oiaba da Serra
3503000	Aramina
3503109	Arandu
3503158	Arape\xED
3503208	Araraquara
3503307	Araras
3503356	Arco-\xCDris
3503406	Arealva
3503505	Areias
3503604	Arei\xF3polis
3503703	Ariranha
3503802	Artur Nogueira
3503901	Aruj\xE1
3503950	Asp\xE1sia
3504008	Assis
3504107	Atibaia
3504206	Auriflama
3504305	Ava\xED
3504404	Avanhandava
3504503	Avar\xE9
3504602	Bady Bassitt
3504701	Balbinos
3504800	B\xE1lsamo
3504909	Bananal
3505005	Bar\xE3o de Antonina
3505104	Barbosa
3505203	Bariri
3505302	Barra Bonita
3505351	Barra do Chap\xE9u
3505401	Barra do Turvo
3505500	Barretos
3505609	Barrinha
3505708	Barueri
3505807	Bastos
3505906	Batatais
3506003	Bauru
3506102	Bebedouro
3506201	Bento de Abreu
3506300	Bernardino de Campos
3506359	Bertioga
3506409	Bilac
3506508	Birigui
3506607	Biritiba Mirim
3506706	Boa Esperan\xE7a do Sul
3506805	Bocaina
3506904	Bofete
3507001	Boituva
3507100	Bom Jesus dos Perd\xF5es
3507159	Bom Sucesso de Itarar\xE9
3507209	Bor\xE1
3507308	Borac\xE9ia
3507407	Borborema
3507456	Borebi
3507506	Botucatu
3507605	Bragan\xE7a Paulista
3507704	Bra\xFAna
3507753	Brejo Alegre
3507803	Brodowski
3507902	Brotas
3508009	Buri
3508108	Buritama
3508207	Buritizal
3508306	Cabr\xE1lia Paulista
3508405	Cabre\xFAva
3508504	Ca\xE7apava
3508603	Cachoeira Paulista
3508702	Caconde
3508801	Cafel\xE2ndia
3508900	Caiabu
3509007	Caieiras
3509106	Caiu\xE1
3509205	Cajamar
3509254	Cajati
3509304	Cajobi
3509403	Cajuru
3509452	Campina do Monte Alegre
3509502	Campinas
3509601	Campo Limpo Paulista
3509700	Campos do Jord\xE3o
3509809	Campos Novos Paulista
3509908	Canan\xE9ia
3509957	Canas
3510005	C\xE2ndido Mota
3510104	C\xE2ndido Rodrigues
3510153	Canitar
3510203	Cap\xE3o Bonito
3510302	Capela do Alto
3510401	Capivari
3510500	Caraguatatuba
3510609	Carapicu\xEDba
3510708	Cardoso
3510807	Casa Branca
3510906	C\xE1ssia dos Coqueiros
3511003	Castilho
3511102	Catanduva
3511201	Catigu\xE1
3511300	Cedral
3511409	Cerqueira C\xE9sar
3511508	Cerquilho
3511607	Ces\xE1rio Lange
3511706	Charqueada
3511904	Clementina
3512001	Colina
3512100	Col\xF4mbia
3512209	Conchal
3512308	Conchas
3512407	Cordeir\xF3polis
3512506	Coroados
3512605	Coronel Macedo
3512704	Corumbata\xED
3512803	Cosm\xF3polis
3512902	Cosmorama
3513009	Cotia
3513108	Cravinhos
3513207	Cristais Paulista
3513306	Cruz\xE1lia
3513405	Cruzeiro
3513504	Cubat\xE3o
3513603	Cunha
3513702	Descalvado
3513801	Diadema
3513850	Dirce Reis
3513900	Divinol\xE2ndia
3514007	Dobrada
3514106	Dois C\xF3rregos
3514205	Dolcin\xF3polis
3514304	Dourado
3514403	Dracena
3514502	Duartina
3514601	Dumont
3514700	Echapor\xE3
3514809	Eldorado
3514908	Elias Fausto
3514924	Elisi\xE1rio
3514957	Emba\xFAba
3515004	Embu das Artes
3515103	Embu-Gua\xE7u
3515129	Emilian\xF3polis
3515152	Engenheiro Coelho
3515186	Esp\xEDrito Santo do Pinhal
3515194	Esp\xEDrito Santo do Turvo
3515202	Estrela d'Oeste
3515301	Estrela do Norte
3515350	Euclides da Cunha Paulista
3515400	Fartura
3515509	Fernand\xF3polis
3515608	Fernando Prestes
3515657	Fern\xE3o
3515707	Ferraz de Vasconcelos
3515806	Flora Rica
3515905	Floreal
3516002	Fl\xF3rida Paulista
3516101	Flor\xEDnea
3516200	Franca
3516309	Francisco Morato
3516408	Franco da Rocha
3516507	Gabriel Monteiro
3516606	G\xE1lia
3516705	Gar\xE7a
3516804	Gast\xE3o Vidigal
3516853	Gavi\xE3o Peixoto
3516903	General Salgado
3517000	Getulina
3517109	Glic\xE9rio
3517208	Guai\xE7ara
3517307	Guaimb\xEA
3517406	Gua\xEDra
3517505	Guapia\xE7u
3517604	Guapiara
3517703	Guar\xE1
3517802	Guara\xE7a\xED
3517901	Guaraci
3518008	Guarani d'Oeste
3518107	Guarant\xE3
3518206	Guararapes
3518305	Guararema
3518404	Guaratinguet\xE1
3518503	Guare\xED
3518602	Guariba
3518701	Guaruj\xE1
3518800	Guarulhos
3518859	Guatapar\xE1
3518909	Guzol\xE2ndia
3519006	Hercul\xE2ndia
3519055	Holambra
3519071	Hortol\xE2ndia
3519105	Iacanga
3519204	Iacri
3519253	Iaras
3519303	Ibat\xE9
3519402	Ibir\xE1
3519501	Ibirarema
3519600	Ibitinga
3519709	Ibi\xFAna
3519808	Ic\xE9m
3519907	Iep\xEA
3520004	Igara\xE7u do Tiet\xEA
3520103	Igarapava
3520202	Igarat\xE1
3520301	Iguape
3520400	Ilhabela
3520426	Ilha Comprida
3520442	Ilha Solteira
3520509	Indaiatuba
3520608	Indiana
3520707	Indiapor\xE3
3520806	In\xFAbia Paulista
3520905	Ipaussu
3521002	Iper\xF3
3521101	Ipe\xFAna
3521150	Ipigu\xE1
3521200	Iporanga
3521309	Ipu\xE3
3521408	Iracem\xE1polis
3521507	Irapu\xE3
3521606	Irapuru
3521705	Itaber\xE1
3521804	Ita\xED
3521903	Itajobi
3522000	Itaju
3522109	Itanha\xE9m
3522158	Itaoca
3522208	Itapecerica da Serra
3522307	Itapetininga
3522406	Itapeva
3522505	Itapevi
3522604	Itapira
3522653	Itapirapu\xE3 Paulista
3522703	It\xE1polis
3522802	Itaporanga
3522901	Itapu\xED
3523008	Itapura
3523107	Itaquaquecetuba
3523206	Itarar\xE9
3523305	Itariri
3523404	Itatiba
3523503	Itatinga
3523602	Itirapina
3523701	Itirapu\xE3
3523800	Itobi
3523909	Itu
3524006	Itupeva
3524105	Ituverava
3524204	Jaborandi
3524303	Jaboticabal
3524402	Jacare\xED
3524501	Jaci
3524600	Jacupiranga
3524709	Jaguari\xFAna
3524808	Jales
3524907	Jambeiro
3525003	Jandira
3525102	Jardin\xF3polis
3525201	Jarinu
3525300	Ja\xFA
3525409	Jeriquara
3525508	Joan\xF3polis
3525607	Jo\xE3o Ramalho
3525706	Jos\xE9 Bonif\xE1cio
3525805	J\xFAlio Mesquita
3525854	Jumirim
3525904	Jundia\xED
3526001	Junqueir\xF3polis
3526100	Juqui\xE1
3526209	Juquitiba
3526308	Lagoinha
3526407	Laranjal Paulista
3526506	Lav\xEDnia
3526605	Lavrinhas
3526704	Leme
3526803	Len\xE7\xF3is Paulista
3526902	Limeira
3527009	Lind\xF3ia
3527108	Lins
3527207	Lorena
3527256	Lourdes
3527306	Louveira
3527405	Luc\xE9lia
3527504	Lucian\xF3polis
3527603	Lu\xEDs Ant\xF4nio
3527702	Luizi\xE2nia
3527801	Lup\xE9rcio
3527900	Lut\xE9cia
3528007	Macatuba
3528106	Macaubal
3528205	Maced\xF4nia
3528304	Magda
3528403	Mairinque
3528502	Mairipor\xE3
3528601	Manduri
3528700	Marab\xE1 Paulista
3528809	Maraca\xED
3528858	Marapoama
3528908	Mari\xE1polis
3529005	Mar\xEDlia
3529104	Marin\xF3polis
3529203	Martin\xF3polis
3529302	Mat\xE3o
3529401	Mau\xE1
3529500	Mendon\xE7a
3529609	Meridiano
3529658	Mes\xF3polis
3529708	Miguel\xF3polis
3529807	Mineiros do Tiet\xEA
3529906	Miracatu
3530003	Mira Estrela
3530102	Mirand\xF3polis
3530201	Mirante do Paranapanema
3530300	Mirassol
3530409	Mirassol\xE2ndia
3530508	Mococa
3530607	Mogi das Cruzes
3530706	Mogi Gua\xE7u
3530805	Mogi Mirim
3530904	Mombuca
3531001	Mon\xE7\xF5es
3531100	Mongagu\xE1
3531209	Monte Alegre do Sul
3531308	Monte Alto
3531407	Monte Apraz\xEDvel
3531506	Monte Azul Paulista
3531605	Monte Castelo
3531704	Monteiro Lobato
3531803	Monte Mor
3531902	Morro Agudo
3532009	Morungaba
3532058	Motuca
3532108	Murutinga do Sul
3532157	Nantes
3532207	Narandiba
3532306	Natividade da Serra
3532405	Nazar\xE9 Paulista
3532504	Neves Paulista
3532603	Nhandeara
3532702	Nipo\xE3
3532801	Nova Alian\xE7a
3532827	Nova Campina
3532843	Nova Cana\xE3 Paulista
3532868	Nova Castilho
3532900	Nova Europa
3533007	Nova Granada
3533106	Nova Guataporanga
3533205	Nova Independ\xEAncia
3533254	Novais
3533304	Nova Luzit\xE2nia
3533403	Nova Odessa
3533502	Novo Horizonte
3533601	Nuporanga
3533700	Ocau\xE7u
3533809	\xD3leo
3533908	Ol\xEDmpia
3534005	Onda Verde
3534104	Oriente
3534203	Orindi\xFAva
3534302	Orl\xE2ndia
3534401	Osasco
3534500	Oscar Bressane
3534609	Osvaldo Cruz
3534708	Ourinhos
3534757	Ouroeste
3534807	Ouro Verde
3534906	Pacaembu
3535002	Palestina
3535101	Palmares Paulista
3535200	Palmeira d'Oeste
3535309	Palmital
3535408	Panorama
3535507	Paragua\xE7u Paulista
3535606	Paraibuna
3535705	Para\xEDso
3535804	Paranapanema
3535903	Paranapu\xE3
3536000	Parapu\xE3
3536109	Pardinho
3536208	Pariquera-A\xE7u
3536257	Parisi
3536307	Patroc\xEDnio Paulista
3536406	Paulic\xE9ia
3536505	Paul\xEDnia
3536570	Paulist\xE2nia
3536604	Paulo de Faria
3536703	Pederneiras
3536802	Pedra Bela
3536901	Pedran\xF3polis
3537008	Pedregulho
3537107	Pedreira
3537156	Pedrinhas Paulista
3537206	Pedro de Toledo
3537305	Pen\xE1polis
3537404	Pereira Barreto
3537503	Pereiras
3537602	Peru\xEDbe
3537701	Piacatu
3537800	Piedade
3537909	Pilar do Sul
3538006	Pindamonhangaba
3538105	Pindorama
3538204	Pinhalzinho
3538303	Piquerobi
3538501	Piquete
3538600	Piracaia
3538709	Piracicaba
3538808	Piraju
3538907	Piraju\xED
3539004	Pirangi
3539103	Pirapora do Bom Jesus
3539202	Pirapozinho
3539301	Pirassununga
3539400	Piratininga
3539509	Pitangueiras
3539608	Planalto
3539707	Platina
3539806	Po\xE1
3539905	Poloni
3540002	Pomp\xE9ia
3540101	Ponga\xED
3540200	Pontal
3540259	Pontalinda
3540309	Pontes Gestal
3540408	Populina
3540507	Porangaba
3540606	Porto Feliz
3540705	Porto Ferreira
3540754	Potim
3540804	Potirendaba
3540853	Pracinha
3540903	Prad\xF3polis
3541000	Praia Grande
3541059	Prat\xE2nia
3541109	Presidente Alves
3541208	Presidente Bernardes
3541307	Presidente Epit\xE1cio
3541406	Presidente Prudente
3541505	Presidente Venceslau
3541604	Promiss\xE3o
3541653	Quadra
3541703	Quat\xE1
3541802	Queiroz
3541901	Queluz
3542008	Quintana
3542107	Rafard
3542206	Rancharia
3542305	Reden\xE7\xE3o da Serra
3542404	Regente Feij\xF3
3542503	Regin\xF3polis
3542602	Registro
3542701	Restinga
3542800	Ribeira
3542909	Ribeir\xE3o Bonito
3543006	Ribeir\xE3o Branco
3543105	Ribeir\xE3o Corrente
3543204	Ribeir\xE3o do Sul
3543238	Ribeir\xE3o dos \xCDndios
3543253	Ribeir\xE3o Grande
3543303	Ribeir\xE3o Pires
3543402	Ribeir\xE3o Preto
3543501	Riversul
3543600	Rifaina
3543709	Rinc\xE3o
3543808	Rin\xF3polis
3543907	Rio Claro
3544004	Rio das Pedras
3544103	Rio Grande da Serra
3544202	Riol\xE2ndia
3544251	Rosana
3544301	Roseira
3544400	Rubi\xE1cea
3544509	Rubin\xE9ia
3544608	Sabino
3544707	Sagres
3544806	Sales
3544905	Sales Oliveira
3545001	Sales\xF3polis
3545100	Salmour\xE3o
3545159	Saltinho
3545209	Salto
3545308	Salto de Pirapora
3545407	Salto Grande
3545506	Sandovalina
3545605	Santa Ad\xE9lia
3545704	Santa Albertina
3545803	Santa B\xE1rbara d'Oeste
3546009	Santa Branca
3546108	Santa Clara d'Oeste
3546207	Santa Cruz da Concei\xE7\xE3o
3546256	Santa Cruz da Esperan\xE7a
3546306	Santa Cruz das Palmeiras
3546405	Santa Cruz do Rio Pardo
3546504	Santa Ernestina
3546603	Santa F\xE9 do Sul
3546702	Santa Gertrudes
3546801	Santa Isabel
3546900	Santa L\xFAcia
3547007	Santa Maria da Serra
3547106	Santa Mercedes
3547205	Santana da Ponte Pensa
3547304	Santana de Parna\xEDba
3547403	Santa Rita d'Oeste
3547502	Santa Rita do Passa Quatro
3547601	Santa Rosa de Viterbo
3547650	Santa Salete
3547700	Santo Anast\xE1cio
3547809	Santo Andr\xE9
3547908	Santo Ant\xF4nio da Alegria
3548005	Santo Ant\xF4nio de Posse
3548054	Santo Ant\xF4nio do Aracangu\xE1
3548104	Santo Ant\xF4nio do Jardim
3548203	Santo Ant\xF4nio do Pinhal
3548302	Santo Expedito
3548401	Sant\xF3polis do Aguape\xED
3548500	Santos
3548609	S\xE3o Bento do Sapuca\xED
3548708	S\xE3o Bernardo do Campo
3548807	S\xE3o Caetano do Sul
3548906	S\xE3o Carlos
3549003	S\xE3o Francisco
3549102	S\xE3o Jo\xE3o da Boa Vista
3549201	S\xE3o Jo\xE3o das Duas Pontes
3549250	S\xE3o Jo\xE3o de Iracema
3549300	S\xE3o Jo\xE3o do Pau d'Alho
3549409	S\xE3o Joaquim da Barra
3549508	S\xE3o Jos\xE9 da Bela Vista
3549607	S\xE3o Jos\xE9 do Barreiro
3549706	S\xE3o Jos\xE9 do Rio Pardo
3549805	S\xE3o Jos\xE9 do Rio Preto
3549904	S\xE3o Jos\xE9 dos Campos
3549953	S\xE3o Louren\xE7o da Serra
3550001	S\xE3o Lu\xEDs do Paraitinga
3550100	S\xE3o Manuel
3550209	S\xE3o Miguel Arcanjo
3550308	S\xE3o Paulo
3550407	S\xE3o Pedro
3550506	S\xE3o Pedro do Turvo
3550605	S\xE3o Roque
3550704	S\xE3o Sebasti\xE3o
3550803	S\xE3o Sebasti\xE3o da Grama
3550902	S\xE3o Sim\xE3o
3551009	S\xE3o Vicente
3551108	Sarapu\xED
3551207	Sarutai\xE1
3551306	Sebastian\xF3polis do Sul
3551405	Serra Azul
3551504	Serrana
3551603	Serra Negra
3551702	Sert\xE3ozinho
3551801	Sete Barras
3551900	Sever\xEDnia
3552007	Silveiras
3552106	Socorro
3552205	Sorocaba
3552304	Sud Mennucci
3552403	Sumar\xE9
3552502	Suzano
3552551	Suzan\xE1polis
3552601	Tabapu\xE3
3552700	Tabatinga
3552809	Tabo\xE3o da Serra
3552908	Taciba
3553005	Tagua\xED
3553104	Taia\xE7u
3553203	Tai\xFAva
3553302	Tamba\xFA
3553401	Tanabi
3553500	Tapira\xED
3553609	Tapiratiba
3553658	Taquaral
3553708	Taquaritinga
3553807	Taquarituba
3553856	Taquariva\xED
3553906	Tarabai
3553955	Tarum\xE3
3554003	Tatu\xED
3554102	Taubat\xE9
3554201	Tejup\xE1
3554300	Teodoro Sampaio
3554409	Terra Roxa
3554508	Tiet\xEA
3554607	Timburi
3554656	Torre de Pedra
3554706	Torrinha
3554755	Trabiju
3554805	Trememb\xE9
3554904	Tr\xEAs Fronteiras
3554953	Tuiuti
3555000	Tup\xE3
3555109	Tupi Paulista
3555208	Turi\xFAba
3555307	Turmalina
3555356	Ubarana
3555406	Ubatuba
3555505	Ubirajara
3555604	Uchoa
3555703	Uni\xE3o Paulista
3555802	Ur\xE2nia
3555901	Uru
3556008	Urup\xEAs
3556107	Valentim Gentil
3556206	Valinhos
3556305	Valpara\xEDso
3556354	Vargem
3556404	Vargem Grande do Sul
3556453	Vargem Grande Paulista
3556503	V\xE1rzea Paulista
3556602	Vera Cruz
3556701	Vinhedo
3556800	Viradouro
3556909	Vista Alegre do Alto
3556958	Vit\xF3ria Brasil
3557006	Votorantim
3557105	Votuporanga
3557154	Zacarias
3557204	Chavantes
3557303	Estiva Gerbi
4100103	Abati\xE1
4100202	Adrian\xF3polis
4100301	Agudos do Sul
4100400	Almirante Tamandar\xE9
4100459	Altamira do Paran\xE1
4100509	Alt\xF4nia
4100608	Alto Paran\xE1
4100707	Alto Piquiri
4100806	Alvorada do Sul
4100905	Amapor\xE3
4101002	Amp\xE9re
4101051	Anahy
4101101	Andir\xE1
4101150	\xC2ngulo
4101200	Antonina
4101309	Ant\xF4nio Olinto
4101408	Apucarana
4101507	Arapongas
4101606	Arapoti
4101655	Arapu\xE3
4101705	Araruna
4101804	Arauc\xE1ria
4101853	Ariranha do Iva\xED
4101903	Assa\xED
4102000	Assis Chateaubriand
4102109	Astorga
4102208	Atalaia
4102307	Balsa Nova
4102406	Bandeirantes
4102505	Barbosa Ferraz
4102604	Barrac\xE3o
4102703	Barra do Jacar\xE9
4102752	Bela Vista da Caroba
4102802	Bela Vista do Para\xEDso
4102901	Bituruna
4103008	Boa Esperan\xE7a
4103024	Boa Esperan\xE7a do Igua\xE7u
4103040	Boa Ventura de S\xE3o Roque
4103057	Boa Vista da Aparecida
4103107	Bocai\xFAva do Sul
4103156	Bom Jesus do Sul
4103206	Bom Sucesso
4103222	Bom Sucesso do Sul
4103305	Borraz\xF3polis
4103354	Braganey
4103370	Brasil\xE2ndia do Sul
4103404	Cafeara
4103453	Cafel\xE2ndia
4103479	Cafezal do Sul
4103503	Calif\xF3rnia
4103602	Cambar\xE1
4103701	Camb\xE9
4103800	Cambira
4103909	Campina da Lagoa
4103958	Campina do Sim\xE3o
4104006	Campina Grande do Sul
4104055	Campo Bonito
4104105	Campo do Tenente
4104204	Campo Largo
4104253	Campo Magro
4104303	Campo Mour\xE3o
4104402	C\xE2ndido de Abreu
4104428	Cand\xF3i
4104451	Cantagalo
4104501	Capanema
4104600	Capit\xE3o Le\xF4nidas Marques
4104659	Carambe\xED
4104709	Carl\xF3polis
4104808	Cascavel
4104907	Castro
4105003	Catanduvas
4105102	Centen\xE1rio do Sul
4105201	Cerro Azul
4105300	C\xE9u Azul
4105409	Chopinzinho
4105508	Cianorte
4105607	Cidade Ga\xFAcha
4105706	Clevel\xE2ndia
4105805	Colombo
4105904	Colorado
4106001	Congonhinhas
4106100	Conselheiro Mairinck
4106209	Contenda
4106308	Corb\xE9lia
4106407	Corn\xE9lio Proc\xF3pio
4106456	Coronel Domingos Soares
4106506	Coronel Vivida
4106555	Corumbata\xED do Sul
4106571	Cruzeiro do Igua\xE7u
4106605	Cruzeiro do Oeste
4106704	Cruzeiro do Sul
4106803	Cruz Machado
4106852	Cruzmaltina
4106902	Curitiba
4107009	Curi\xFAva
4107108	Diamante do Norte
4107124	Diamante do Sul
4107157	Diamante D'Oeste
4107207	Dois Vizinhos
4107256	Douradina
4107306	Doutor Camargo
4107405	En\xE9as Marques
4107504	Engenheiro Beltr\xE3o
4107520	Esperan\xE7a Nova
4107538	Entre Rios do Oeste
4107546	Espig\xE3o Alto do Igua\xE7u
4107553	Farol
4107603	Faxinal
4107652	Fazenda Rio Grande
4107702	F\xEAnix
4107736	Fernandes Pinheiro
4107751	Figueira
4107801	Flora\xED
4107850	Flor da Serra do Sul
4107900	Floresta
4108007	Florest\xF3polis
4108106	Fl\xF3rida
4108205	Formosa do Oeste
4108304	Foz do Igua\xE7u
4108320	Francisco Alves
4108403	Francisco Beltr\xE3o
4108452	Foz do Jord\xE3o
4108502	General Carneiro
4108551	Godoy Moreira
4108601	Goioer\xEA
4108650	Goioxim
4108700	Grandes Rios
4108809	Gua\xEDra
4108908	Guaira\xE7\xE1
4108957	Guamiranga
4109005	Guapirama
4109104	Guaporema
4109203	Guaraci
4109302	Guarania\xE7u
4109401	Guarapuava
4109500	Guaraque\xE7aba
4109609	Guaratuba
4109658	Hon\xF3rio Serpa
4109708	Ibaiti
4109757	Ibema
4109807	Ibipor\xE3
4109906	Icara\xEDma
4110003	Iguara\xE7u
4110052	Iguatu
4110078	Imba\xFA
4110102	Imbituva
4110201	In\xE1cio Martins
4110300	Inaj\xE1
4110409	Indian\xF3polis
4110508	Ipiranga
4110607	Ipor\xE3
4110656	Iracema do Oeste
4110706	Irati
4110805	Iretama
4110904	Itaguaj\xE9
4110953	Itaipul\xE2ndia
4111001	Itambarac\xE1
4111100	Itamb\xE9
4111209	Itapejara d'Oeste
4111258	Itaperu\xE7u
4111308	Ita\xFAna do Sul
4111407	Iva\xED
4111506	Ivaipor\xE3
4111555	Ivat\xE9
4111605	Ivatuba
4111704	Jaboti
4111803	Jacarezinho
4111902	Jaguapit\xE3
4112009	Jaguaria\xEDva
4112108	Jandaia do Sul
4112207	Jani\xF3polis
4112306	Japira
4112405	Japur\xE1
4112504	Jardim Alegre
4112603	Jardim Olinda
4112702	Jataizinho
4112751	Jesu\xEDtas
4112801	Joaquim T\xE1vora
4112900	Jundia\xED do Sul
4112959	Juranda
4113007	Jussara
4113106	Kalor\xE9
4113205	Lapa
4113254	Laranjal
4113304	Laranjeiras do Sul
4113403	Le\xF3polis
4113429	Lidian\xF3polis
4113452	Lindoeste
4113502	Loanda
4113601	Lobato
4113700	Londrina
4113734	Luiziana
4113759	Lunardelli
4113809	Lupion\xF3polis
4113908	Mallet
4114005	Mambor\xEA
4114104	Mandagua\xE7u
4114203	Mandaguari
4114302	Mandirituba
4114351	Manfrin\xF3polis
4114401	Mangueirinha
4114500	Manoel Ribas
4114609	Marechal C\xE2ndido Rondon
4114708	Maria Helena
4114807	Marialva
4114906	Maril\xE2ndia do Sul
4115002	Marilena
4115101	Mariluz
4115200	Maring\xE1
4115309	Mari\xF3polis
4115358	Marip\xE1
4115408	Marmeleiro
4115457	Marquinho
4115507	Marumbi
4115606	Matel\xE2ndia
4115705	Matinhos
4115739	Mato Rico
4115754	Mau\xE1 da Serra
4115804	Medianeira
4115853	Mercedes
4115903	Mirador
4116000	Miraselva
4116059	Missal
4116109	Moreira Sales
4116208	Morretes
4116307	Munhoz de Melo
4116406	Nossa Senhora das Gra\xE7as
4116505	Nova Alian\xE7a do Iva\xED
4116604	Nova Am\xE9rica da Colina
4116703	Nova Aurora
4116802	Nova Cantu
4116901	Nova Esperan\xE7a
4116950	Nova Esperan\xE7a do Sudoeste
4117008	Nova F\xE1tima
4117057	Nova Laranjeiras
4117107	Nova Londrina
4117206	Nova Ol\xEDmpia
4117214	Nova Santa B\xE1rbara
4117222	Nova Santa Rosa
4117255	Nova Prata do Igua\xE7u
4117271	Nova Tebas
4117297	Novo Itacolomi
4117305	Ortigueira
4117404	Ourizona
4117453	Ouro Verde do Oeste
4117503	Pai\xE7andu
4117602	Palmas
4117701	Palmeira
4117800	Palmital
4117909	Palotina
4118006	Para\xEDso do Norte
4118105	Paranacity
4118204	Paranagu\xE1
4118303	Paranapoema
4118402	Paranava\xED
4118451	Pato Bragado
4118501	Pato Branco
4118600	Paula Freitas
4118709	Paulo Frontin
4118808	Peabiru
4118857	Perobal
4118907	P\xE9rola
4119004	P\xE9rola d'Oeste
4119103	Pi\xEAn
4119152	Pinhais
4119202	Pinhal\xE3o
4119251	Pinhal de S\xE3o Bento
4119301	Pinh\xE3o
4119400	Pira\xED do Sul
4119509	Piraquara
4119608	Pitanga
4119657	Pitangueiras
4119707	Planaltina do Paran\xE1
4119806	Planalto
4119905	Ponta Grossa
4119954	Pontal do Paran\xE1
4120002	Porecatu
4120101	Porto Amazonas
4120150	Porto Barreiro
4120200	Porto Rico
4120309	Porto Vit\xF3ria
4120333	Prado Ferreira
4120358	Pranchita
4120408	Presidente Castelo Branco
4120507	Primeiro de Maio
4120606	Prudent\xF3polis
4120655	Quarto Centen\xE1rio
4120705	Quatigu\xE1
4120804	Quatro Barras
4120853	Quatro Pontes
4120903	Quedas do Igua\xE7u
4121000	Quer\xEAncia do Norte
4121109	Quinta do Sol
4121208	Quitandinha
4121257	Ramil\xE2ndia
4121307	Rancho Alegre
4121356	Rancho Alegre D'Oeste
4121406	Realeza
4121505	Rebou\xE7as
4121604	Renascen\xE7a
4121703	Reserva
4121752	Reserva do Igua\xE7u
4121802	Ribeir\xE3o Claro
4121901	Ribeir\xE3o do Pinhal
4122008	Rio Azul
4122107	Rio Bom
4122156	Rio Bonito do Igua\xE7u
4122172	Rio Branco do Iva\xED
4122206	Rio Branco do Sul
4122305	Rio Negro
4122404	Rol\xE2ndia
4122503	Roncador
4122602	Rondon
4122651	Ros\xE1rio do Iva\xED
4122701	Sab\xE1udia
4122800	Salgado Filho
4122909	Salto do Itarar\xE9
4123006	Salto do Lontra
4123105	Santa Am\xE9lia
4123204	Santa Cec\xEDlia do Pav\xE3o
4123303	Santa Cruz de Monte Castelo
4123402	Santa F\xE9
4123501	Santa Helena
4123600	Santa In\xEAs
4123709	Santa Isabel do Iva\xED
4123808	Santa Izabel do Oeste
4123824	Santa L\xFAcia
4123857	Santa Maria do Oeste
4123907	Santa Mariana
4123956	Santa M\xF4nica
4124004	Santana do Itarar\xE9
4124020	Santa Tereza do Oeste
4124053	Santa Terezinha de Itaipu
4124103	Santo Ant\xF4nio da Platina
4124202	Santo Ant\xF4nio do Caiu\xE1
4124301	Santo Ant\xF4nio do Para\xEDso
4124400	Santo Ant\xF4nio do Sudoeste
4124509	Santo In\xE1cio
4124608	S\xE3o Carlos do Iva\xED
4124707	S\xE3o Jer\xF4nimo da Serra
4124806	S\xE3o Jo\xE3o
4124905	S\xE3o Jo\xE3o do Caiu\xE1
4125001	S\xE3o Jo\xE3o do Iva\xED
4125100	S\xE3o Jo\xE3o do Triunfo
4125209	S\xE3o Jorge d'Oeste
4125308	S\xE3o Jorge do Iva\xED
4125357	S\xE3o Jorge do Patroc\xEDnio
4125407	S\xE3o Jos\xE9 da Boa Vista
4125456	S\xE3o Jos\xE9 das Palmeiras
4125506	S\xE3o Jos\xE9 dos Pinhais
4125555	S\xE3o Manoel do Paran\xE1
4125605	S\xE3o Mateus do Sul
4125704	S\xE3o Miguel do Igua\xE7u
4125753	S\xE3o Pedro do Igua\xE7u
4125803	S\xE3o Pedro do Iva\xED
4125902	S\xE3o Pedro do Paran\xE1
4126009	S\xE3o Sebasti\xE3o da Amoreira
4126108	S\xE3o Tom\xE9
4126207	Sapopema
4126256	Sarandi
4126272	Saudade do Igua\xE7u
4126306	Seng\xE9s
4126355	Serran\xF3polis do Igua\xE7u
4126405	Sertaneja
4126504	Sertan\xF3polis
4126603	Siqueira Campos
4126652	Sulina
4126678	Tamarana
4126702	Tamboara
4126801	Tapejara
4126900	Tapira
4127007	Teixeira Soares
4127106	Tel\xEAmaco Borba
4127205	Terra Boa
4127304	Terra Rica
4127403	Terra Roxa
4127502	Tibagi
4127601	Tijucas do Sul
4127700	Toledo
4127809	Tomazina
4127858	Tr\xEAs Barras do Paran\xE1
4127882	Tunas do Paran\xE1
4127908	Tuneiras do Oeste
4127957	Tup\xE3ssi
4127965	Turvo
4128005	Ubirat\xE3
4128104	Umuarama
4128203	Uni\xE3o da Vit\xF3ria
4128302	Uniflor
4128401	Ura\xED
4128500	Wenceslau Braz
4128534	Ventania
4128559	Vera Cruz do Oeste
4128609	Ver\xEA
4128625	Alto Para\xEDso
4128633	Doutor Ulysses
4128658	Virmond
4128708	Vitorino
4128807	Xambr\xEA
4200051	Abdon Batista
4200101	Abelardo Luz
4200200	Agrol\xE2ndia
4200309	Agron\xF4mica
4200408	\xC1gua Doce
4200507	\xC1guas de Chapec\xF3
4200556	\xC1guas Frias
4200606	\xC1guas Mornas
4200705	Alfredo Wagner
4200754	Alto Bela Vista
4200804	Anchieta
4200903	Angelina
4201000	Anita Garibaldi
4201109	Anit\xE1polis
4201208	Ant\xF4nio Carlos
4201257	Api\xFAna
4201273	Arabut\xE3
4201307	Araquari
4201406	Ararangu\xE1
4201505	Armaz\xE9m
4201604	Arroio Trinta
4201653	Arvoredo
4201703	Ascurra
4201802	Atalanta
4201901	Aurora
4201950	Balne\xE1rio Arroio do Silva
4202008	Balne\xE1rio Cambori\xFA
4202057	Balne\xE1rio Barra do Sul
4202073	Balne\xE1rio Gaivota
4202081	Bandeirante
4202099	Barra Bonita
4202107	Barra Velha
4202131	Bela Vista do Toldo
4202156	Belmonte
4202206	Benedito Novo
4202305	Bigua\xE7u
4202404	Blumenau
4202438	Bocaina do Sul
4202453	Bombinhas
4202503	Bom Jardim da Serra
4202537	Bom Jesus
4202578	Bom Jesus do Oeste
4202602	Bom Retiro
4202701	Botuver\xE1
4202800	Bra\xE7o do Norte
4202859	Bra\xE7o do Trombudo
4202875	Brun\xF3polis
4202909	Brusque
4203006	Ca\xE7ador
4203105	Caibi
4203154	Calmon
4203204	Cambori\xFA
4203253	Cap\xE3o Alto
4203303	Campo Alegre
4203402	Campo Belo do Sul
4203501	Campo Er\xEA
4203600	Campos Novos
4203709	Canelinha
4203808	Canoinhas
4203907	Capinzal
4203956	Capivari de Baixo
4204004	Catanduvas
4204103	Caxambu do Sul
4204152	Celso Ramos
4204178	Cerro Negro
4204194	Chapad\xE3o do Lageado
4204202	Chapec\xF3
4204251	Cocal do Sul
4204301	Conc\xF3rdia
4204350	Cordilheira Alta
4204400	Coronel Freitas
4204459	Coronel Martins
4204509	Corup\xE1
4204558	Correia Pinto
4204608	Crici\xFAma
4204707	Cunha Por\xE3
4204756	Cunhata\xED
4204806	Curitibanos
4204905	Descanso
4205001	Dion\xEDsio Cerqueira
4205100	Dona Emma
4205159	Doutor Pedrinho
4205175	Entre Rios
4205191	Ermo
4205209	Erval Velho
4205308	Faxinal dos Guedes
4205357	Flor do Sert\xE3o
4205407	Florian\xF3polis
4205431	Formosa do Sul
4205456	Forquilhinha
4205506	Fraiburgo
4205555	Frei Rog\xE9rio
4205605	Galv\xE3o
4205704	Garopaba
4205803	Garuva
4205902	Gaspar
4206009	Governador Celso Ramos
4206108	Gr\xE3o Par\xE1
4206207	Gravatal
4206306	Guabiruba
4206405	Guaraciaba
4206504	Guaramirim
4206603	Guaruj\xE1 do Sul
4206652	Guatamb\xFA
4206702	Herval d'Oeste
4206751	Ibiam
4206801	Ibicar\xE9
4206900	Ibirama
4207007	I\xE7ara
4207106	Ilhota
4207205	Imaru\xED
4207304	Imbituba
4207403	Imbuia
4207502	Indaial
4207577	Iomer\xEA
4207601	Ipira
4207650	Ipor\xE3 do Oeste
4207684	Ipua\xE7u
4207700	Ipumirim
4207759	Iraceminha
4207809	Irani
4207858	Irati
4207908	Irine\xF3polis
4208005	It\xE1
4208104	Itai\xF3polis
4208203	Itaja\xED
4208302	Itapema
4208401	Itapiranga
4208450	Itapo\xE1
4208500	Ituporanga
4208609	Jabor\xE1
4208708	Jacinto Machado
4208807	Jaguaruna
4208906	Jaragu\xE1 do Sul
4208955	Jardin\xF3polis
4209003	Joa\xE7aba
4209102	Joinville
4209151	Jos\xE9 Boiteux
4209177	Jupi\xE1
4209201	Lacerd\xF3polis
4209300	Lages
4209409	Laguna
4209458	Lajeado Grande
4209508	Laurentino
4209607	Lauro M\xFCller
4209706	Lebon R\xE9gis
4209805	Leoberto Leal
4209854	Lind\xF3ia do Sul
4209904	Lontras
4210001	Luiz Alves
4210035	Luzerna
4210050	Macieira
4210100	Mafra
4210209	Major Gercino
4210308	Major Vieira
4210407	Maracaj\xE1
4210506	Maravilha
4210555	Marema
4210605	Massaranduba
4210704	Matos Costa
4210803	Meleiro
4210852	Mirim Doce
4210902	Modelo
4211009	Monda\xED
4211058	Monte Carlo
4211108	Monte Castelo
4211207	Morro da Fuma\xE7a
4211256	Morro Grande
4211306	Navegantes
4211405	Nova Erechim
4211454	Nova Itaberaba
4211504	Nova Trento
4211603	Nova Veneza
4211652	Novo Horizonte
4211702	Orleans
4211751	Otac\xEDlio Costa
4211801	Ouro
4211850	Ouro Verde
4211876	Paial
4211892	Painel
4211900	Palho\xE7a
4212007	Palma Sola
4212056	Palmeira
4212106	Palmitos
4212205	Papanduva
4212239	Para\xEDso
4212254	Passo de Torres
4212270	Passos Maia
4212304	Paulo Lopes
4212403	Pedras Grandes
4212502	Penha
4212601	Peritiba
4212650	Pescaria Brava
4212700	Petrol\xE2ndia
4212809	Balne\xE1rio Pi\xE7arras
4212908	Pinhalzinho
4213005	Pinheiro Preto
4213104	Piratuba
4213153	Planalto Alegre
4213203	Pomerode
4213302	Ponte Alta
4213351	Ponte Alta do Norte
4213401	Ponte Serrada
4213500	Porto Belo
4213609	Porto Uni\xE3o
4213708	Pouso Redondo
4213807	Praia Grande
4213906	Presidente Castello Branco
4214003	Presidente Get\xFAlio
4214102	Presidente Nereu
4214151	Princesa
4214201	Quilombo
4214300	Rancho Queimado
4214409	Rio das Antas
4214508	Rio do Campo
4214607	Rio do Oeste
4214706	Rio dos Cedros
4214805	Rio do Sul
4214904	Rio Fortuna
4215000	Rio Negrinho
4215059	Rio Rufino
4215075	Riqueza
4215109	Rodeio
4215208	Romel\xE2ndia
4215307	Salete
4215356	Saltinho
4215406	Salto Veloso
4215455	Sang\xE3o
4215505	Santa Cec\xEDlia
4215554	Santa Helena
4215604	Santa Rosa de Lima
4215653	Santa Rosa do Sul
4215679	Santa Terezinha
4215687	Santa Terezinha do Progresso
4215695	Santiago do Sul
4215703	Santo Amaro da Imperatriz
4215752	S\xE3o Bernardino
4215802	S\xE3o Bento do Sul
4215901	S\xE3o Bonif\xE1cio
4216008	S\xE3o Carlos
4216057	S\xE3o Crist\xF3v\xE3o do Sul
4216107	S\xE3o Domingos
4216206	S\xE3o Francisco do Sul
4216255	S\xE3o Jo\xE3o do Oeste
4216305	S\xE3o Jo\xE3o Batista
4216354	S\xE3o Jo\xE3o do Itaperi\xFA
4216404	S\xE3o Jo\xE3o do Sul
4216503	S\xE3o Joaquim
4216602	S\xE3o Jos\xE9
4216701	S\xE3o Jos\xE9 do Cedro
4216800	S\xE3o Jos\xE9 do Cerrito
4216909	S\xE3o Louren\xE7o do Oeste
4217006	S\xE3o Ludgero
4217105	S\xE3o Martinho
4217154	S\xE3o Miguel da Boa Vista
4217204	S\xE3o Miguel do Oeste
4217253	S\xE3o Pedro de Alc\xE2ntara
4217303	Saudades
4217402	Schroeder
4217501	Seara
4217550	Serra Alta
4217600	Sider\xF3polis
4217709	Sombrio
4217758	Sul Brasil
4217808	Tai\xF3
4217907	Tangar\xE1
4217956	Tigrinhos
4218004	Tijucas
4218103	Timb\xE9 do Sul
4218202	Timb\xF3
4218251	Timb\xF3 Grande
4218301	Tr\xEAs Barras
4218350	Treviso
4218400	Treze de Maio
4218509	Treze T\xEDlias
4218608	Trombudo Central
4218707	Tubar\xE3o
4218756	Tun\xE1polis
4218806	Turvo
4218855	Uni\xE3o do Oeste
4218905	Urubici
4218954	Urupema
4219002	Urussanga
4219101	Varge\xE3o
4219150	Vargem
4219176	Vargem Bonita
4219200	Vidal Ramos
4219309	Videira
4219358	Vitor Meireles
4219408	Witmarsum
4219507	Xanxer\xEA
4219606	Xavantina
4219705	Xaxim
4219853	Zort\xE9a
4220000	Balne\xE1rio Rinc\xE3o
4300034	Acegu\xE1
4300059	\xC1gua Santa
4300109	Agudo
4300208	Ajuricaba
4300307	Alecrim
4300406	Alegrete
4300455	Alegria
4300471	Almirante Tamandar\xE9 do Sul
4300505	Alpestre
4300554	Alto Alegre
4300570	Alto Feliz
4300604	Alvorada
4300638	Amaral Ferrador
4300646	Ametista do Sul
4300661	Andr\xE9 da Rocha
4300703	Anta Gorda
4300802	Ant\xF4nio Prado
4300851	Arambar\xE9
4300877	Araric\xE1
4300901	Aratiba
4301008	Arroio do Meio
4301057	Arroio do Sal
4301073	Arroio do Padre
4301107	Arroio dos Ratos
4301206	Arroio do Tigre
4301305	Arroio Grande
4301404	Arvorezinha
4301503	Augusto Pestana
4301552	\xC1urea
4301602	Bag\xE9
4301636	Balne\xE1rio Pinhal
4301651	Bar\xE3o
4301701	Bar\xE3o de Cotegipe
4301750	Bar\xE3o do Triunfo
4301800	Barrac\xE3o
4301859	Barra do Guarita
4301875	Barra do Quara\xED
4301909	Barra do Ribeiro
4301925	Barra do Rio Azul
4301958	Barra Funda
4302006	Barros Cassal
4302055	Benjamin Constant do Sul
4302105	Bento Gon\xE7alves
4302154	Boa Vista das Miss\xF5es
4302204	Boa Vista do Buric\xE1
4302220	Boa Vista do Cadeado
4302238	Boa Vista do Incra
4302253	Boa Vista do Sul
4302303	Bom Jesus
4302352	Bom Princ\xEDpio
4302378	Bom Progresso
4302402	Bom Retiro do Sul
4302451	Boqueir\xE3o do Le\xE3o
4302501	Bossoroca
4302584	Bozano
4302600	Braga
4302659	Brochier
4302709	Buti\xE1
4302808	Ca\xE7apava do Sul
4302907	Cacequi
4303004	Cachoeira do Sul
4303103	Cachoeirinha
4303202	Cacique Doble
4303301	Caibat\xE9
4303400	Cai\xE7ara
4303509	Camaqu\xE3
4303558	Camargo
4303608	Cambar\xE1 do Sul
4303673	Campestre da Serra
4303707	Campina das Miss\xF5es
4303806	Campinas do Sul
4303905	Campo Bom
4304002	Campo Novo
4304101	Campos Borges
4304200	Candel\xE1ria
4304309	C\xE2ndido God\xF3i
4304358	Candiota
4304408	Canela
4304507	Cangu\xE7u
4304606	Canoas
4304614	Canudos do Vale
4304622	Cap\xE3o Bonito do Sul
4304630	Cap\xE3o da Canoa
4304655	Cap\xE3o do Cip\xF3
4304663	Cap\xE3o do Le\xE3o
4304671	Capivari do Sul
4304689	Capela de Santana
4304697	Capit\xE3o
4304705	Carazinho
4304713	Cara\xE1
4304804	Carlos Barbosa
4304853	Carlos Gomes
4304903	Casca
4304952	Caseiros
4305009	Catu\xEDpe
4305108	Caxias do Sul
4305116	Centen\xE1rio
4305124	Cerrito
4305132	Cerro Branco
4305157	Cerro Grande
4305173	Cerro Grande do Sul
4305207	Cerro Largo
4305306	Chapada
4305355	Charqueadas
4305371	Charrua
4305405	Chiapetta
4305439	Chu\xED
4305447	Chuvisca
4305454	Cidreira
4305504	Cir\xEDaco
4305587	Colinas
4305603	Colorado
4305702	Condor
4305801	Constantina
4305835	Coqueiro Baixo
4305850	Coqueiros do Sul
4305871	Coronel Barros
4305900	Coronel Bicaco
4305934	Coronel Pilar
4305959	Cotipor\xE3
4305975	Coxilha
4306007	Crissiumal
4306056	Cristal
4306072	Cristal do Sul
4306106	Cruz Alta
4306130	Cruzaltense
4306205	Cruzeiro do Sul
4306304	David Canabarro
4306320	Derrubadas
4306353	Dezesseis de Novembro
4306379	Dilermando de Aguiar
4306403	Dois Irm\xE3os
4306429	Dois Irm\xE3os das Miss\xF5es
4306452	Dois Lajeados
4306502	Dom Feliciano
4306551	Dom Pedro de Alc\xE2ntara
4306601	Dom Pedrito
4306700	Dona Francisca
4306734	Doutor Maur\xEDcio Cardoso
4306759	Doutor Ricardo
4306767	Eldorado do Sul
4306809	Encantado
4306908	Encruzilhada do Sul
4306924	Engenho Velho
4306932	Entre-Iju\xEDs
4306957	Entre Rios do Sul
4306973	Erebango
4307005	Erechim
4307054	Ernestina
4307104	Herval
4307203	Erval Grande
4307302	Erval Seco
4307401	Esmeralda
4307450	Esperan\xE7a do Sul
4307500	Espumoso
4307559	Esta\xE7\xE3o
4307609	Est\xE2ncia Velha
4307708	Esteio
4307807	Estrela
4307815	Estrela Velha
4307831	Eug\xEAnio de Castro
4307864	Fagundes Varela
4307906	Farroupilha
4308003	Faxinal do Soturno
4308052	Faxinalzinho
4308078	Fazenda Vilanova
4308102	Feliz
4308201	Flores da Cunha
4308250	Floriano Peixoto
4308300	Fontoura Xavier
4308409	Formigueiro
4308433	Forquetinha
4308458	Fortaleza dos Valos
4308508	Frederico Westphalen
4308607	Garibaldi
4308656	Garruchos
4308706	Gaurama
4308805	General C\xE2mara
4308854	Gentil
4308904	Get\xFAlio Vargas
4309001	Giru\xE1
4309050	Glorinha
4309100	Gramado
4309126	Gramado dos Loureiros
4309159	Gramado Xavier
4309209	Gravata\xED
4309258	Guabiju
4309308	Gua\xEDba
4309407	Guapor\xE9
4309506	Guarani das Miss\xF5es
4309555	Harmonia
4309571	Herveiras
4309605	Horizontina
4309654	Hulha Negra
4309704	Humait\xE1
4309753	Ibarama
4309803	Ibia\xE7\xE1
4309902	Ibiraiaras
4309951	Ibirapuit\xE3
4310009	Ibirub\xE1
4310108	Igrejinha
4310207	Iju\xED
4310306	Il\xF3polis
4310330	Imb\xE9
4310363	Imigrante
4310405	Independ\xEAncia
4310413	Inhacor\xE1
4310439	Ip\xEA
4310462	Ipiranga do Sul
4310504	Ira\xED
4310538	Itaara
4310553	Itacurubi
4310579	Itapuca
4310603	Itaqui
4310652	Itati
4310702	Itatiba do Sul
4310751	Ivor\xE1
4310801	Ivoti
4310850	Jaboticaba
4310876	Jacuizinho
4310900	Jacutinga
4311007	Jaguar\xE3o
4311106	Jaguari
4311122	Jaquirana
4311130	Jari
4311155	J\xF3ia
4311205	J\xFAlio de Castilhos
4311239	Lagoa Bonita do Sul
4311254	Lago\xE3o
4311270	Lagoa dos Tr\xEAs Cantos
4311304	Lagoa Vermelha
4311403	Lajeado
4311429	Lajeado do Bugre
4311502	Lavras do Sul
4311601	Liberato Salzano
4311627	Lindolfo Collor
4311643	Linha Nova
4311700	Machadinho
4311718	Ma\xE7ambar\xE1
4311734	Mampituba
4311759	Manoel Viana
4311775	Maquin\xE9
4311791	Marat\xE1
4311809	Marau
4311908	Marcelino Ramos
4311981	Mariana Pimentel
4312005	Mariano Moro
4312054	Marques de Souza
4312104	Mata
4312138	Mato Castelhano
4312153	Mato Leit\xE3o
4312179	Mato Queimado
4312203	Maximiliano de Almeida
4312252	Minas do Le\xE3o
4312302	Miragua\xED
4312351	Montauri
4312377	Monte Alegre dos Campos
4312385	Monte Belo do Sul
4312401	Montenegro
4312427	Morma\xE7o
4312443	Morrinhos do Sul
4312450	Morro Redondo
4312476	Morro Reuter
4312500	Mostardas
4312609	Mu\xE7um
4312617	Muitos Cap\xF5es
4312625	Muliterno
4312658	N\xE3o-Me-Toque
4312674	Nicolau Vergueiro
4312708	Nonoai
4312757	Nova Alvorada
4312807	Nova Ara\xE7\xE1
4312906	Nova Bassano
4312955	Nova Boa Vista
4313003	Nova Br\xE9scia
4313011	Nova Candel\xE1ria
4313037	Nova Esperan\xE7a do Sul
4313060	Nova Hartz
4313086	Nova P\xE1dua
4313102	Nova Palma
4313201	Nova Petr\xF3polis
4313300	Nova Prata
4313334	Nova Ramada
4313359	Nova Roma do Sul
4313375	Nova Santa Rita
4313391	Novo Cabrais
4313409	Novo Hamburgo
4313425	Novo Machado
4313441	Novo Tiradentes
4313466	Novo Xingu
4313490	Novo Barreiro
4313508	Os\xF3rio
4313607	Paim Filho
4313656	Palmares do Sul
4313706	Palmeira das Miss\xF5es
4313805	Palmitinho
4313904	Panambi
4313953	Pantano Grande
4314001	Para\xED
4314027	Para\xEDso do Sul
4314035	Pareci Novo
4314050	Parob\xE9
4314068	Passa Sete
4314076	Passo do Sobrado
4314100	Passo Fundo
4314134	Paulo Bento
4314159	Paverama
4314175	Pedras Altas
4314209	Pedro Os\xF3rio
4314308	Peju\xE7ara
4314407	Pelotas
4314423	Picada Caf\xE9
4314456	Pinhal
4314464	Pinhal da Serra
4314472	Pinhal Grande
4314498	Pinheirinho do Vale
4314506	Pinheiro Machado
4314548	Pinto Bandeira
4314555	Pirap\xF3
4314605	Piratini
4314704	Planalto
4314753	Po\xE7o das Antas
4314779	Pont\xE3o
4314787	Ponte Preta
4314803	Port\xE3o
4314902	Porto Alegre
4315008	Porto Lucena
4315057	Porto Mau\xE1
4315073	Porto Vera Cruz
4315107	Porto Xavier
4315131	Pouso Novo
4315149	Presidente Lucena
4315156	Progresso
4315172	Prot\xE1sio Alves
4315206	Putinga
4315305	Quara\xED
4315313	Quatro Irm\xE3os
4315321	Quevedos
4315354	Quinze de Novembro
4315404	Redentora
4315453	Relvado
4315503	Restinga S\xEAca
4315552	Rio dos \xCDndios
4315602	Rio Grande
4315701	Rio Pardo
4315750	Riozinho
4315800	Roca Sales
4315909	Rodeio Bonito
4315958	Rolador
4316006	Rolante
4316105	Ronda Alta
4316204	Rondinha
4316303	Roque Gonzales
4316402	Ros\xE1rio do Sul
4316428	Sagrada Fam\xEDlia
4316436	Saldanha Marinho
4316451	Salto do Jacu\xED
4316477	Salvador das Miss\xF5es
4316501	Salvador do Sul
4316600	Sananduva
4316709	Santa B\xE1rbara do Sul
4316733	Santa Cec\xEDlia do Sul
4316758	Santa Clara do Sul
4316808	Santa Cruz do Sul
4316907	Santa Maria
4316956	Santa Maria do Herval
4316972	Santa Margarida do Sul
4317004	Santana da Boa Vista
4317103	Sant'Ana do Livramento
4317202	Santa Rosa
4317251	Santa Tereza
4317301	Santa Vit\xF3ria do Palmar
4317400	Santiago
4317509	Santo \xC2ngelo
4317558	Santo Ant\xF4nio do Palma
4317608	Santo Ant\xF4nio da Patrulha
4317707	Santo Ant\xF4nio das Miss\xF5es
4317756	Santo Ant\xF4nio do Planalto
4317806	Santo Augusto
4317905	Santo Cristo
4317954	Santo Expedito do Sul
4318002	S\xE3o Borja
4318051	S\xE3o Domingos do Sul
4318101	S\xE3o Francisco de Assis
4318200	S\xE3o Francisco de Paula
4318309	S\xE3o Gabriel
4318408	S\xE3o Jer\xF4nimo
4318424	S\xE3o Jo\xE3o da Urtiga
4318432	S\xE3o Jo\xE3o do Pol\xEAsine
4318440	S\xE3o Jorge
4318457	S\xE3o Jos\xE9 das Miss\xF5es
4318465	S\xE3o Jos\xE9 do Herval
4318481	S\xE3o Jos\xE9 do Hort\xEAncio
4318499	S\xE3o Jos\xE9 do Inhacor\xE1
4318507	S\xE3o Jos\xE9 do Norte
4318606	S\xE3o Jos\xE9 do Ouro
4318614	S\xE3o Jos\xE9 do Sul
4318622	S\xE3o Jos\xE9 dos Ausentes
4318705	S\xE3o Leopoldo
4318804	S\xE3o Louren\xE7o do Sul
4318903	S\xE3o Luiz Gonzaga
4319000	S\xE3o Marcos
4319109	S\xE3o Martinho
4319125	S\xE3o Martinho da Serra
4319158	S\xE3o Miguel das Miss\xF5es
4319208	S\xE3o Nicolau
4319307	S\xE3o Paulo das Miss\xF5es
4319356	S\xE3o Pedro da Serra
4319364	S\xE3o Pedro das Miss\xF5es
4319372	S\xE3o Pedro do Buti\xE1
4319406	S\xE3o Pedro do Sul
4319505	S\xE3o Sebasti\xE3o do Ca\xED
4319604	S\xE3o Sep\xE9
4319703	S\xE3o Valentim
4319711	S\xE3o Valentim do Sul
4319737	S\xE3o Val\xE9rio do Sul
4319752	S\xE3o Vendelino
4319802	S\xE3o Vicente do Sul
4319901	Sapiranga
4320008	Sapucaia do Sul
4320107	Sarandi
4320206	Seberi
4320230	Sede Nova
4320263	Segredo
4320305	Selbach
4320321	Senador Salgado Filho
4320354	Sentinela do Sul
4320404	Serafina Corr\xEAa
4320453	S\xE9rio
4320503	Sert\xE3o
4320552	Sert\xE3o Santana
4320578	Sete de Setembro
4320602	Severiano de Almeida
4320651	Silveira Martins
4320677	Sinimbu
4320701	Sobradinho
4320800	Soledade
4320859	Taba\xED
4320909	Tapejara
4321006	Tapera
4321105	Tapes
4321204	Taquara
4321303	Taquari
4321329	Taquaru\xE7u do Sul
4321352	Tavares
4321402	Tenente Portela
4321436	Terra de Areia
4321451	Teut\xF4nia
4321469	Tio Hugo
4321477	Tiradentes do Sul
4321493	Toropi
4321501	Torres
4321600	Tramanda\xED
4321626	Travesseiro
4321634	Tr\xEAs Arroios
4321667	Tr\xEAs Cachoeiras
4321709	Tr\xEAs Coroas
4321808	Tr\xEAs de Maio
4321832	Tr\xEAs Forquilhas
4321857	Tr\xEAs Palmeiras
4321907	Tr\xEAs Passos
4321956	Trindade do Sul
4322004	Triunfo
4322103	Tucunduva
4322152	Tunas
4322186	Tupanci do Sul
4322202	Tupanciret\xE3
4322251	Tupandi
4322301	Tuparendi
4322327	Turu\xE7u
4322343	Ubiretama
4322350	Uni\xE3o da Serra
4322376	Unistalda
4322400	Uruguaiana
4322509	Vacaria
4322525	Vale Verde
4322533	Vale do Sol
4322541	Vale Real
4322558	Vanini
4322608	Ven\xE2ncio Aires
4322707	Vera Cruz
4322806	Veran\xF3polis
4322855	Vespasiano Corr\xEAa
4322905	Viadutos
4323002	Viam\xE3o
4323101	Vicente Dutra
4323200	Victor Graeff
4323309	Vila Flores
4323358	Vila L\xE2ngaro
4323408	Vila Maria
4323457	Vila Nova do Sul
4323507	Vista Alegre
4323606	Vista Alegre do Prata
4323705	Vista Ga\xFAcha
4323754	Vit\xF3ria das Miss\xF5es
4323770	Westf\xE1lia
4323804	Xangri-l\xE1
5000203	\xC1gua Clara
5000252	Alcin\xF3polis
5000609	Amambai
5000708	Anast\xE1cio
5000807	Anauril\xE2ndia
5000856	Ang\xE9lica
5000906	Ant\xF4nio Jo\xE3o
5001003	Aparecida do Taboado
5001102	Aquidauana
5001243	Aral Moreira
5001508	Bandeirantes
5001904	Bataguassu
5002001	Bataypor\xE3
5002100	Bela Vista
5002159	Bodoquena
5002209	Bonito
5002308	Brasil\xE2ndia
5002407	Caarap\xF3
5002605	Camapu\xE3
5002704	Campo Grande
5002803	Caracol
5002902	Cassil\xE2ndia
5002951	Chapad\xE3o do Sul
5003108	Corguinho
5003157	Coronel Sapucaia
5003207	Corumb\xE1
5003256	Costa Rica
5003306	Coxim
5003454	Deod\xE1polis
5003488	Dois Irm\xE3os do Buriti
5003504	Douradina
5003702	Dourados
5003751	Eldorado
5003801	F\xE1tima do Sul
5003900	Figueir\xE3o
5004007	Gl\xF3ria de Dourados
5004106	Guia Lopes da Laguna
5004304	Iguatemi
5004403	Inoc\xEAncia
5004502	Itapor\xE3
5004601	Itaquira\xED
5004700	Ivinhema
5004809	Japor\xE3
5004908	Jaraguari
5005004	Jardim
5005103	Jate\xED
5005152	Juti
5005202	Lad\xE1rio
5005251	Laguna Carap\xE3
5005400	Maracaju
5005608	Miranda
5005681	Mundo Novo
5005707	Navira\xED
5005806	Nioaque
5006002	Nova Alvorada do Sul
5006200	Nova Andradina
5006259	Novo Horizonte do Sul
5006275	Para\xEDso das \xC1guas
5006309	Parana\xEDba
5006358	Paranhos
5006408	Pedro Gomes
5006606	Ponta Por\xE3
5006903	Porto Murtinho
5007109	Ribas do Rio Pardo
5007208	Rio Brilhante
5007307	Rio Negro
5007406	Rio Verde de Mato Grosso
5007505	Rochedo
5007554	Santa Rita do Pardo
5007695	S\xE3o Gabriel do Oeste
5007703	Sete Quedas
5007802	Selv\xEDria
5007901	Sidrol\xE2ndia
5007935	Sonora
5007950	Tacuru
5007976	Taquarussu
5008008	Terenos
5008305	Tr\xEAs Lagoas
5008404	Vicentina
5100102	Acorizal
5100201	\xC1gua Boa
5100250	Alta Floresta
5100300	Alto Araguaia
5100359	Alto Boa Vista
5100409	Alto Gar\xE7as
5100508	Alto Paraguai
5100607	Alto Taquari
5100805	Apiac\xE1s
5101001	Araguaiana
5101209	Araguainha
5101258	Araputanga
5101308	Aren\xE1polis
5101407	Aripuan\xE3
5101605	Bar\xE3o de Melga\xE7o
5101704	Barra do Bugres
5101803	Barra do Gar\xE7as
5101852	Bom Jesus do Araguaia
5101902	Brasnorte
5102504	C\xE1ceres
5102603	Campin\xE1polis
5102637	Campo Novo do Parecis
5102678	Campo Verde
5102686	Campos de J\xFAlio
5102694	Canabrava do Norte
5102702	Canarana
5102793	Carlinda
5102850	Castanheira
5103007	Chapada dos Guimar\xE3es
5103056	Cl\xE1udia
5103106	Cocalinho
5103205	Col\xEDder
5103254	Colniza
5103304	Comodoro
5103353	Confresa
5103361	Conquista D'Oeste
5103379	Cotrigua\xE7u
5103403	Cuiab\xE1
5103437	Curvel\xE2ndia
5103452	Denise
5103502	Diamantino
5103601	Dom Aquino
5103700	Feliz Natal
5103809	Figueir\xF3polis D'Oeste
5103858	Ga\xFAcha do Norte
5103908	General Carneiro
5103957	Gl\xF3ria D'Oeste
5104104	Guarant\xE3 do Norte
5104203	Guiratinga
5104500	Indiava\xED
5104526	Ipiranga do Norte
5104542	Itanhang\xE1
5104559	Ita\xFAba
5104609	Itiquira
5104807	Jaciara
5104906	Jangada
5105002	Jauru
5105101	Juara
5105150	Ju\xEDna
5105176	Juruena
5105200	Juscimeira
5105234	Lambari D'Oeste
5105259	Lucas do Rio Verde
5105309	Luciara
5105507	Vila Bela da Sant\xEDssima Trindade
5105580	Marcel\xE2ndia
5105606	Matup\xE1
5105622	Mirassol d'Oeste
5105903	Nobres
5106000	Nortel\xE2ndia
5106109	Nossa Senhora do Livramento
5106158	Nova Bandeirantes
5106174	Nova Nazar\xE9
5106182	Nova Lacerda
5106190	Nova Santa Helena
5106208	Nova Brasil\xE2ndia
5106216	Nova Cana\xE3 do Norte
5106224	Nova Mutum
5106232	Nova Ol\xEDmpia
5106240	Nova Ubirat\xE3
5106257	Nova Xavantina
5106265	Novo Mundo
5106273	Novo Horizonte do Norte
5106281	Novo S\xE3o Joaquim
5106299	Parana\xEDta
5106307	Paranatinga
5106315	Novo Santo Ant\xF4nio
5106372	Pedra Preta
5106422	Peixoto de Azevedo
5106455	Planalto da Serra
5106505	Pocon\xE9
5106653	Pontal do Araguaia
5106703	Ponte Branca
5106752	Pontes e Lacerda
5106778	Porto Alegre do Norte
5106802	Porto dos Ga\xFAchos
5106828	Porto Esperidi\xE3o
5106851	Porto Estrela
5107008	Poxor\xE9u
5107040	Primavera do Leste
5107065	Quer\xEAncia
5107107	S\xE3o Jos\xE9 dos Quatro Marcos
5107156	Reserva do Caba\xE7al
5107180	Ribeir\xE3o Cascalheira
5107198	Ribeir\xE3ozinho
5107206	Rio Branco
5107248	Santa Carmem
5107263	Santo Afonso
5107297	S\xE3o Jos\xE9 do Povo
5107305	S\xE3o Jos\xE9 do Rio Claro
5107354	S\xE3o Jos\xE9 do Xingu
5107404	S\xE3o Pedro da Cipa
5107578	Rondol\xE2ndia
5107602	Rondon\xF3polis
5107701	Ros\xE1rio Oeste
5107743	Santa Cruz do Xingu
5107750	Salto do C\xE9u
5107768	Santa Rita do Trivelato
5107776	Santa Terezinha
5107792	Santo Ant\xF4nio do Leste
5107800	Santo Ant\xF4nio do Leverger
5107859	S\xE3o F\xE9lix do Araguaia
5107875	Sapezal
5107883	Serra Nova Dourada
5107909	Sinop
5107925	Sorriso
5107941	Tabapor\xE3
5107958	Tangar\xE1 da Serra
5108006	Tapurah
5108055	Terra Nova do Norte
5108105	Tesouro
5108204	Torixor\xE9u
5108303	Uni\xE3o do Sul
5108352	Vale de S\xE3o Domingos
5108402	V\xE1rzea Grande
5108501	Vera
5108600	Vila Rica
5108808	Nova Guarita
5108857	Nova Maril\xE2ndia
5108907	Nova Maring\xE1
5108956	Nova Monte Verde
5200050	Abadia de Goi\xE1s
5200100	Abadi\xE2nia
5200134	Acre\xFAna
5200159	Adel\xE2ndia
5200175	\xC1gua Fria de Goi\xE1s
5200209	\xC1gua Limpa
5200258	\xC1guas Lindas de Goi\xE1s
5200308	Alex\xE2nia
5200506	Alo\xE2ndia
5200555	Alto Horizonte
5200605	Alto Para\xEDso de Goi\xE1s
5200803	Alvorada do Norte
5200829	Amaralina
5200852	Americano do Brasil
5200902	Amorin\xF3polis
5201108	An\xE1polis
5201207	Anhanguera
5201306	Anicuns
5201405	Aparecida de Goi\xE2nia
5201454	Aparecida do Rio Doce
5201504	Apor\xE9
5201603	Ara\xE7u
5201702	Aragar\xE7as
5201801	Aragoi\xE2nia
5202155	Araguapaz
5202353	Aren\xF3polis
5202502	Aruan\xE3
5202601	Auril\xE2ndia
5202809	Avelin\xF3polis
5203104	Baliza
5203203	Barro Alto
5203302	Bela Vista de Goi\xE1s
5203401	Bom Jardim de Goi\xE1s
5203500	Bom Jesus de Goi\xE1s
5203559	Bonfin\xF3polis
5203575	Bon\xF3polis
5203609	Brazabrantes
5203807	Brit\xE2nia
5203906	Buriti Alegre
5203939	Buriti de Goi\xE1s
5203962	Buritin\xF3polis
5204003	Cabeceiras
5204102	Cachoeira Alta
5204201	Cachoeira de Goi\xE1s
5204250	Cachoeira Dourada
5204300	Ca\xE7u
5204409	Caiap\xF4nia
5204508	Caldas Novas
5204557	Caldazinha
5204607	Campestre de Goi\xE1s
5204656	Campina\xE7u
5204706	Campinorte
5204805	Campo Alegre de Goi\xE1s
5204854	Campo Limpo de Goi\xE1s
5204904	Campos Belos
5204953	Campos Verdes
5205000	Carmo do Rio Verde
5205059	Castel\xE2ndia
5205109	Catal\xE3o
5205208	Catura\xED
5205307	Cavalcante
5205406	Ceres
5205455	Cezarina
5205471	Chapad\xE3o do C\xE9u
5205497	Cidade Ocidental
5205513	Cocalzinho de Goi\xE1s
5205521	Colinas do Sul
5205703	C\xF3rrego do Ouro
5205802	Corumb\xE1 de Goi\xE1s
5205901	Corumba\xEDba
5206206	Cristalina
5206305	Cristian\xF3polis
5206404	Crix\xE1s
5206503	Crom\xEDnia
5206602	Cumari
5206701	Damian\xF3polis
5206800	Damol\xE2ndia
5206909	Davin\xF3polis
5207105	Diorama
5207253	Doverl\xE2ndia
5207352	Edealina
5207402	Ed\xE9ia
5207501	Estrela do Norte
5207535	Faina
5207600	Fazenda Nova
5207808	Firmin\xF3polis
5207907	Flores de Goi\xE1s
5208004	Formosa
5208103	Formoso
5208152	Gameleira de Goi\xE1s
5208301	Divin\xF3polis de Goi\xE1s
5208400	Goian\xE1polis
5208509	Goiandira
5208608	Goian\xE9sia
5208707	Goi\xE2nia
5208806	Goianira
5208905	Goi\xE1s
5209101	Goiatuba
5209150	Gouvel\xE2ndia
5209200	Guap\xF3
5209291	Guara\xEDta
5209408	Guarani de Goi\xE1s
5209457	Guarinos
5209606	Heitora\xED
5209705	Hidrol\xE2ndia
5209804	Hidrolina
5209903	Iaciara
5209937	Inaciol\xE2ndia
5209952	Indiara
5210000	Inhumas
5210109	Ipameri
5210158	Ipiranga de Goi\xE1s
5210208	Ipor\xE1
5210307	Israel\xE2ndia
5210406	Itabera\xED
5210562	Itaguari
5210604	Itaguaru
5210802	Itaj\xE1
5210901	Itapaci
5211008	Itapirapu\xE3
5211206	Itapuranga
5211305	Itarum\xE3
5211404	Itau\xE7u
5211503	Itumbiara
5211602	Ivol\xE2ndia
5211701	Jandaia
5211800	Jaragu\xE1
5211909	Jata\xED
5212006	Jaupaci
5212055	Jes\xFApolis
5212105	Jovi\xE2nia
5212204	Jussara
5212253	Lagoa Santa
5212303	Leopoldo de Bulh\xF5es
5212501	Luzi\xE2nia
5212600	Mairipotaba
5212709	Mamba\xED
5212808	Mara Rosa
5212907	Marzag\xE3o
5212956	Matrinch\xE3
5213004	Mauril\xE2ndia
5213053	Mimoso de Goi\xE1s
5213087	Mina\xE7u
5213103	Mineiros
5213400	Moipor\xE1
5213509	Monte Alegre de Goi\xE1s
5213707	Montes Claros de Goi\xE1s
5213756	Montividiu
5213772	Montividiu do Norte
5213806	Morrinhos
5213855	Morro Agudo de Goi\xE1s
5213905	Moss\xE2medes
5214002	Mozarl\xE2ndia
5214051	Mundo Novo
5214101	Mutun\xF3polis
5214408	Naz\xE1rio
5214507	Ner\xF3polis
5214606	Niquel\xE2ndia
5214705	Nova Am\xE9rica
5214804	Nova Aurora
5214838	Nova Crix\xE1s
5214861	Nova Gl\xF3ria
5214879	Nova Igua\xE7u de Goi\xE1s
5214903	Nova Roma
5215009	Nova Veneza
5215207	Novo Brasil
5215231	Novo Gama
5215256	Novo Planalto
5215306	Orizona
5215405	Ouro Verde de Goi\xE1s
5215504	Ouvidor
5215603	Padre Bernardo
5215652	Palestina de Goi\xE1s
5215702	Palmeiras de Goi\xE1s
5215801	Palmelo
5215900	Palmin\xF3polis
5216007	Panam\xE1
5216304	Paranaiguara
5216403	Para\xFAna
5216452	Perol\xE2ndia
5216809	Petrolina de Goi\xE1s
5216908	Pilar de Goi\xE1s
5217104	Piracanjuba
5217203	Piranhas
5217302	Piren\xF3polis
5217401	Pires do Rio
5217609	Planaltina
5217708	Pontalina
5218003	Porangatu
5218052	Porteir\xE3o
5218102	Portel\xE2ndia
5218300	Posse
5218391	Professor Jamil
5218508	Quirin\xF3polis
5218607	Rialma
5218706	Rian\xE1polis
5218789	Rio Quente
5218805	Rio Verde
5218904	Rubiataba
5219001	Sanclerl\xE2ndia
5219100	Santa B\xE1rbara de Goi\xE1s
5219209	Santa Cruz de Goi\xE1s
5219258	Santa F\xE9 de Goi\xE1s
5219308	Santa Helena de Goi\xE1s
5219357	Santa Isabel
5219407	Santa Rita do Araguaia
5219456	Santa Rita do Novo Destino
5219506	Santa Rosa de Goi\xE1s
5219605	Santa Tereza de Goi\xE1s
5219704	Santa Terezinha de Goi\xE1s
5219712	Santo Ant\xF4nio da Barra
5219738	Santo Ant\xF4nio de Goi\xE1s
5219753	Santo Ant\xF4nio do Descoberto
5219803	S\xE3o Domingos
5219902	S\xE3o Francisco de Goi\xE1s
5220009	S\xE3o Jo\xE3o d'Alian\xE7a
5220058	S\xE3o Jo\xE3o da Para\xFAna
5220108	S\xE3o Lu\xEDs de Montes Belos
5220157	S\xE3o Luiz do Norte
5220207	S\xE3o Miguel do Araguaia
5220264	S\xE3o Miguel do Passa Quatro
5220280	S\xE3o Patr\xEDcio
5220405	S\xE3o Sim\xE3o
5220454	Senador Canedo
5220504	Serran\xF3polis
5220603	Silv\xE2nia
5220686	Simol\xE2ndia
5220702	S\xEDtio d'Abadia
5221007	Taquaral de Goi\xE1s
5221080	Teresina de Goi\xE1s
5221197	Terez\xF3polis de Goi\xE1s
5221304	Tr\xEAs Ranchos
5221403	Trindade
5221452	Trombas
5221502	Turv\xE2nia
5221551	Turvel\xE2ndia
5221577	Uirapuru
5221601	Urua\xE7u
5221700	Uruana
5221809	Uruta\xED
5221858	Valpara\xEDso de Goi\xE1s
5221908	Varj\xE3o
5222005	Vian\xF3polis
5222054	Vicentin\xF3polis
5222203	Vila Boa
5222302	Vila Prop\xEDcio
5300108	Bras\xEDlia`,t0={11:"RO",12:"AC",13:"AM",14:"RR",15:"PA",16:"AP",17:"TO",21:"MA",22:"PI",23:"CE",24:"RN",25:"PB",26:"PE",27:"AL",28:"SE",29:"BA",31:"MG",32:"ES",33:"RJ",35:"SP",41:"PR",42:"SC",43:"RS",50:"MS",51:"MT",52:"GO",53:"DF"},Lo,Ma=(...a)=>a.filter(Boolean).join(" / "),Se=(...a)=>a.some(Boolean)?a.map(e=>e||"-").join(" / "):"";function ne(a,e="",o=""){return a?(Lo??=new Map(r0.split(`
`).map(r=>[r.slice(0,7),r.slice(8)])),Ma(e||Lo.get(a)||a,o||t0[a.slice(0,2)]||"")):Ma(e,o)}var i0=new Intl.NumberFormat("pt-BR");function or(a){if(!/^-?\d+(\.\d{1,2})?$/.test(a))return;let[e,o=""]=a.replace(/^-/,"").split("."),r=BigInt(e)*100n+BigInt(o.padEnd(2,"0"));return a.startsWith("-")?-r:r}function rr(a){let e=a<0n?-a:a;return`R$ ${a<0n?"-":""}${i0.format(e/100n)},${String(e%100n).padStart(2,"0")}`}function O(a){let e=or(a);return e===void 0?a:rr(e)}function oe(...a){let e=a.filter(Boolean).map(or);return!e.length||e.some(o=>o===void 0)?"":rr(e.reduce((o,r)=>o+(r??0n),0n))}var s0=a=>a.startsWith("-")?a.slice(1):a&&`-${a}`,n0="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAeAAAABhCAYAAAAOT3JcAABc2klEQVR42u2dd5wV1dnHv8+Ze+/2pYrYY4stxkQ0PRpjSUx9zfuaCETBxJioWCBKUcAVUIoFpWg0KljAlmpJ7JqYaCzYNfYCqEiH7ffOnOf945m7d4HthQW9Pz9Xdu/OnDlz5sx5ztN+D+SRRx555JFHHpsd0tMdyCMPgKGXDcOJ4NV+V7Thb4IgoojzoHDTWTf1dHfzyCOPPDqNvADOY7Nh5GUjWRwuoyBIghM2nn4KLN8uyXZLQ+clavhjgNMal/AFhJu0KUCgDi9w88jre/oW88gjjzzajA1WwIqKCl7v/S4iDjzQSAtpCxKi7FFWy5f7VbJ3rxoKXHPnt9yuADXpBOMXfIVXF/fFufb1o8W2BVRBVfChQ312CAREcYEigUcIgAQQbHD+ogdPa9N1hs4cDk4btb91IDvSt4yc3yXt/fR3P6VwXR/CVB0N000E1CdR6YcwEBgAbAdsC/QBSoFUo2bqgEpgFfARsAxYDnwsylrviESt806EZLlS84Hjtol5gZxHHnlsuUhkfxhy8fG8nnwPUQGvINILWxRLaaOmLEIUiGacKCmnQXEiStZ7R5QTQhq3lWqhTQckVUVQkvHvXQfFA1GqJF2YKq3v65K+qNHfNKxPVNavL1rjM4kIJMAk8PugL7ZlGH5y3c8oXFdkgixyINoX2B4oavXknkcV6JuChENmDmdhJ4TwcVecQDURidoEYaoe8aGoSw4A9kH1IJB9ED4L9AOKgSQ21i0NsgIhkAaqgWUqvCnKf1EWAW+lNLGibn1Gg1LP4MuGIyIsHDmvp8c1jzzyyGMTJACGzvwFKoqY2OiLMBT0p8DuQGFbGwu96NtVRdGK+hQvri1xe5XXun3KayhNRmhjl15uoW1KtRUgcKISBBpoF5nJRYiAGlXSQJSpTUpYmwiQTeygXlUiCAV8AIkySNwQhQWnBol0q6p44boGOVuK6PHACcCubKjRbYkQoEaQC8OMXplIdGzYfzbjeHoP6E3lmkrKcICWAQepSx4JfBXYGRO4DrOzxLorAFEb+1mAzcttgM8DHqESWFJH5kngUeBpcbIGVYZc8nMQx8Lf3tjTY5xHHnnk0YBYA/bZJXAX4ArgR3RA8ClQFzlqI8fHtUmeX1PK7qV1fH+HVexcXN9mg7YCQeApTIZtPKNliKAC1d6EL0CAgiK6QbRPDoH1IlLwtYivWvX+c7rdXp9r8TpDZg0ldlMWApOBETSyMmwF6A2MTCTl78C7P5r+C+4c0zYz7vduPIbeK3uhKJVrK1GltwhHgfwfcCBmSckKWx9/OgNlQ4FdCuwL7Acch/AqqncB95AsWEoUMviyYSTFcWNeI84jjzy2ALhjbz82tgtLAVAB/JhOap2CufkiFV5bX8SC97blzcqidjWaDDzb9KrtqvuMNCd823kzqgVlleGSd3/Pzl/9b4uHZrQ6vnm+BfyKrUv4ZrEr8CWAncraJiOHXjac3qv6ZH9NonxHhGuBi4FDMI03Iqfxdgeygj3CNkAHAROBm/HRySC9RYQMyuA5P++Rgc0jjzzyaAy3/5z9AVD0IOB/uvwCAstqk/xxSX8+rE0hbZTCgVN27FeNky5Zr1U7uPA756V0YGUSIFla1+KxKd8Hb7b27wAlXTeKmxUBsKcIrGrD/mfwpcPj1CEPwg4icgEwG/gGtgGJ6D6h2xwaa8d7ARMRLgW2E8Clt8Z9UR555PFJg/vv/76S/flAzATZ9RcR+Kg2xX0f9aUucm3WhD8zYD2Fqba4BbsJCkFB6Er61QQQtipGBCXhCLCgq60ZvYFWN0tDLxuGiBIkBeBg4CrgRMwc3IMPbgN4zC7xfeBMQRO6dQWm55FHHp9QOKWIWMnctlsvJPDKumJeWlvSJi3Yq7DbwHXs2K8K30MrpiIU9a5LFpTXuqPOmNKG4z2gji0/4Ko1lN5/81stHjD0smH2Q5DEh3oEMAszXXenmbkzUOBwVdl5i+xdHnnk8amD0SGYq6/bTaYZL/x7RTnrMkGrWrAq9CpOM2iP5T03OM5LybaVBUEykoH7f9CGMz4xqlXBYT/bo9mbGXLpiaCCFwEfHoEwHfgMW47W2xQUi/Af+Ml5THnkkcfWDMux3UwagRNYXF3Ic6tL23i88s19P2Sb8lp0M2vBqkJBr7pkSf/qhF07rzYBDJ01FBIedSAW6DQJ2IHORzV3NxTLNe7b0x3JI4888oCuJrloA7zCf1aWsyqdaFUR8SrsOmA9h+2/lC4QgO2S4C7w0nuXNUVBQdiR07d2pKsqwyYHXKMkRALKdsAEYDe2bM23MRIYuUweeeSRR49jswtgEVhWl+KZVWVtEqnOKd8/6D323H4dvuO0jm0NvgZM+y3dtrKgbOD6gk+p4lvVu28yS8zSgCEzh2XDyRMIp2KBV1uL8IUciUceeeSRR49jswtgMF326dVlfFyXaoMvWBjYu4bjv/UafUrruz0gS1UoLK9L9ttzRalLbmVEzl2HtTYWG33rBREQ4ZvAsd14fcHmZuPPp/VZ5JFHHp9Q9IgAFmBlfZInV5W1yXHoVThoj+Ucf9hrlBRkus8frEKyOB1ss+/HpQXl9cGnVPuNgDdRpbA40/DlkJkngCiolgInYalKXTVCjelJ08AaYCnwLvA+8CG2KaiPjw9onTc6jzzyyGOLRo8yEjy7upQD+1Sxc0l9Qx3YlvCdLy4m8sJNj+zN+tpUV5F0AKb5pkrSiQH7LSsr6V+V+pQKX4C3gf8AVFXmsqkkTKAJD/AtjNO5K4KuspruauAF4F/A68DHwHpM4DqgEKUci2LeAfgC8DmMtassbqet6U9bk8k8jzzy+ASjxwSwAGvTCZ5YWc72RSvbJEwDUb4/6D16Fae56ZG9WbKyFHHaqhokQLOBzPF3xf2qU9vsvby0qE9NsqfGZCNEQBWbL7pYsApDl9Th3yvCccfo+blhCiJEtUDF/Q85asnOwAG1wL3ATao8L0Lz3FuNH3LobyZwfRD2Br4JHAZ8Nu5XS4I4xMoY5pFHHnn0OHpUAxaBF9aWMKhvJXuU1bWqBWt8ziH7fcBO/av4w+N78MTrA6muS+BE2xlpZUQbicKM67XjuuI+n1ldlCjKuC1I830b9FTM9LqZTK1SBbxViNvgikMvG44KKLInObKNzsABK4BL8Ho7TuoAfGTP95bfzm/ypKGXDCdT4EmoKKY1Py7o46pyLcLBwE8wgdyHpgVxiNUUziOPPPLocfSsAAaqMgH/XtGLnUvqSbTRpKwq7LbtOs74wfMcst82PPD8Try8uB/rqlN4jQOF7Ej7f6z9Zn3HIkqyOBOUDKgqKN9xbVFRr9qEVc7rydHYBDXAs5g/dLNjwVnzG34W1xCQ9XWgP50bKQEqgQsjSdwWSCZmbvbcek7L5QIXnJ3r089mnUwqSuPtwa0C7kX1EUQOBAYDR7KhIJZ4TFf3xHjmkUceeWyMHmelF4H/ri/mrcoi9u1V0yZfMFhgVirh+cpey/jirit4b3k5Ly/ux6tL+vDB6lKqapOkw4DIC4lApV40kGQUFJTVJ4r61KSK+tYmU8XpAKcbVqTdshAALBx5Q492wlvuUSIWbgHZoosdgwB/QvWPgWYQYMGo+e1u5LYzrmn4eehlw4gAZz7jJxR9RpAvY7zU38K4qR3wrihLenQw88gjjzxi9LwABmpCx79XlLNbaR0p1z7rpvdCMuHZa4c17LXjGn6YCaiqS1Jdl6QuE+C9sC4K3B8+7Ne7FiRIRCJOUWRLFrxbFAQBoY+an7Uz5mcBlqMsRCQUVRaM6vzmItvGkNnDIKMgZLCArmeBbwPfw4K15oNb413X1JnOI4888ugMukoAZ018HYITeKOymNfWF/GFPtVt1oIbw5uTkkTg6VNaT9+4dKAT+LguKUXrSqU+LkO3uWktt3bEj2M7YACd27I44CXQN0CodoVd2s+Fp5sg/tnlJ5LwHhVqULlbRO8VdUG9ZuoLXTL//PPII48tAl2VB7yUTkaX1kfCv1f0ojpse7nC5qBqAtmrEHmxBTev6XYW/YEiOj+SL+BcnUaev5x1dbd09Laz5rFg1A1kCtIsHDkfzGRe37ugjFSQ6nGTfh555JEHdJ0GvAR4DxjS0QacwDtVhby8toQv96/clIUpj55Gb6yYQWcQAR+hynu9V3Z7h+849RY4FRaQF7h55JHHloeu0oAd8BeMPKHDyHjh8ZXlrG9DucI8NjuygUydgaJEAjz+y2/39P3kkUceefQoukoAFwLPAE92qjMCi2sKeX5N28oVthV5Yd4lKKfz8yVA6A3wo0te7un7ySOPPPLoUXSlAK4GFtJJhqTIW7nCtZnWyxW2+SbbS9KRR1PoCu5lAfZTNChL5H0MeeSRx6cbXSWAk/HnXqBTqo0T+LA2xaLVeS14C0MlnWfAUuAgkJ1BGHLZsJ6+pzzyyCOPHkNXCeAEkARdBtzR2cYUeGpVOSvqk3nBueWgKwSwB3YCjvNhKGA0l3nkkUcen0Z0pQaciPXMP2Bl5DoMAT6uS/L0qrJ89tCWgyq6ppKQAD93icR3NeYMHTrzxJ6+tzzyyCOPzY4u04BVKAQoyVS9DvypKxp9ZnUZy+pSnfbfOqFLSxd+SrEKqKPz1nwF+gITBQ7xqqj6vDk6jzzy+NShywSwKAUA1clSgAXAR51pUIDV6QRPrizvEDPWBjcpSlI0T8bROSyj6yozeeAzwCUicgyqASL8fOrgvCDOI488PjXoKgEcEJM0KIIXeRH4a1c0/NyaUpbWFODyzuAeg6AIuhx4m66LZ8v6g6fj3ASUHaLCQkAYcukwBs8a3tO3nUceeeTRrejKIKwCAKeKU42A+VjN1w5DgLXpgCdWlhP6vATuKWgIGrg64MUubtpjBB8nI8wT9DigHCdIBOf0+gWDrxje07efRx555NEt6CoBLGpVd6np401yOhYBd3a6YYGX1pbwXnVeC+4piAhECvBPjO2sK59EtibV54FpCL8HfgCUf3C+RzwMvfx4hs7Mm6bzyCOPTxa6zgeMpAD+fOKNoAKeELgO6BTprwCVmYDHV/Yi3UEtOEBJOM27gDuIdHVN/JO+BLxA182bxogwN8ahwCzgOoTjULb1mkSBITOHMfSyEzh61uk9PSR55JFHHp1Gl2nAxMXjASTIIAqiPE0X+IJF4NV1xbxdWdQhLVgEgnwUdIdxx/m3UxIkAakE/gyku/FyEcas9k1gBsLNgh8JfFZUnYqjT1TJkMtOZMjM4T09NHnkkUceHUZXVUPaAAvOuJkhlw8DlRC4FvghVku2QxCgJnT8e2U5u5bWknJ5Ybq5UZeJstu1+4DBwMF0TV5wU9C47QD4HLAfyBAVeRDbALyAaL0Ax0w9jrKSUm4849puvf+DjpiBCjQbTC8KzdUZFkU0xAdFPHvfqG7tZx55NIUxE2Zv8p0L7IWeWnFap9sfN2EuAL4Jrp7pk/MWq+bQlQJ4w9UnLcaNhT4tyB1Ap56yE3hjfTGvry/mgD7VnU5N2kqgAD/fDKk5XsyAsXDk9U3+/aZR1/O/U4dQUJRahbkW9sM01e5+Etk3ekfgROBHwL8xwpfHCwsLq6Io5KdXnEhhpNw4an6XXXjQ4dMRVdQ5c1SHIAElWPT2Ltimsj/QG5XiuK+VWM70cqxM57ugq5SklyjkwCMuBuDZB8/p5mHL4ezxswkCITI/vlmECsFnYEbF6c2e48Th1YbfeUEFLr5wxGbrd3dh7HlzAIikjW4pgXRpgAO2m/0qa3+xF0TK2nSSpFdmXXpqT99Se5DAttJehLDrXl7J/i8R/xtBGHWTjveJQVeNjhBHQWexcPR8hs4cDkgEXIMtnDt15iJ1kZUr3LOslqLAt3nl30pjtwRIJrwGKt1eSkJFfKQIQy4/kYVnzWuyNwWXJrPi9l6Ew4Fj6T4teGNkBXEfbC4drvCUwC3AIwmvlaHAkJnDceK4+azrO3yhQYdfjOBQiVARUO2HyCAJOEphEPBZjEwkRfNunBBjD3sfdc8D94M8liBcEhFw4OGxIH6o+wXxtYv/zpAf788t973NLslt+FG/A0jXhS36n65f9jID3Gf5IHqaRFWSAx88hqqCTqX2bzGoXPQaZVHAzdt9xLpE2OKx4oX0fmkyZ9/F2PFzWHPi3kSRwxUX0ctVIyKcWzGTiypG9vRttXwftgoGwLnAl4C3fajnY7n9nYba67mdIJOBbYE7ofc1th/Nozl0pQDe5H1Oa0DSRZCUF0nrzcC4zlzECbxdWcQr60o4uF8l2gYJrPF5wdYnhXcBuSZ0Uk/37yEyKH/G8Yfsm9QUFv72BobM/AXg64DLgX0xTXhzCWHImaeLgMOALys8BdwIPALUeo0YOnMYC0be0K6GDzz8Ypwo9l8IyI7A/yHyMyxKu7gdzSWA3vHnAGAo6JsRwR+Bm5zzb6gKg46YgeJ49sGzu23AfrPL9+B5Dvj1tjv9BkikNVwMXAGsHzt+NtOmbKoFn7zd/gAHwTdOAmp1zw8uF5H3n5zcdf06d8KVOCCMp1zgLOJ+SheYRFtC2cF7A+w7jD1HYM+ppZUkYD2v+onfnY3TDLBr4Pyp1FUXAFep6n9PP38kF1V0a5e7Cg74OnAU8BrKRV3cfhnwfUwAL+6eWM1PFrrVPnDHqOsYcvlwSCvAPOD/gD0702bamxa8d3kNpYnok6wF98Z855sLh+L1bWDR0JknsmDkvCYP0tpaMqVJCkL3tgpTgMuAgXS+UEN7kRXEhcC3MJ/0w8B1ov4pJfBH/WgQ/b71OW4Z1bogHnT4DDM3C6CUIzIYOBXYn66ZPglgH2A8cJyqXIm9E2t7aTkHH34JTz/UXUJYAP0M8Jv4iwhYCXIVooytuJJpFU2aUfcAfg1UirAQeL+rejR2wlw8SoQitpkqAtaw+fjqdo7vrS1S4l94uUodGUFPArIPqhDvfz1rwmyFrcbPmd0sh51qpWloo3Y393qwVaLbtyhewQs4lTeBjtsFsx0WeL+6gBfXluRr/HYttgN+0Nr6d8u5t5BUh4qizj0CTMJ8nj213W2sEf8Q+L1KMAHYqf9h+yMIQ1qpuDToyBkgoOYG/wLCTcAcTOvtjlm2B3AxRlazzzq3BpWIQUdO6+5xyi6OATBK0X1BaMET6ONPSPcIxhKB32KZEhO8ehf5zWZMaTwe/8LiGuY18bkBuBM0bNJj7JzkF6I8OopuXzRvHTkfUcFbGtACLI+0Uwi98MTKctamg61Rs92ScQC4ZGuhKbecOR8A8REpqv8MnI8FHfWkzSkriPsBv0a4DviuROLAfMPHX3z8JicNOmI6KGRSCspPgNsxH3N3R48EwI+BBaLydVUHOAYdeXF3j1MI1AJ7CPxWkJQInNtElOxmQF/gDOBIYAe0R/jaVU34ngT8oonPcJCLoTwTrzW/B6YBlwCXqOK/+K0demLs8vgEYLOEqIVaRSpRjEayBAvImkWjvOH2wgl8UFPAc2vK+NaAta0eL2hcDcnsi3k0i76gKSDT2oELR97A0JnDSGsJ/b++9o8rH+9dBUzAtLvN6RPeGNkH/Hlgpib0GoFrFKp9MuC4S0/g1t/eCGDCThWJQkmmE78ApmMCvK3wQDUm0NLkghGLgJI2tvFFjHTkFyiPJ4qTfOnI6Tz1wJjuGBvBmMwew6wFxyl6n8LtA1p/5E1i9Lmz8JGSSG36OqvA+iH7U/6HV5k+/hQAxk6c2/gpKTlTpQpohDBmgkUpixfq+9VTsLrA3twmcvmVWGhLx9NdpFUrh1Lq6qm2X94jjmXJriavP5Nj3B07YQ6C0PQm1i4zbfKmPu6xE+a0uDyFNYJLKjOmjeDscVfiIyFZEDXZcQ0FEWXaRV0bsT7mvNmgIBsF1LSH4mjMeVdR3HsxtZU70lQQTwDUebj0ExBt3xZsFgF8x6g7GJrj9L0D+Dnw1c606RWeXFnG/r2r6JcKW5wCki9H2FaUKJpCsmtNy1gw8gYGXzaclf/ujQr3CXyILU6HEqc69OC9REAvYKRaCtNFqrIqCAKOu/REXv/b51D1JEKIEokTMI2mdxvazQAvA08CTwDvAOvESjWiFqjVD8tfPhT4Bq3nwO8FOhsYEtakX+9mk6ZgWv5ucR/HCPrEClJLxo6fy7QpbQuAGjdxJqopQAkSgqoWAjvE967Ax8BHvW5+KYOYgCkMVlJrTLWBoklBiskJvyDClcRZEzbOSia1phDEZ/lKC8QCfLbB1q71wBIRqUJz16ioqOjQwEyb3PKiP2bCHNRkhGV8iKS9j8IJo3+FhoXU1q4zawppEpLsj827grifSxWtFKyf0yaP4KyKmRRE2awdYLcd4O0P+gDbYxzpIbAC5eNEeVS/18Q9GJucA3gkCd4q0A2IPwks5HiJJH0lXhg7YQ6rP05yzTW/7tSEOffcy/FBIr5lQVXLMR96SXxvi6HlNePciXNQFcBTu34HEFLxfOkfz5dlqnwUCVFB4Bg34UqmTt6q0rs6hM1mMkyvqYZVq0FkBXAVnWRTEoFldSkWrS7L67RdhxJBUqJtFwC3jJpvNGh2zksopwMzMZN0QM/Gvym2MB0HXAi6jarinKc+7IsTT5TgKMyk2LuVtjzGhT0c+O77azgFi7z+F/AS8Gb8eQELBpulyGAsKvQqYF0r7R8ITAbKUMtB7qbxcFhVq2vj3w8EOUO9cwBjx89ttZGzzr6aIEjFp9NbVU/CaoA/CjwUfx4RZSHCj1FSAHW+P6IKqgeK+VVvwAQqwDcFuUvgHoF7BY6XhKmEagJphOSu8UjDNZA7gZPUrA7URf27Y9wAm8gCgwT+KnAPqt9zzjFr1ixqatdmZ/q2CUmeD9zfuJ/YfZ1CXDVu7NQrKYySCEJdIgMwiLc/uAwjunkEeBCbR48g3E7ovvb6xHeyYz5Qld+IKTOPbnSdu1E5RYVSgL7bdsyykcUZZ0xEE6nsr71V9XTgrrhvDwKPCvIX7B1LNdXG7bffjld7kqIkgB+gurBR3x8BHhbhauDAjGYQgfEX/K7bnuWWgs2WJX1HxR0MvXwYamaHO4F/YL6fDkOBp1eV8YXeVQwozOQFcecRoO3flC0YNZ9hs35JFIWIyCrSXEqKf2JRpodhWmFPmaWz0+JHQAbV8eJYV5RYiarshgnfga20sR7bVMwh5jbfqbdZ0MQpixqZiwf9sAKpLSRKJ3ApnwaeAXkO9D7gIix1qzkcAzyKyJXqu814kE0ZvAn4GWaJ+qU4fz/wgALH3n47vLS82QaKS9KEoQDsClwaj22ARTF/iAmZHTAt+2iEq1W5QGwcwXK5v4Zph1nbdf/4O+LvHkYEMSKQ4+LrRFid8SXxMdtj8+sbInwG5QIgM2LEFObMGd/ugRkbm75bQX/g8Hgc7xBggB/DR3IJwDYIV8XPkbiftZgl5pvY3LlWAK2x56uQKgqTvwHGxPcDpsmuj+9xB4z05VrIaqD8D7api7A63dnx2A44BPi6wGfFrFF154xr0301/ax7DUDtGeyAvQP/i82femB1/PPhWHrTQppwLT730sfEmciFXnQMFnhXFs+V/2Lrw67AL4FDA4JTIh89eNGkT74GvFlpShacdQPDLz+FtNatA70Se2jtya3cAAKsqE/y1Kpyvr/Dqs15K59U1CAds0zccMZ1AAydORxNoShPIbyM5RwOxzS8FD3rHz4GkY8ThfXTMjVJSZakR2M+2JawGjjHwXwPPnaC8VwzebuL7qrY4PdBR1wC+AjhrygfYAvpAc1cKwGcjuq94tw7g46cwaIHRnf1GCQEKVF0NZZCdgMmEMcCzwqs2uPF5c2yao6dOAtvRVH6Y7nEP8SsWfOwAKWl8X0Mitv8EjBShBr1WiFOImARJrQHYoJ1IOaXnorNDwe83WhD/QSWQXEX8BLCerSBpvQCTHCfjvAo8GCfbVvbT22IFkhEgZwJR3P/hNgmwwO8tPpSFI+YxeMYTDhNj8e2Nh7fQ4H3QTOpZCH1YR0uUPGhOw3bmBViptx5mPa8Mh7HnbB4hiehwW36VHzc34DnEdbF47EXUIGl5Z2spqXeVbiNkFnTfvVk7MRZNt2hWGEKRrwDprHOAl6Nn9VBwCiMqW7TCwlkQkcy8CdhRCBgwvxqbENVED/DCzFegaki8trYCXOWinimTjqj3X3fWrDZecJqtYrA8j3uR7iP3G6xw1i0ppQv9q1kx+J0kxSVAiTyPuC2oJpOugYWjJzP4KsH46oLUbQG+IvAYwrfwzSZ/TFB7Nm8EXFZ8+vwqD75UqIokwaGtHJODTA+40uuT7pqEDbQdtuCRQ+ezYHfnm6RPiLPYAmjCzH/YFPYG/g5yiS6Z842Js25GzPr/px40UYSU1tPEXWAH46VjQS4RlXOEdG6Rgctxkzyt2KL6ini5D7MZL8KeBhkO9Da+PhlaS2/LyXrGxoQQNUj8JRXnhbnNu7YMswn/xfMhXBMfV3Ng9oWhp5G4yG2QfwKm7pLBKhVEzZvN9eARxF1AaLfjL96CSOqWRP//hHwasalSEVp0uk6EMGH8hVM8y0EXgd+BfLYRq/Fq3juIxQb9sADPI/IyTR+UGatXxa3dxfmF/6JF70nvZaO1ZHrVQNrS1E4GrOWADwocKLaRiuL14DnMFa6/TduRlVIBv6zwFnYu3+VoOMUqW902F+xzddCTKAfgzJbPuFcHpv99m4beRMuISDUAFfSSSo0AdakE/xnZXlcsrbpY/K1hNuESoVMZ5f9W359CwtGzUNQ6iJQWAVyEzAM04r+jQUtbW4fsQIlURicU1Bedz5KWSvHz1O4NumqAemwNvrsw2PAKYISIY9hmmdLloBjEXZAhQOP6BZfcHbU69Tykd/D1oLT0PBLLT1/VYfi+2ObKcGE7OUiWiciFAYrQQT1EFtA5mKbrX7AzyJfR0PYco43GEAKZE0geKZNHsG0ySOYesEp2ctGCKHic1HPuftYhAkAgH1ShcUdIQg4FHOXnLzR51cYeUnrKrUFTmTpeIuxICobM4BIKYjqUVVUBEEd9j5si2nMU4DHJI5bzI6BBCBJRYoUKVDbLoh4IJTGF8iq56IvYmZdgL2cUtbhfdyaElBNYppvERbHMF1haaRKAodzFlMBvAL8juY31T8Cdgc+AOYqUh/71Bs+mMb+dHz8d3AUev1kS+AeYcpO10QkChwI/0S5Ezihs22+sKaUg/pW8ZnSuk9LoYbuwHsF6WRdJtW5wI0sslSQgy8fRhRkSITJlSALBb1HzSf2v5gPsjebTyP24PYt376qz8o3C1q64kvApRKnZC3qZPGEZx8Yy0FHTCewC96MaRRfbubwvTGNdIF04wLkvSeZTLwYRX4WJoh3AEZjgqHJqNZ4odwv7iPAIzUZ/3ZRwm2QXjPmvDnZsX0Y0wB3AA4MXGE5OV9w6xAHKIIQBXXiooIBmKl1V6AfShFm4gUoRrQja9pjwBs0owEjLAOanyui4CVEeB4zye+NbbJmAM8LZAjE1qWkg8ijSH/MBQfwEsjfweTr1Em5aOypFRtGZo+dONe2raHSq7CStXVlAzBu8t2AfmJFQbJR98UikmyfQWDj22cHzI0Q95OnAFIOpsQ+2nETG3LIn8BcNo1S+RyYuT7r339DTOnqt/F4x1lYi+NfP4NSTpxd8ElFj2wvbh97o11ZSWO7puWdaU+AdZmAx1eWk+mYsSUPM2c9kk5liNIdTtFuErecdQO3n74AXESiphS1nfTdcVToLzCClmXYrOj2Oak+KCwdWE1BWX1zi6rHfLXvinoWPdg1fthnHhxDRjIAK+J7bm5ptEhRSHSTGRqwgJ4o8mCMXA/GX/8A2xi1hM+Qi914szjpSEcbvnfTc3mcS4G34p93oG2pXgCMPd9yY9UCtD8XRIWXCvIQcG/c50sxzXGv7C3RfouKAvN85E9KFaY2/vwyWZgYQdK/Lcnmg+J+zunZq16PBZc6jHb3bizY7UdAMQKaaTB87BKPB8CLTvxqUC6a1Hwq1NiJV1qH0x5gr7V1ZdOBB7DI6RswoT8FozxtGJIO13Kx0RxAboPzJqFU4oULJ+Vyrqfmfq7GtPmN0RvjBwA4UOHvCo8oPLzxhxz9bm86ER+0taDHakUF9RAlFQvWkduBTmVei8DLa0s4uG8le5bXbqIF58Vyi/DYYvEgGBdWd2DhmTcBcPwVJxBFSZCoDnhckCcV3Qtb/L+Pvazdkkes6hLeu1RQEFG2XRX16wuaOux1rO6wVUNqBfseW4EglFHG9mxHQMAdd/y0yWMTuVfuIUwz3L6ZZr+ImSc/6OoxyGL6lNMZN2Euiq7BgoYOwjSTMxHuiytSNDUZkuRoI9YAJJpy1tmZGYSsnzegjQQ8a9asY/oVN0PGQ8APMeGyB7bIP4mZKpdgGtKpwBc6Og6K1cYNM01zckorq8cfXIU5bpy8h20oRwM/wTTRn2EC+C/AeJy8E59Whvl+AaqjwKm05vyRBER1iHPfwYKY9sGCvJ6OP4vj30+On2VXoICcnFilCa+u5T2yNtNG1iQfYFHhzaESqyK2mKaF+ScKPSaAbxo9n8EzT0DERVj05I/pRLlCAapCx+Mry9mltG6joCvdGoOwFgPTQSvp3v2DgNQoPCbCatBmawJ3FW4605ioTr76ZKqq06gQAa9GQeLVIMwsROQHmN9pb7pYEKt3KVQCBIr715BcXE6mJrnxCP/d17klQZHnmWaCrvY9toLCNcU2enGoTYaQ91kCwKAjLgM8izaKln72gTHGPQ3vorxM8wJ4R8y0+MGXvzONJ+8b2y3PwuMRFVT9P8S56zDhcSDKMCynOWzytJwjtxdAuqpw06NsTBPkfKMZ2lgEYPxF11JWWACB7ItpuntgUbdjgEdRV4V4tnfwoecHdEIAZx/9RRUtp720lKakCYeEETj3jigj1KhQ/webx3sCg4FSMfP+mngcsvO6sM8ewrrXm1+jRo+fDT4N4vaIx2MfzLIwRlUfcOIqFaWqGEprOJKuE8BRo36Wlq/vR2V5ixknTa1VnlzMw4OIjIq/a35dU81IJy2jWwN6tFryLSNvZMjMYax3a18s9306Xa5QBF5dX8yblUXs16umQQtuKBW9dWE16AKQ1ggcugQCoIpuxilxza+vafh56GXDSGQyqGMpwu9Q7sIWr8EY606jUJOOQ70zYaCQLAwp7F1PuibZeHrUAQ+5Qo82E4LZe8QUil5LmQSyZWR7LCWmHFgL8pKS/lhwDDpiBpBg0YOjGnUCQGpBX8PStJpCCZYz/Eh7qP7ai+mTTzf6RHEemI3ldA7CNLkZmBay8duzDIuWLwD2SGot9IKvf/No/v3Y3wEYd97sbK93IGd+XEqLQZe5y5QVNnA6fB8TYPXABWquCySoBV/AMr9lVHyffoH5v8cZpWQIPO3xTzvczVgU9RHYs/46Zm1aikWDlwD7rn3N9wJdN278bKY2UR6y0dAchfngM1jazp/A6vGKCuVVBN516Wq3FssGKAf2qOy1uhikZvLk+UyYMBzYYGNSRkyIshEqMWvPHkA56j8CqWstWG6rU5k6gB6fvCKOct8HzH/SqXKFAtSGjsdXlLN7aR0pt9VXxEqaRtq+urZbIxbEJQOHzhyOeg/iPsgk9PJkKPdjkag/wF7ujj9UFYe6hjkvTinqW0vlstLGb/ti4EWARNS0BWz312LhIBRjJP4nYfM2AWRAXxPc7xBuQKmHkC98a2bD+c88OJKDjpgBOd9oc9gJFSLfvW7xaZNHMPriabj1pUsxoTsP076Pa+aUl7DShJ8Fvp2Rol2Bd7/5rR/wjW/+EBcAPrJoX1UrtGB4yolU+qajgpzGVbsrKiqoM5+yw/LHwbTGFwUIRAhJZW3gJRg1ZY/BSci48bNREbwDdQppJZAAFf0vZi7+BmZy3g0A1Y8QeQXbXH4R+DbInwHGjp8DocMXKOslQ5EGFmSdAuobNP11wLMAIoqoMzJtoZD28Zm3hiVYlPlA4ABU9gd9sipdybjzfocERgMcP9JvsoGPP94zK5WIPBv//fOKHCjwOB5wnmmxD3nMeRZELeIRpwhw0aTT29rPrRI9HuP9wdp3Y+py9xYmhDu18XECb1QW89r6onzq0VaIBSPns3DUjVbVwOrPvKrKOVihhw/pxJxVJFDN+SAVIVWSwSU2kOnvg64CePKh8zZp48AjZmQXupQoEzBz4P7Y4prANglfBGahnONjNTpIZBo+sfCNr9WiSXZb55D2UIN2FK4yrh0h/BXjihaMVamEDd5JxRMuxfI2wQKgzlDFQsoDj+JRJ4jqAVhsh8O4oW/zqrHio4CmMe0KYEfQEtAGOsn4otmQ/CzHttUQ9pI94HvkzM89ojS9s+YYHCEqBBKBCwXnXOPiEY37Zf5wkVrgtvj+ioGJwBdVjPmCpMd5pXeUoNALSe+IVm0wHkXEGw/BNWYSORKzYHQVKjHmQux6ejZIX0HwQWgUk3Z3X8B8z9meFJBYbe5ze+B3YpuG/jFD13aIUaCMnTCHMRPmIC5EXASi+EiIPgUBtT0ugB+teDQuR+LB0jNe7Gyb9ZHw+Ipe1ISuwfzsPhUGjU8OFoycj0v5LBNPvZNwAZbI/yYdnbdegjivxaCQKAxJpKLGS+RritQ214QmLTBZlKMxUo3mrEgFwG+d6LkY0cOJG32GYWbJllaZAd6T6HgaSduR1UJMY+dSrMhEY6pIwCxWjoRiVIjZnM1TRJiJMTb1wgTDMdiGeh9sk3G5RvoMClVrLJ/X8sMbcngPAE5F2BMzsfYTs3b8O/57Oca29FmxTcG2CCdiVKJZs6eLE2W7f8AaYWDpE4QkE6KMQjgZy3ctjz+D4n4XYj7NZxvG0gL9/hz/+gXgFpCR8VgMxFKtjlAYFYrfPrAwpiexcSmJ290PC3AagBGqXAoN+e2Boq6jLgzJTbxbMQIVgJ+AXgd8N+7fXth8vinuw8fxccVoSnKxevoYFqkNZs1agLmYPoOVpeyPmah/DPxCHIWfhjLLPS6AwSgqvVfE/CLX0Em6QifwdlUhL6/L5eR/Gh7mJw03jriRhaPmozgiTSC4x7AgnPfpwNxVZJMIXJfwJApDNLdovybx0U0hyEQ4JIFFt7ZWcrA3VmDheqzmbOPPPEw7bCkqWMhqRJ2HxNdyNNtiXFvegsMuJ/ceNpwzddJpqH39LnAa8B9MUJ8C3C9Go/gwxop0IKb1TAFmSSAqArNnn0HCHkWIRQfXY0J0Mso/sAjxb8d9+mvcHlhk8X2q3IvRIf4e8y1mhVgfUQrbEW+ZJYJp7whnn5nLjqwIO2HP8+q4v/fGn79hG6064AqF57NjrZYPfQ7wh3is98KivR/E0pkexfzFM8hptX+L2wXT/v+u8Pf4mvMwn+3t8d/LUQo3mspuo3+bxdQpDelVH2H8zc/F5/0P8CdRHo37eD3mZhhPrt57IT4OLbEhzsTz4HosfuAwjPXqEeAhsX8fxXzak2meKe4ThS1CAIPpJfE8uYOY97QzyHjhiRXlVGaCrTD+Ko/GuGXU9ahExnWg8gS2IFXR3oWziagqESVINuz3Mthiw6IHm6OcVBQtIevLaxukhc9mgIItzIuAF0Arm9pfTJt8Wi62WbgJ03xeA15RbTAV40ggTkB5GtuInI9pdglMC94FcxfcAvxUVS4EakCZGpN1aHbLo9yBLdyvYylGZZgwiilRdRkm3Odh/sj+mIaYwli2BmOL9n+BJdpMRZ4mUIX5sl9WI49oKyrj817BNPjG39+ECamiuI+fj+/lIazQwKUSb2qcRNkRWCwWQ3AKJkQ/wLTlneKxWIKZ+5cCCLISE/TXYPEKveNrFcffHYeZtl/BNqqN8+wU2zi9EX9ajUg3K3GAoE/Fbc/GrFD1mObqMerL47CN5X+x2IaVouJEhaJc/eAVwBnxWNyLvWv9sFiCneNjnsZyvNtO1rIVo8eDsLK4ZeQNHDNuMEUDClZg5BwH0faXaRM4gfdrCnlxbQlf6/+peJafaNx61k0MvnwYKooqd4twBKYRtcdasumGUwDXII0y5Ph7m4Tm2ulatpKm0YUCWp5A9DsoTmF9c0ri1MkjGDtxDqq6FjgFpQSIVGVt7pjTGHf+XMJ0SKIgsZiEm0TGX4mwHbYo1wDLFf1IkLTEKum0yadjVnu4aNJpFmwEdUEUXBoF0a3ADggOWIPn/QbrpfCGqv5GRHZC6I8SonzsEvqhj8QrugzlAQSvSKtlB+I9xtOKficm2VrfFjN/zDH9NPCduJ31zmWnlK6c9vjp48d+dfblwACEcmyfka0QVZVtJ1t3eOzEOSbgzErwe5BbQQdiJvwktmlaBaxApb7hSsK7Hh3hkJ0QtkGJUD5W+BAhAl2C8rgp2XHUud1fiPlfC4GMtDLXs/NhzISrWOe2odyvfCPy/iznZAdBtkUIUFYLLFWoXVMykN5VH52PuQXqRSQUoKLiNEZX/B5nQY3VmKvxT8B2CH2BJEodNg6rMoGuTXrX4Fz+JGOL0YABirZpyBC5EzNHdAqhhydWluu6TELzPuCtH7ecdQPOO8QqNt0J1LavhVblWaupTgKIUk2OMq87sY6uqx6VxjS9lbRScMOpMP2u0wEqYxrGFSJswE869YLTuGTGWahXSEfE7b6EmU6fxrSvtKgnDFyTxe6nTRmBAN55xTS8J1GeQHmN+NnW+Uz2qaWBt1GexDT5perFx4+rFuFjTMNqXavLtbc8Pq+2TVsdswzUI3yM8LHEhSQe/Ns8UBj31TnZcXgV5T9xX98AqhIkEGSDcZg2aQRTJ48AJ2hCbLxNu3w8HscX4nGpT9SlCFNpahLpbFcywDvxNZ5BWCImfAHq4vtaLtlnnbO5rI2f6SramFEwffIpXHnBcagqTsQLsgR4Jr72mwq1QejoW/khwDqEZQhraPQuzaj4FdMmjyAIlJ12D8E2aW+jPI3yOGZBeRtYm4pM+DY1Zz5p2GI0YICFo+YzZOYJCG4dVqjh67TuZ2sWTuCDmgJeXFtSHQglbI3ZwHlsgDBVhwtTYIv9R1ggSFflmyVpjSrRRagP0tgO/ofxOc1BMUHS3t2fYNrJXyzTuHMyuL0L2UWxmXj6862ngEy/sHNpIlOnbP5FtqML+/TJzd/rM8880/H+XHBah8/dnJg+pfMpQRdWfLLTitqLLUoAGwJi/tsHUO7DzIwdhgd5YmV5plcyrBHRDgvzPLYM3Hr6QoZeNhygSoW1dO2mKqCVDZ/m8j3+ipnSTmzmUI/5xBa2sw9Zw+vHovKGom2iw8wjjzy2PmxxAnjhyHkMvewEVKQG5EosGrJ3R9sTYFltqnxFfXIzZFPmsRnRAWasZg7PzYxWA6MWPTA2ZreiCotg/Rir5jWQHG3mB1gxh8vpZDCJ0FJAWB6fJpxbcV0cuJUzqkjsRWyNRjOPLRNbnAAGCAtSuHQI8E8xTWNYZ9pTCMJPQVL3pwWNGEbb+1A3MVWrF3zYEArhiDd7Bx8+g6cfaroKkroIogARVqGch7AAi3jtg/lZnxcnr2lM+VQb1vDqoxU9PWwAjLzsMoqXJ4lSGm88ckMoTqip8ey7R4pf//rXPd3VNqOiYhYVb+3JmN3ewkeKBMKMLZRBqaJiHpYWfl27z60MK0E1LugRJ8tJtFX41UadPYvCEof3uRlXt9O2FHywvFtN8OeedzmIEDlHFGchXnLBlrNZ2SIF8G2nXcuQmcOIc8d+BxxNrsZlHpsZQ2bFVtYomy2reO+45bfzNntffnL1T6BGAcpA+tAeLVi0SQEc1gdxwChgFYhaxLP3j2PQoKuhz7osg8zL8SfXrhrVxO59dm22MtLmxNlnX0yiqAhWQ5QEVFB1iHhxCB6v6qGoUHhvaYZxE+Y2pAxtybhgxjXUrK9n7K5vgwqBpUcxdsKcLTKIpyaq4lUmsR99231u4FKgGgj6fxj3+BoRNw+rZrVFI1XsskHNpdhGtbJg8bK1CgyvmMf8ihM703yTGDdhdkz44hCFhHoyQcDo8+cyYwvxu2+RAhiIqexARJ5Sr50uV5hHxzBk5nDwioSAIxVEmg4DAfEMmTmMjHjuOOumzdafosq+aBCCVUralnYEYInohtFMAlE6IKpPNFYEPwsEXlqOfFq0qG0a4rNtOqp7Mer8K0j6IObsFSei+wCHivh9gH4eDUGWY7m4Tyi8LmwY9bylonpNOkuvsj22UV8N+neQuvPOm82FnQwS62oIQgGFCHIIJkRb20AK8BTwjAkTdcAQrMThR6j+hTakE7UV48ab0AKHxOQMU6d0TmMcN3EOqqCiRSAz1ApsPIPIKQLLB/rq7hpsAqcSRhwMHAw8ccmkU54dPeHK7rleB7DFCuBbzpzP4JnDjHrWEsx/RC5ZO4/NgMHTfg3UI0pSA44DvhMm5F2UP6uPnpMgoTV+LcfNPJ5bR3a/EP7N7FNZn65B1kVor+BQjHyg7SHCohGoz9JRCpCpSxBlNsjG2wXbpW+WKlSbA6lY+AJ9xOlILHCsOaahd4Chiv6np/vdFriEgEgK1clYBacakF8At22pXMIZY84cArTVzj8JaBxmHW30b6cxduIcNPBoKIADry42C3Uqf3Pk+bNja4tHkJ9i7sSPsAyCVyPnJjrvdcyE2S1GmXcEqkIYBXtgFJh7A8+OO2/OjwLvu63GdnuxReUBb4yEGL+7/0BewiJO89iMKDzJ6vYqfBVjKzoK+BXC9S5IjAa27y39cDiGTjqZIXOO77a+DK8YztpMNepAewV7Y2QI7VocBPUiOY1ZgXRlCt1wod4JC6jiS4dftDmGuVsxdsLsrLe8BGMQm4AJ33cwPt6pWLDYfRhhRC2bJ8e566AUYgss2KZsVwWCxJaa+7/BspvB2KOea+bzEvZcuhUClPTPWpb0TByXKH6gSucy/Aq9Q1URkb2A84D3gOOxXOfTAu+PyEYiVFTc3vELNY9tyNWZ3xkzf28x2GI1YICbzrqGwZcPw1kxs3lYucLP9nS/Pi1I3/Sz7I9fx0j2s2bJbTFKuW8rzAf5m5am15FxHDvv/0iuL2bhmTd2WT8GX3Y8aYF4S14EnIq9VO1bHUQ9oiEqCQCNhNo1hahuwBU+EOPdfb0uUdSu5rdEWElAwNL5ssGMfwHGRqpvBiJeVPBokQi7ATuiW08hdFVFEtF6omAOxvD0IXCnAKmCVjk5tgSsBn6hyus0rRAJ2YpR3ajQe1WqlgXOGdf6cOBDRedKJy8ax2oXgY7DcvZ/DWTpZG8DKoBXQLprk/EyFvF2OBbQ+073jWL7sUULYICytQXU9MoQ4t9yyPXYjn3LtC19wmAvjyZB9mLDMc8KvgMw2rn/jSOBH06uLV0HMHTmMELxJDXg5pHzO9yH4y//BQ8vWcKhO+4ASoEIp2EVUzqi3qi4KK3eFSKQqU2SrizYuFBHABymTm9N+MxWX1A6rgaWRPkxRhryEXAB8LoTCMKQMOWQyNVi/MGviDTNAjhu8hx8JoEEGTQCvBW7cSIUJIV06LnoglyoxtiJczcaffAqZKrKKChbZw9QBGfkJptcb9qkDQNlRlfMBsA1qo+8/Ta9+XD5GkJXf0vCF9wH1INUK4KGmz6+s8dehaqSSHqy9ylxyTz1Eeo90y88E2k0KSZOvhqRgHS6Hq/GHSlxeYpaVlDk+zBt8lkdfUQeWC1CqxSa7cG5E2bjIgs6ajwXEkkhlBCXVi6afBbnTrQxjTRbeKyhslRI/I5ln2MctLfRlRTxgBi7t2YvBEyfNCLbRDFW1ephhD/GBz0A+gtsw1u8cf/HTryyof3GSEgJYVhp7GEWIwTOE6pQ6DJMqRjZuGsgrEc4W5VeKGvFNc2Udt75c6mrDiFIkkx5m/9xLScfQSKwzd7UmIxkzMS5qGSZ8dT6gpXYcAT4RrznLWGLF8DXVFzD0JknEhcWXICRfn+hp/v16YEUYvy+Ta0PETaHvgEMAnkO22U+GuAXqwbq1QK5nCulYJsUS/75Mvf/7v4Wrzj40uEQWDRrpBGH7LgDwPYIIzDy/SQd9E2J+Ex8rtSsLCKsb5LS+XDxshvw1qAjZrDowdHtusaWhHiQUpLLInhDLdgK5zwXTj2r4diTT766yTYqKuZSG4FPK0II9Q4SvhBbrENEqurS3hbrCXOorSvgiot/BeFGa504gsDhytYhkFQjPalx+LTPeCMcETGtvYl+BNl0MfWoenwUsmz5Oupq1pEqKgN0tXktI0SEism/BeDYY49lj70Pi8ciyjbhYrN8EqNrrBZxSuAYFwucMRPmkEhCOh0CGcTEbvacWs1IbVGwDdn79qFnxtQzOvKYBGB6K1Hbozfe0DSB8edfSSbyeMAHAfH+ohR7T2vT9b7OuYCMekaPn006fkSBKD4hPvAbvFcmWaIIREgGnihSfATiTEIpAQTZCh4UYcUfKoFo/MQ5ZEwwrQJ+L9ZcoSJ9wWcKMsV3pJOW0yziqA2X5a7s6+IeWMEqFUGcI/RVEDhQzc6/Og1dbcIpCV/EuRPmNjC5eedsgxhFGYGVKCRdKg4rMpw74UoiPJFXkkUBQRARRZLCNgUC1CYLXF0UehyBPWcH4hVRCFNOEhnN3ncoaHWE99k5oVHE9IvObPZ5bfECGGDByHn8/LLhRMJSsXJfc9g8ZPifasRaUIEIpbQs8CKscMbXsGjDJSHBv7ESY8+jfOx9VVT7MfTfa3uGGJNVXG80u9Tm7MAq8cWdh0gGiHA4RnbxeXJMUR2CiGbE+UxYl0xVfVySq/6zIXYFjkG5WBx88ehZPPf3Di2sreKgIy5BCIB0Q8RLSIqAiGcfPLsrL5VddQZitXaX4gNGjr6GmTNOBuCaa5qOCaqLPIIQipOE+kEE+r+i8gWEbYFq9f4N4C6FewWtKyqso6Liduqi5WA+t9Pjf+enXPBifRT+UGGowG6oTo2ixD0kOB3z0a0We79XTjj/KiZfcAoAYybNRjMK0BeRERBs44LgLY+/urCkTx3qjwaORshAcC3mVwVg972/ZfHDGiHidgW+J44vA7vGc3s9qu8C/xGrALV23IQ5KBBlQGGgwA8UPURgN4RilJUS6CvAPSCPgdYHScfZ46/gkinNL7jdifEVc6nLhCSsQEQpcLSzur17YQJluXOyCLi9NFXwQk06QyJQgF7gRiQ922IlJAH6CDIBYR1B4IB3QtzVOK0Tp1/A3BmVgs7BSi2eAPxAoBDlNOCVTPxuqVmuvq7ID4D9BLYBqU0na98B/gFyN8oyIWDchCuZOvlUcAV2D6qnAjsJ3IPqvcC+qB4HfEmEbUBXieMJ4OZazbwZ4BqEsDNrRQkipwI7I7ydiTK/i/vLuRPnEmmEWCeTiHwpiuR7wH4ibI+5BJZHoX8TuDNQ97AXr0aHJzsDRybS/ivArmLzu9rj3sbiKe4CqiSRYMyYq5k+vel3a6sQwLDBOvkHrPD013u6T590SLbaqbY5WC/CJu2uWLm+/0NYCryIBZS8jZVXW4OVMwstKjm+jm2qCsiWKPPuIIRDgD3j7yM6GZWJqBcX1Vev6JVKVxa05Mw4EeGPqrzjMnVdPrYHHTUDjRTFo3icvYtJkPoEZvoedMQM1CV59v6RHb+QvTi1mO/rUGAPgZMFmaJouqCwntET55Ig4qJJm24yxo2fk3VFFCTUjwDOxoR4GvNNFmMWkMEC14GMB9bV+wY3cilWbm8n4NX6KPwycDFWrB7MslGPsg8WxZzBsrfurG1cMyLT8KC+jAXzpIA5KtTHhs+vYYJesfJ//wXTQqwoESkRNwwrYr93ruGGpeUQ4Mj43LUqFkUr6BGCTo6vK3H/IszffKT1WW8Bzlfl4wQBFRUVVFRUtPtRjT5/zibfCZAIHIpuYlBojIqKedSG1SZ8hV1RpgHH2JyiCtuAfRELXhxSm8mMe/CNL9x65F7PZZ/Rr8kFK4GVQmycnLtIYL6idfFxZ2GFJ/6OCeOT4+7WZZ9tvJ/eHuF8zHKZfea15DbsQ4EnFB3viR4JJMk5k66CTER8zGDM4lmHrQGXArtvdPtHAv8jyGkR/l+1Wt/4b0XY5uBzWJGQeUDdmTOuIlofZTu5IyLnYqU1GydoZ+fG0UAvL/oIoE5lV8x/fVB8XB1msi8hfhew0pTngK5xBc3XPtlqBPCCUfP5zdyfsj5dvBIj5ziYTpQrzKOtyHo62oWsUE0Be2AC9Bhsoq6NK6VUGd1og09GsBesHItc7Bf/rnF7XZVyIRqxfP0HZV49vVq4tX2AMxTOFggHHTmDRQ90jSn6y4dfRCaS7ALVD/ixR47CXv6PgHuwwutV4jMcdPhUnnloXIeupVEGFyQ9tiD8KL7e2YpuD1yJ+Becl8jjGHveHAiUaTGL1OgxvwfSJD2ScZwGXBQ/pxswd9BKrD7vkPgzAliVCOSCyDd4kU2pN3wLE3SFWCDOx1hFH7CN9WBswfyhSHR3YqMQ3HRCJBXq0di8WgfcJg2FhRvmXM53ef4c8KCqgYiMxOoWFwHLMcHxTywIqhz4CjY/lyAgZoY5AisgvxNWaekm4AFMgOyJCaivYcKrHDgVYW191C7OIAGCmuKMFNYlXNMHRPHcb34fXBdWZ+fTAJQ5wPcwStTZWGW5ENgXC548CLjsyL2eXwryL9BKrLbygPi8vTEK1duwzXKA1RHOSrY6bAOmmHD7ZXzcc/EzzeYlb4NZM46Jn8/f4nmzFAvq/DEmmL8GXOckOF69/3dRZT3pwkLsGpot43gIJiALsbTU5+O590NMFnwemCbIT4qlcPnYiivNsW3YJG2ruDLKMtDuGLd3dPynF7H37wVss7UD8E3ggUgiH8+19Sir4zl7D7a5TWMWnJOwDcEvgbe8Z1rgml9kthoBDLA2XZydgndh5bqO7Ok+fQrQ2diQxotoAaY9bUdOqjeendroHKUL8xwb98clojn16wt2RWjNrvxLgWcl8jdqwtFV/uAMCeIaubsBV2CLXuPV9ThsoRoNrIyDtjsEl0jFvgT5B+hEYApmLvsl8D18cD9wB/BPnFTiYeyEuUybfBqJohp8FJARDsJ4r1PATFTPRSRnFlD+ZaZffgX8Koz0T9hCZrebjeK1hbgGOAP0NkGqVckuak9ii+pXgUNUgx2BxWMuvBJXHaJAKmQgxg2fPf65Fm9+dR30KkREvofVwS3CAs3OwEX/wAcN8yskdVNApjBTV1+XKkyh6HbxWO2ECexTvvPC+3+674Bd7AThHyj3Yi6x72HC4UmFK5y065XpBcworkk2xRnugFWhMhlY1nIzgkoG0cTJcX9WAKd4z10uN7MWoTyPcAdmlj4NeBpkPTC9lFKqqNoOE8BrFb1QkPebuFSEEsV9HxKP6SiBJ1BC9RKVRVVUpkpOjZ85mNJ0Lo3y69Xr38XJq9jGblfgfISfpgsL1saLgmpuDfgSZkE7MemDhzMuDhtDbsS02sMwK8URwEIGFsAHzVuuYhbWJJ5xmPBV4EbQiSKyeIMgROVqxZTlmEpztQgnxfOisbr9H2xj+SdskzPYCfNVm392W3Qe8Ma4deR8JBCwh3gV7a4Hm0e74AEvXS0IG2u0EbYzz36y33VXAmcA/KOwV+316uUarGZtSygFpmrgfpSNTRl0xAwOPGJahy7+xSOnM+jIGSZ81Rdi0cg/YNP3MIVpV79FYzqiDiIXSaxeVX6H5WD+E9uxb4eZD2+3jx6l3hwPYyfMxUcBYqbfn2Mbp1eAmYjUicdKjXmyJu5rsGCb7bHF0FYskTS597QImBOqvxpkLbE5VxJJVHU1pk2AbUy+BuDWh2gqa+jSr2FpiIotctWBb2Fq9i4A0VJM0PTCNLNzgIfxLlIUl/T4CAIyClqbTDVUl/whtugDXJf2hX+6Pxa+USYkWVYKpsldgGl9DjhBYIBvXyH5IowZanATn58BP1OkrFUrlCiiiZ0xky7AwvdXFdzlhPg9jkcNeYlcha5Dic25irKOdRbxlEMAVr5x2uQRTJ20CSNW9sGMBR5WqFXIEKivTJXsGs8bgOdBLwLWucARhSGoIE5C0KswzTjbn29vdI1sfyLgYtCHQqsfTaBJsHd4DiYIE8AhQQHwQSuiwVahg7HNLphCNxpksY8UVYXQQUEIVn88bZ1R4tFcQsxStBGWYLXKwUh9WiSP2qo0YAANfbY82/0CD2IvSh7dALFA5DosqnFrT/0KgLeAabWri9fX++iVQud+R86s2hy2B37nVPqq6AJRyTgvDDpsBr445Ll7zm31wgcfcYkFe2SrLnkBJ9/BTHAtYQii12NF2juMaZNHMHb8HGISknuwXfpRWF79oZgp77vAlyTQKQqzJTYba1K3JStQ4SGnfKBqC3ODCSODapKlmPm8H/AVvJ+Dc1Gcz5M99EPg9kQcXDA1jvode/6V2bSfuzE/7rbADxX+QMqFEkWIBM5rdBTm03wbuB9AN6X3bgQBcyUcHH/xoPf6ULZL05uoRRyn3CRRPSpuYDlwR8rVNYwlwPjzr7ITVJ9D5DFyHAV7A8uPvf127vhpmzjAqzFT5mo2nYcCrJUGrudWX8EDMYFaDdy10471SHWjYFWFqFAjl+YFTKD0x0zpr7Z9Nm2Cx826Yv2bOnkQ4yY+DaaNfiY+5s8QfCBSj68r4OJpZ9lYT5gDSC1mgfkhJtAPwbs/4ZoQbML9FtUlTJt8GmPPm5UNVHkJ0/h3BD7j0xSKSF2L+yAL5fwu5vYJMVfDckHQRMj0C85q8rTTT59FcS8aUqBEHYqWYnN2W2xDlfVBFNFKJb+tTgAvHHUDQy7/BaivxrTgb2EBA3l0MWL3Wp0iK9i6BbDDtJTJIC8V9qum0Nxtv8eEy1GtnL8dMEdUvgLMfuakfV8ZdP1/cfUJDjpiBqpCUdSLNPUUiqUnVAX1cX6px6uPX1YCFfbFMRTTVFqbt9tiu+hOCWCAaVNGMOb8ubg6j6bcauBWhT+JLdqnAD/FFqNJAh8I3K65PgyMm/m6F26Ka+DlljeTp6l4nAC2ERekdFML1XuYhrBBoYRpF5zKmPFzAF4T4V/A/wJfE1vA34ojmHcitxG4V8PoPQnaZMA7gFxgzWPOSToMM1wytZnANlu1+2AmWoDFYv2mrk8umGbKBacwtmIORJLBNjT/h1lM9gb+WXV0aVsfzXrgIvX+DR9tuplQIKMOESWVanW5/iy2QYmAUa6WX+pGQ+Qs2H4gtiENMGtDZ/CioLUemD75NJA52dClL2DyJQ08Z854x7RpOS1avSLmH30OE6DbAfsQ+EJVqdtowakUoQrFoqSBaReewdiJcwCq0Ya5llCV1ieGJ4Gwb/zbx5hLA49vVviefPLVlPQ2LqLIexeIHKhWGOOr2Manbzz+2etnA0ubxVYngAG8z+AkAORh0L9gZrU8uhqRoElCPK9gptKtEQ4LFppUkOx/X31mBfXrCxEcil+FRdTuzqaRlRujBAu2+e6g6//7Jyzf+WVgDaK+NrEWMNUjiziEMuv3/rIK38N8VDu0se+tvsDtwfS4AszY8bM5ZP0Y/tFrRhrzWz0HvAFMxITIKQr3YsKhFzlyhkHxpzlkJUjU0PsNkWFj4s/siaEQJLUeY+n6Mbbx+BZmtQCLLt0Ni+j9iyQCbaOlNyt8I2I/qksVtjjgQHGcowywRr0t7jNHjdrkbuKl9uP43h3xZmX3aW+359GIOEdBYUGTfyxL2L6gpq75MGgfKi4h2UpehZgfuCVkXT2ddfesUxFcZH0ThakrAsYOiHo1GqV1AFMnb5ieNf3C02MtmMr4s1089glpOj+wOWKudt+HihYI0j/+dXUcGMr0FspY9h2YyZrxiwPnRpKz1tRiVpnnsbmwKzZ3W8VWKYBvHXUTg2cOR9B6YBbmN2jrotYxbM36X0dRug5qe4Gx2KzGFrOtiR0qwPx0k4iCO+tZAcAtI2/gwMOn4UTwuGcE/S3mw2xL+OouwEjiKEc1IfwaJuRr4vEpxLTbHVRlP0wr2hnbHbcHa7BI1i7FtCmnMw04t0KIQo+I1ANXYpusr2Da3/aYAG5sQp6FuX1a0jAc8FHkqHdNLInNvUZBgWZn1qOYxr8P8D1Fb1LV0In7LvY8nybWVvqWFbFuXatFm7K9EGKfZbK2vrWDfaPzEg1V7zfpdLamMqlGt1YDEK1t/75pyoSWazO0RMSx0biuxDi/P6T1les5OgdVsJzbGKf1rcN4Vhq6FgCcN/FSLpz024bjKirmUmeRygE5WRSJ4tu54HZgdZbGQjthNQuhouIRKioOa/IMVdi96CPeqd3uFIxCM4EFBF+h8BKia13k0up0KObaaRVbVRBWYyTjzdCCs+Y/g0XYdSfzejqq3ToKX3clipftarNO9TmsGEZuz79lIy7pwvPAmYi7kyAChIUjbwDg2YfGxgcqtSuTf8XyQ9vDgVyOmW9PwPzIVwM3Yqkq12HRzaOxAJvdab/wBSMfeIP2BfW0GRdVnBabgpV05Zo1WJAV2MKSXRDXkoti/hhbcP7awufPmFbdro3atAtGgEDxkmApliIE8FVBdndGnnFI/N1fgEpVZcyYX7al6VUQ19eLza2+INUs61esTFWTi9YdiFi62nkTc3m6qopKgwDOUrVmMEsCUWbz8gRJQiA3fx1mFr+Tlp/VX+niwhsqjrIgAcS7XbMAbQcQ+g2zRmt8wxTZAYsdAPhAnNRvhrW2vlEftwV2RqHev9LsCQK8U7vdLljOcwJ4DIv8f0hs7NNqu842v7BbpQYMcOPIeQyZOYyhlw8HE8DfwJLMuxoK/FdDJeimhXBLxbUVl1k9YAgVvUIsXeFkcnV4t8QBCTBL8F9RZiH6njHDKQtH3bDBgc88OIZBR86gaJsMidp1C8LCXpXAJVhgSnvRWFPsCjwEXIhIujMC+NyJVxoNhcZ0FAiFwYoGoohxE68EhFRZ7wS5SjHZqHQUlolpUttghPazgCqlderEsW2gTtwYNTtFYEL+V5g591DMxLczJizuBTbm724JL2DWm35YoNmVil/Vd1tPU4FSqoDqGnHyHEZc8RksiOvOUOHMc6ZyxcXjGDdxrinGov3JRe5+TEzz2RyrWDfjNczn2hc4VNAXMi5JwqeZNrnljLsxE2ZvbN8Vac8oZ8cPzQbUPYkFcBYCR3kf3SbOReeeP4eLLhjBhIuuIZPOZHN1j8BcHQDPqGrUvLW5a+BEIlV9GTg2Hq/vetWnAxHGTZzN1OZN0buSK+X5N+BjV5AirKrBpRoYckuxTVCr2SNbrQAGKC0uoLI6jQgrsVD4HYH9uvgy72M7nTZVzu5CbBEK94fr3mP78l0QqNFM5kpJJRcBv8E0kmK2HEGcnfDPAtfg9e+I1Jcl96Qq8w4LRl7f5EmLHhjNoCMvJlPUC1F3J/ilwGRssd5c2r7HAn0y2E76Piy38UNRJXId16bEAR5RKBeR9aqqdVF/872JNqq6IAdh5mcwf9ZHAC4TLddkcB8WzPRV4FgR5qEwdvzceITUqizHM3Zd1XpKi0ra3skY0yaNyPoEF2H1bw+Ln0O2k/cJ+hbA1DbXjtXXQJ7AzOtfAn4j6DRFot1eXG7lGjeuMyLOYxHZQ8hV3/q3wKrCglLGWsBYtpDDUExQg5nnO1Jtp4E7uNWDWsbTGAPYAcAvFbkv4cPXwXHuxDl4EcTrJi/rtMkjjIM7wBM2hDEUEzNXjZ1ggVVuAxblpjF90mnZ+3gGi04+GPiBc8HhKPd7b+2FtRlQRYXPSS5d6X3gvmxViO5EHEDwdyxFbQBwkhP5h3r+iQhjJs62LBC/yUYgRS4uIwUQpeuQpDnqRbRYVY5ufKmW+uEQiCPl0nQcyoYJyZsF1/z6GsQp3siansdelJe78BIRcLUk3JsI3HxOyyX2zFrbZQQSIUjU03L40YpHWTjyBgRBkgkF/oPoaRijzoNYUExAz5ims/4lj6VSXIhyIvAXROoVJZlY2azwzWLRA+eAerxmAJ4F+TnwW2JzYjfCY4vUOZgWcBjwfVG9kLgGrDrhuQc6zgkdRR6vWq7oXFWdgW2ctsU0k0Js8TkGY0LaHlsHrgdZFxChyQBgPqbZFQFTVTkToxhMaIDEjPnF2Ob3gP/8cWaWaKT9sPMqyeVSHoZp3rXAnxXxErRxQ+IEkGpMa1+FKRxjFbkI5LOYeTRh4yC7A18W4t2OcD9m7gYj/LkE2F1V3dTJBwGUi3AyRi6RAN41BirJONcuvSYJfF6FAzHyhqY++wFJackSYuP2IeYKyWDMUL+P+16GE0cgEl+vL5ZnvS3AOaOvQJwQZETJBb31xahky+J5UkQbawM7My0vx1i4ajHrw2UIRwOFqUBR1QTCl2Pe789ia+ZVferdqx2dOu2BonjVZzFWNzALy+8RhsXjkkJJYpr5l8lFxX+EuWUA/gfYJ0gncRbB3l9VzsXcThAzibbUj0R9nyoKV5SCFUheT46vsz14FjP1bHYsPOsGBs88MTuq/0QYggUgfI9cJGNHUAVchegcjby2xRoTipIkESr+Xiy1paPpURngbi9urWwJZm+BBcznp1f8nJRP4s1HdjdeH0ZkEMJ3MRfALtjLCt2nGWf9u4q9CC9iJsuHFP1IRCgIhHSkDf7etuDZB8dywLcvIiEOj64RwsuVxN0YIcKxWCBVR/y4TWENpuX9AbhHVJZqo1VHncOpZ02yiLe6pgjEXhgNZRlmvXgP+BCjetweWwALsU30FQi3gBJpAEQoif8KOgZbUHcCLgN+BfpfCakCKRQrzPA54B/fGX7+EHK1o7PPrPG/zUMbDrkPC6DLmvv+jfmWieqb1BU2vUbGgxOc6kPeyQSM2aovMBr0ZyK8ClIJlIPuC6xU07hXoFQD48mZ3ocDX3POPTVu4jO18Zh+BdOC3gdGBklZlKn3hOkaWoJu2M9+wPXSvHLpMK32R5Lz8TYxng0/3oD5us/AKBT/ALzgI11MpKHaHNgFc7OcCcwXiWOOrYnHyAVcjkQ5FKhDeDidSU1NJBv4HZt9puqyxmu5TVV3xWoM74cRgDyejmQJQn+Mzz/LK34lMHdNgaeDArgtc6zhb04cikYoM7DCC4Ox9+D3wGui8i6Wsb9t3PerBUbHlcT+gmVEfBG4wyejx2L9YxC28XkK468uIXbrjDnvCqZfuGmRjkTR+mKMeJy/iTA87sgB8YlFmATPMqRkGYzSmJ9tafzA5iksSfVQfM4tI+cx5PJhqFNE3UuoDkfkEEyrOABz8hfTckqHxPe2CttQ/BHhIZA0QGZNFa1BUDweQW5Q9COsCPqBmJZRTM58ke1H4/GsxaIXXwLuBr3Tqd8Mxpi24/YzbwZgyGXDqV5dRUmfkhrgMZfRf/mEDEQYhO0WB2E7yl6Y0MrOncb8wK0PpyGuvNpgZVmN7dKfAP4lyKserTIHrJ0y74x5Hbq/Fx42Uo0DD78ElQKE6C2cTMbrtVhaweHx/e2IbVTbMuE9tplbgWnp/8ZYd16W2JcaBR4UnntgTHc9umUY0cB3475/Lv5ksR6b878X3K2qVgtu2uQRjJ0wC4cnEvdXp7oCiwA/FFuUGrt7Imz+LsfWjKwAVkyjrY3HocVnb9ecg8CbaibCwfEY/kFE12TqAy6ZflajMxrej7q4/brstadddDpjx8/BCx6NrkaCxVgRgYMxIbRLo4ZqsY1JcUOzytuY4D0T24TtgS3SWSzHfPWXB8JTYcaCdy+Zfk6LDyPlQ3CJGmwNDcltKpuCa+Jv1Vhg3Pp4bBqb72uMclRew4TEfpggboxazJ9eC4KkYHqFmY4VnhS4EBOaA8gVvXk/GbiYgZIQ2/yWxOO9AaZOPh2rJqVplGkIb2M84Z9nw/SoGsxXfLXgblV8LcDUKSMYO2Fudu5Uxf2tpHkrvI/Hoqk51nj+VWb/9v5b77LLHp9Bbc6OwOb/cGxjsn/8yZ6/CqhVUUElDUzCNqzHsOF7sBQbu3uwYMxdyAaXNbOMJxacdiNDZg5HhAzKnxHujge+P7bIFJILs4+wRbAaI9VfnsGtSaoniSPqQVfgwrNuYPCME7LkaDXAvaD3ghRhgqAYtBXbkITAOkHWaLZKj8LCNhaUv3XkTQyZeSJqC8A92ALSN34IvckJ4awmFZKrKrMeWAW6yvphK0BVessLOl44ysZj8OUn4aI0Gohippm7fUnybled6YNtevbCFvrPYJrTNtimLknObJ0NXsqmBfhG41KLLXJLMC3jBWwHulRFqs06oBSEAWEQcfOotj2n1vDsQ2byHXT4dAsSEfkIuAWV2xAdgG0u9o7vbwCmVTTwJWKL0vq4729ifsEPMEHY4Kqpl4gEjufu7zbBm01GXqyiI0XlEiwie08sMjXCFo03gDdEZXVW/Zg66bSYgvAMxk2YQ2C+lccRnkXZC1t0dsGE7UpMeL0LvO+qpTYq1azFshJb4MqAdSB1rXXZBSm8z4SoXoBtHDzCm4qQSG64BnufjH3Z3Ag8jM2fBtfBtCkjGDt+NuC8wj0OHlPr+1hsgz6fXB706/houTgHKtnVbGkEYwIz7R6ACeBscYKXQF8HqQ89IMKMKS0HpgnKLusXQ+/dZmHFDloPLRFqgDUKeCUMTADMxTTTjxoODLMrnNQKXKdmxt8XS+kagM29D+Nn9Y4iy0SF+tKo0cUIFa4QSwf7KrZ2LRfhX9v0L9DlazJg2QU/isdhMSjObbhOTZ3csCFIY7zm92FC7XPYmrgScxe+AqzUuBypZErjaasAdWLumV5AtWqOR3ojrEb4JUoxsFbidyw2KqwDORULjFqvZr1j4cJLGGMbPYC1Hr3MIbfG83qfuI9VWDzEm/F4Ze0zH2LuzmsxBassng/P4PXNmKRiKLbWfSBO8M1kyyXABMzQy4fje9cjawsy2GLRpvzDlHoi5xECbj7z+rac0m24ZbT5aE+4bDjbrVWW9BGwRbxdnNGKIisT0Cdiwdnt06YWxtHZzmfwLuWxibay7S3YZlgl4paz2m5C7Qnccta1DT8PuXQotbI7RVXvg8gazMz6cuT8H1M+SEZoOfYy98EmbDE2QbMbkizfai22wVsft7FaIip9ilAaedad94QOSuoDrh9zXbfc36KHTDAedOTFuFSKqK7eY0J0GfCUogQJRCMJnDeSckWJEt4/e9/o6MAjZmzKLRjzCzzTBUUd2oKy0oC1VSHOrrw0/vyjqWOjIELUMX3SiA2YqqZOHsGEirnUZjyJQOqwjVCzLief3ECmhLQzLiMK63AuQBuvQ/G4vf36hqnaIg1BRdl72wTTppzOuRPmUJWB4iTrVflAhN2wRfMaVX1Bsi6mOD106uTTOe+8q8i4CGdC/S1y/tEN+xA4fF2aGTHFYmvIuCQpu/a7bTqhESeFscM2HZswdao9szHj5+BVcE5XYM/6H822LTTosG+/NoDd91mOaEMw47MNXVCoqm3YO63HAr4aNdLEuMdC2OptuJVYffBHNr09s13leMsbrFketC00mWm0qfkoYPPvpaZOmj55BBUVFdRF/QmM5flD7PNAc0PlBMwjKTXAv+JPDq7hms+3od9bkH0zj08UTpr5a67d7Wp+/o75530nrCOSNV6HRsy/cFTPbvS+fPQsMnWVuKAAFSvm47x5FRQlCjxOQXB49V1SQSmPzmP0+LnElYoOx0oT7o9ZKX4D8kjgIy68sEt87nnk0SbkBXAeeeTxiceIEddR0q8avLNFT30h4k7FCrzfKMpwFXRaK7nNeeTRldiq84DzyCOPPNqCVIFHvAOLXD0Ace9icQkAKyJFXV4dyWMzIy+A88gjj088kgXpbKjfYcB0zPNZjBFGzHcOwnSrvNJ55NGl+H/Lhano4GEbKAAAAABJRU5ErkJggg==",l0=`
@page { size: A4 portrait; margin: 0 }
* { box-sizing: border-box }
body {
  margin: 0; color: #000; background: #eee;
  font: 7pt/1.14 "Microsoft Sans Serif", Arial, sans-serif;
  -webkit-print-color-adjust: exact; print-color-adjust: exact;
}
.page {
  display: flex; flex-direction: column; position: relative;
  width: 20.64cm; height: 29.34cm; margin: 0.18cm auto; padding: 0.09cm;
  background: #fff; border: 1pt solid #000;
}
header {
  display: grid; grid-template-columns: 1fr 2fr 1fr; align-items: center;
  min-height: 1.16cm; background: #f2f2f2; padding: 0 0.16cm;
}
header img { width: 4cm; height: auto; display: block }
h1 { text-align: center; font: bold 9pt/1.15 Arial, sans-serif; margin: 0 }
.notice { color: #f00; display: block }
.environment { font-size: 6pt }
.municipio {
  font-size: 8pt; overflow-wrap: anywhere; overflow: hidden;
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;
}
.identification {
  display: grid; grid-template-columns: 3fr 1fr; min-height: 2.84cm;
  border-top: 0.5pt solid #000;
}
.identification-fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)) }
.identification .label { font-size: 7pt; text-transform: uppercase }
.consulta { align-self: start; text-align: center; margin: 0.025cm 0.14cm 0; font-size: 6pt }
.consulta svg { display: block; margin: 0 auto; position: relative; left: 0.13cm }
section.block, .receipt { border-top: 0.5pt solid #000 }
.row { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); min-height: 0.64cm }
.field, .block-title { padding: 0.055cm 0.16cm; min-width: 0 }
[data-span="2"] { grid-column: span 2 }
[data-span="3"] { grid-column: span 3 }
.label { font: bold 6pt/1.1 Arial, sans-serif }
.value { white-space: nowrap; overflow: hidden; text-overflow: ellipsis }
.block-title {
  margin: 0; font: bold 7pt/1.1 Arial, sans-serif; text-transform: uppercase;
}
.block-title, .highlight { background: #f2f2f2 }
.compact { min-height: 0.32cm }
.service-code { padding: 0.03cm 0.16cm }
.service-description { padding: 0.055cm 0.16cm; min-height: 2.55cm }
.long-text {
  white-space: pre-line; overflow-wrap: anywhere; overflow: hidden;
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 8;
}
.complement { flex: 1; min-height: 0; display: flex; flex-direction: column }
.complement .field { padding-top: 0.12cm }
.complement-text { -webkit-line-clamp: 10 }
.approx { margin-top: 0.12cm }
.receipt { flex: none; border: 0.5pt solid #000 }
.receipt .field + .field { border-left: 0.5pt solid #000 }
.watermark {
  position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none;
  font: 50pt Arial, sans-serif; color: #a6a6a6;
}
.watermark span { transform: rotate(-40deg) }
@media print { body { background: #fff } .page { margin: 0.18cm auto 0 } }
`;function M(a,e,o=1,r=!1){return`<div class="field${r?" highlight":""}" data-span="${o}"><div class="label">${h(a)}</div><div class="value">${h(e===""?"-":e??"")}</div></div>`}var j=(...a)=>`<div class="row">${a.join("")}</div>`,Ta=a=>`<h2 class="block-title">${h(a)}</h2>`,ga=(...a)=>`<section class="block">${a.join("")}</section>`,re=a=>`<section class="block compact">${Ta(a)}</section>`,ea=(a,e)=>Object.hasOwn(e,a)?e[a]:a,ke=a=>{let{date:e,time:o}=y(a);return[e,o].filter(Boolean).join(" ")},aa=a=>a?`${ma(a)}%`:"";function d0(a){let{ide:e,chave:o,serv:r}=a,t=r.cTribNac.startsWith("99")?"":ne(e.cLocEmi,e.xLocEmi,e.UFEmi),i=ea(e.ambGer,{1:"Prefeitura",2:"Sistema Nacional da NFS-e"}),n=ea(e.tpAmb,{1:"Produ\xE7\xE3o",2:"Homologa\xE7\xE3o"}),l=`https://www.nfse.gov.br/ConsultaPublica/?tpc=1&chave=${o}`;return`<header>
  <img alt="NFS-e" src="${n0}">
  <h1>DANFSe v2.0<br>Documento Auxiliar da NFS-e${e.tpAmb==="2"?'<span class="notice">NFS-e SEM VALIDADE JUR\xCDDICA</span>':""}</h1>
  <div class="environment">${t?`<div class="municipio">Munic\xEDpio: ${h(t)}</div>`:""}
  <div>Ambiente Gerador: ${h(i||"-")}</div><div>Tipo de Ambiente: ${h(n||"-")}</div></div>
</header>
<div class="identification"><div class="identification-fields">
  ${M("Chave de Acesso da NFS-e",o,3)}
  ${M("N\xFAmero da NFS-e",e.nNFSe)}
  ${M("Compet\xEAncia da NFS-e",ke(e.dCompet))}
  ${M("Data e Hora da Emiss\xE3o da NFS-e",ke(e.dhProc))}
  ${M("N\xFAmero da DPS",e.nDPS)}
  ${M("S\xE9rie da DPS",e.serie)}
  ${M("Data e Hora da Emiss\xE3o da DPS",ke(e.dhEmi))}
  ${M("Emitente da NFS-e",ea(e.tpEmit,{1:"Prestador",2:"Tomador",3:"Intermedi\xE1rio"}),1,!0)}
  ${M("Situa\xE7\xE3o da NFS-e",ea(e.cStat,{100:"NFS-e Gerada",102:"NFS-e de Decis\xE3o Judicial ou Administrativa",103:"NFS-e Avulsa",107:"NFS-e MEI"}))}
  ${M("Finalidade",ea(e.finNFSe,{0:"NFS-e regular",1:"NFS-e de cr\xE9dito",2:"NFS-e de d\xE9bito"}))}
</div><div class="consulta">
  ${$e(l,{sizeCm:1.9,label:"Consulta p\xFAblica da NFS-e"})}
  A autenticidade desta NFS-e pode ser verificada<br>pela leitura deste c\xF3digo QR ou pela consulta da<br>chave de acesso no portal nacional da NFS-e
</div></div>`}function Pe(a,e,o=!1){let{end:r}=e,t=zo(e.CNPJ)||Ye(e.CPF)||e.NIF;return[j(Ta(a),M("CNPJ / CPF / NIF",t),o?"<div></div>":M("Indicador Municipal (Inscri\xE7\xE3o)",e.IM),M("Telefone",r.cPais?e.fone:se(e.fone))),j(M("Nome / Nome Empresarial",e.xNome,2),M("Munic\xEDpio / Sigla UF",r.xCidade?Ma(r.xCidade,r.xEstProvReg,r.cPais):ne(r.cMun,"",r.UF)),M("C\xF3digo IBGE / CEP",r.cEndPost||Ma(r.cMun,r.CEP.replace(/^(\d{2})(\d{3})(\d{3})$/,"$1.$2-$3")))),j(M("Endere\xE7o",[r.xLgr,r.nro,r.xCpl,r.xBairro].filter(Boolean).join(", "),2),M("E-mail",e.email,2))]}function u0(a){let{prest:e,toma:o,dest:r,interm:t,regTrib:i}=a;return ga(...Pe("Prestador / Fornecedor",e),j(M("Simples Nacional na Data de Compet\xEAncia",ea(i.opSimpNac,{1:"N\xE3o Optante",2:"Optante \u2013 Microempreendedor Individual (MEI)",3:"Optante \u2013 Microempresa ou Empresa de Pequeno Porte (ME/EPP)",4:"Optante Pendente"}),2),M("Regime de Apura\xE7\xE3o Tribut\xE1ria pelo SN",ea(i.regApTribSN,{1:"Regime de apura\xE7\xE3o dos tributos federais e municipal pelo Simples Nacional",2:"Tributos federais pelo Simples Nacional e ISSQN fora do Simples Nacional",3:"Tributos federais e municipal fora do Simples Nacional"}),2)))+(o?ga(...Pe("Tomador / Adquirente",o)):re("Tomador/Adquirente da opera\xE7\xE3o n\xE3o identificado na NFS-e"))+f0(a,r)+(t?ga(...Pe("Intermedi\xE1rio da Opera\xE7\xE3o",t)):re("Intermedi\xE1rio da opera\xE7\xE3o n\xE3o identificado na NFS-e"))}function f0(a,e){return a.indDest==="0"&&a.toma?re("O destinat\xE1rio \xE9 o pr\xF3prio tomador/adquirente da opera\xE7\xE3o"):e?ga(...Pe("Destinat\xE1rio da Opera\xE7\xE3o",e,!0)):re("Destinat\xE1rio da opera\xE7\xE3o n\xE3o identificado na NFS-e")}function m0({serv:a}){let e=ne(a.cLocPrestacao,a.xLocPrestacao);return ga(j(Ta("Servi\xE7o Prestado"),M("C\xF3digo de Tributa\xE7\xE3o Nacional / Municipal",Se(a.cTribNac.replace(/^(\d{2})(\d{2})(\d{2})$/,"$1.$2.$3"),a.cTribMun)),M("C\xF3digo da NBS",a.cNBS.replace(/^(\d)(\d{4})(\d{2})(\d{2})$/,"$1.$2.$3.$4")),M("Local da Presta\xE7\xE3o / Sigla UF / Pa\xEDs",Ma(e,a.cPaisPrestacao||(/^[1-5]\d{6}$/.test(a.cLocPrestacao)?"BR":"")))),`<div class="service-code value">${h(a.xTribMun||a.xTribNac||"-")}</div>
    <div class="service-description"><div class="label">Descri\xE7\xE3o do Servi\xE7o</div><div class="long-text">${h(a.xDescServ||"-")}</div></div>`)}function p0({issqn:a,regTrib:e,ibsCbs:o,totals:r}){if(a.tribISSQN==="4"||!a.tribISSQN)return re("Tributa\xE7\xE3o Municipal (ISSQN) - Opera\xE7\xE3o n\xE3o sujeita ao ISSQN");let t=a.vAjusteBCISSQN||a.vCalcAjusteBCISSQN?oe(a.vAjusteBCISSQN,a.vCalcAjusteBCISSQN):a.vDR?O(a.vDR):oe(a.vCalcDR,o.vCalcReeRepRes);return ga(j(Ta("Tributa\xE7\xE3o Municipal (ISSQN)"),M("Tipo de Tributa\xE7\xE3o do ISSQN",ea(a.tribISSQN,{1:"Opera\xE7\xE3o Tribut\xE1vel",2:"Imunidade",3:"Exporta\xE7\xE3o de Servi\xE7o"})),M("Munic\xEDpio / Sigla UF / Pa\xEDs da Incid\xEAncia do ISSQN",Ma(ne(a.cLocIncid,a.xLocIncid),a.cPaisResult||a.cLocIncid&&"BR"),2)),j(M("Regime Especial de Tributa\xE7\xE3o do ISSQN",ea(e.regEspTrib,{0:"Nenhum",1:"Ato Cooperado (Cooperativa)",2:"Estimativa",3:"Microempresa Municipal",4:"Not\xE1rio ou Registrador",5:"Profissional Aut\xF4nomo",6:"Sociedade de Profissionais",9:"Outros"})),M("Tipo de Imunidade do ISSQN",ea(a.tpImunidade,{0:"Tipo n\xE3o informado na nota de origem",1:"Patrim\xF4nio, renda ou servi\xE7os, uns dos outros",2:"Templos de qualquer culto",3:"Patrim\xF4nio, renda ou servi\xE7os das entidades do art. 150, VI, c, da CF",4:"Livros, jornais, peri\xF3dicos e o papel destinado a sua impress\xE3o",5:"Fonogramas e videofonogramas musicais produzidos no Brasil"})),M("Suspens\xE3o da Exigibilidade do ISSQN",ea(a.tpSusp,{1:"Exigibilidade Suspensa por Decis\xE3o Judicial",2:"Exigibilidade Suspensa por Processo Administrativo"})),M("N\xFAmero Processo Suspens\xE3o",a.nProcesso)),j(M("Benef\xEDcio Municipal",ea(a.tpBM,{1:"Isen\xE7\xE3o",2:"Redu\xE7\xE3o Percentual da Base de C\xE1lculo",3:"Redu\xE7\xE3o em Valor da Base de C\xE1lculo",4:"Al\xEDquota Diferenciada"})),M("C\xE1lculo do BM",O(a.vCalcBM||a.vRedBCBM)),M("Total Dedu\xE7\xF5es/Redu\xE7\xF5es",t),M("Desconto Incondicionado",O(r.vDescIncond))),j(M("BC ISSQN",O(a.vBC)),M("Al\xEDquota Aplicada",aa(a.pAliqAplic)),M("Reten\xE7\xE3o do ISSQN",ea(a.tpRetISSQN,{1:"N\xE3o Retido",2:"Retido pelo Tomador",3:"Retido pelo Intermedi\xE1rio"})),M("ISSQN Apurado",O(a.vISSQN))))}function c0({federal:a,ide:e}){let o=a.tpRetPisCofins==="1";return ga(j(Ta("Tributa\xE7\xE3o Federal (Exceto CBS)"),M("IRRF",O(a.vRetIRRF)),M("Contribui\xE7\xE3o Previdenci\xE1ria \u2013 Retida",O(a.vRetCP)),M("Contribui\xE7\xF5es Sociais \u2013 Retidas",o?oe(a.vRetCSLL,a.vPis,a.vCofins):O(a.vRetCSLL))),e.dCompet&&e.dCompet<"2027-01-01"?j(M("PIS \u2013 D\xE9bito Apura\xE7\xE3o Pr\xF3pria",O(o?"0":a.vPis)),M("COFINS \u2013 D\xE9bito Apura\xE7\xE3o Pr\xF3pria",O(o?"0":a.vCofins)),M("Descri\xE7\xE3o Contrib. Sociais \u2013 Retidas",ea(a.tpRetPisCofins,{0:"PIS/COFINS/CSLL N\xE3o Retidos",1:"PIS/COFINS Retidos",2:"PIS/COFINS N\xE3o Retidos",3:"PIS/COFINS/CSLL Retidos",4:"PIS/COFINS Retidos, CSLL N\xE3o Retido",5:"PIS Retido, COFINS/CSLL N\xE3o Retidos",6:"COFINS Retido, PIS/CSLL N\xE3o Retidos",7:"PIS N\xE3o Retido, COFINS/CSLL Retidos",8:"PIS/COFINS N\xE3o Retidos, CSLL Retido",9:"COFINS N\xE3o Retido, PIS/CSLL Retidos"}),2)):"")}function x0({ibsCbs:a,totals:e,issqn:o,federal:r,ide:t}){let i=t.dCompet&&t.dCompet<"2027-01-01";return ga(j(Ta("Tributa\xE7\xE3o IBS / CBS"),M("CST / cClassTrib",Se(a.CST,a.cClassTrib)),M("Indicador de Opera\xE7\xE3o / C\xF3digo IBGE Incid\xEAncia / Munic\xEDpio Incid\xEAncia / Sigla UF",Ma(a.cIndOp,a.cLocalidadeIncid,ne(a.cLocalidadeIncid,a.xLocalidadeIncid)),2)),j(M("Exclus\xF5es e Redu\xE7\xF5es da Base de C\xE1lculo",a.vBC?oe(e.vDescIncond,a.vCalcAjusteBCIBSCBS||a.vCalcAjusteBCLocImoveis||a.vCalcReeRepRes,o.vISSQN,i?r.vPis:"",i?r.vCofins:"",s0(a.vAjusteBCIBSCBSComExt)):""),M("Base de C\xE1lculo Ap\xF3s Exclus\xF5es e Redu\xE7\xF5es",O(a.vBC)),M("Red. Al\xEDquota IBS / Red. Al\xEDquota CBS",Se(aa(a.pRedAliqUF),aa(a.pRedAliqMun),aa(a.pRedAliqCBS))),M("Al\xEDquota \u2013 IBS UF / IBS Mun",Se(aa(a.pIBSUF),aa(a.pIBSMun)))),j(M("Al\xEDq. Efetiva Municipal \u2013 IBS",aa(a.pAliqEfetMun)),M("Valor Apurado Municipal \u2013 IBS",O(a.vIBSMun)),M("Al\xEDq. Efetiva Estadual \u2013 IBS",aa(a.pAliqEfetUF)),M("Valor Apurado Estadual \u2013 IBS",O(a.vIBSUF))),j(M("Valor Total Apurado \u2013 IBS",O(a.vIBSTot)),M("Al\xEDquota \u2013 CBS",aa(a.pCBS)),M("Al\xEDquota Efetiva \u2013 CBS",aa(a.pAliqEfetCBS)),M("Valor Total Apurado \u2013 CBS",O(a.vCBS))))}function C0({totals:a,ibsCbs:e}){return ga(j(Ta("Valor Total da NFS-e"),M("Valor da Opera\xE7\xE3o / Servi\xE7o",O(a.vServ)),M("Desconto Incondicionado",O(a.vDescIncond)),M("Desconto Condicionado",O(a.vDescCond))),j(M("Total das Reten\xE7\xF5es (ISSQN / Federais)",O(a.vTotalRet)),M("Valor L\xEDquido da NFS-e",O(a.vLiq)),M("Total do IBS/CBS",oe(e.vIBSTot,e.vCBS)),M("Valor L\xEDquido da NFS-e + IBS/CBS",O(e.vTotNF),1,!0)))}function g0({complement:a}){let e=[["Inf. Cont.",a.xInfComp],["NFS-e Subst.",a.chSubstda],["Doc. Ref.",a.docRef],["Cod. Obra",a.cObra],["Insc. Imob.",a.inscImobFisc],["Cod. Evt.",a.idAtvEvt],["Doc. Tec.",a.idDocTec],["N\xFAm. Ped.",a.xPed],["Item Ped.",a.xItemPed.filter(Boolean).join(", ")],["Inf. A. T. Mun.",a.xOutInf]].filter(([,r])=>r).map(([r,t])=>`${r}: ${t}`).join(" | "),o=[["Federais",O(a.vTotTribFed)||aa(a.pTotTribFed)],["Estaduais",O(a.vTotTribEst)||aa(a.pTotTribEst)],["Municipais",O(a.vTotTribMun)||aa(a.pTotTribMun)]].map(([r,t])=>`${r}: ${t||"-"}`);return a.pTotTribSN&&o.push(`Simples Nacional: ${aa(a.pTotTribSN)}`),`<section class="block complement">${Ta("Informa\xE7\xF5es Complementares")}<div class="field">
  <div class="long-text complement-text">${h(e||"-")}</div>
  <div class="approx">Totais Aproximados dos Tributos cfe. Lei n\xBA 12.741/2012: ${h(o.join("; "))}</div>
</div></section>`}function h0(a,e){let o=e.title??`DANFSe ${a.chave}`,r=e.nfse?.situacao,t=r==="cancelada"?"CANCELADA":r==="substituida"?"SUBSTITU\xCDDA":"",i=e.nfse?.canhoto?`<section class="receipt">${j(M("Data Cientifica\xE7\xE3o",null),M("Identifica\xE7\xE3o e Assinatura",null),M("N\xBA NFS-e / Chave NFS-e",Ma(a.ide.nNFSe,a.chave),2))}</section>`:"";return`<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>${h(o)}</title><style>${l0}</style></head>
<body><section class="page">
${d0(a)}
${u0(a)}
${m0(a)}
${p0(a)}
${c0(a)}
${x0(a)}
${C0(a)}
${g0(a)}
${i}
${t?`<div class="watermark"><span>${t}</span></div>`:""}
</section></body></html>`}var Ba=.27,S0=.55,P0=()=>Math.floor((ya.quadro.h-ya.headerH)/Ba),tr=()=>K.end+yo+ve,ir=()=>Jo-tr(),b0=()=>Math.floor((ir()-ya.headerH)/Ba),v0=()=>Math.floor((Ja.info.h-.3)/Ba);function A0(a){let e=P0(),o=b0(),r=v0(),t=a.infLines.length>r,i=t?a.infLines.slice(0,r-1):a.infLines,n=t?a.infLines.slice(r-1):[],l=[],d=0,u=C=>{let x=a.itemLines.slice(d,d+C);return d+=x.length,x};for(l.push({folha:1,lines:u(e),infLines:[]});d<a.itemLines.length;)l.push({folha:l.length+1,lines:u(o),infLines:[]});let f=Math.ceil(S0/Ba);for(;n.length>0;){let C=l[l.length-1],x=o-C.lines.length-f;if(C.folha===1||x<2){l.push({folha:l.length+1,lines:[],infLines:[]});continue}C.infLines=n.slice(0,x),n=n.slice(x),n.length>0&&l.push({folha:l.length+1,lines:[],infLines:[]})}return{pages:l,firstInfLines:i,infContinues:t,itemsCapacityFirst:e,itemsCapacityNext:o}}var M0={0:"0 - Remetente",1:"1 - Destinat\xE1rio",2:"2 - Terceiros",3:"3 - Pr\xF3prio Rem.",4:"4 - Pr\xF3prio Dest.",9:"9 - Sem transporte"},B0=a=>[a.xLgr,a.nro].filter(Boolean).join(", ")+(a.xCpl?` - ${a.xCpl}`:"");function F0(a,e){let o=a.dest,r=o?.ender,t=y(a.ide.dhSaiEnt);return[Fa(ta.title,"Destinat\xE1rio / Remetente",e),p(ta.nome,"Nome / Raz\xE3o social",o?.xNome??"",e),p(ta.cnpj,"CNPJ / CPF",o?V(o.doc):"",e,{bold:!0}),p(ta.emissao,"Data da emiss\xE3o",y(a.ide.dhEmi).date,e),p(ta.endereco,"Endere\xE7o",r?B0(r):"",e),p(ta.bairro,"Bairro / Distrito",r?.xBairro??"",e),p(ta.cep,"CEP",r?ie(r.CEP):"",e),p(ta.saida,"Data da entrada / sa\xEDda",t.date,e,{bold:!0}),p(ta.municipio,"Munic\xEDpio",r?.xMun??"",e),p(ta.fone,"Fone / Fax",r?.fone?se(r.fone):"",e),p(ta.uf,"UF",r?.UF??"",e),p(ta.ie,"Inscri\xE7\xE3o estadual",o?.IE??"",e),p(ta.hora,"Hora da entrada / sa\xEDda",t.time,e,{bold:!0})].join("")}function T0(a,e){let o=[],r=a.cobr.fat;r&&o.push(`Fatura ${r.nFat}: original ${N(r.vOrig)}`+(Number(r.vDesc)>0?`, desconto ${N(r.vDesc)}`:"")+`, l\xEDquido ${N(r.vLiq)}`);for(let u of a.cobr.duplicatas)o.push(`Dup. ${u.nDup} - ${y(u.dVenc).date} - ${N(u.vDup)}`);let t=Da(ze.box.w),i=["",""],n=[],l=0;o.forEach((u,f)=>{if(n.length)return void n.push(u);let C=i[l]?"   |   ":"";Ha(i[l]+C+u,6,!1,e.font)<=t?i[l]+=C+u:l===0&&f>0?(l=1,i[1]=u):n.push(u)});let d=i.filter(Boolean).map(h).join("<br>");return{html:Fa(ze.title,"Fatura / Duplicatas",e)+S(ze.box,"f",`<div class="l">Fatura</div><div class="v" style="font-size:6pt;line-height:1.2">${d}</div>`,e),overflow:n}}function I0(a,e){let o=a.total,r={align:"right"};return[Fa(la.title,"C\xE1lculo do imposto",e),p(la.bcIcms,"Base de c\xE1lculo do ICMS",L(o.vBC),e,r),p(la.icms,"Valor do ICMS",L(o.vICMS),e,r),p(la.bcSt,"Base de c\xE1lculo do ICMS ST",L(o.vBCST),e,r),p(la.st,"Valor do ICMS substitui\xE7\xE3o",L(o.vST),e,r),p(la.produtos,"Valor total dos produtos",L(o.vProd),e,r),p(la.frete,"Valor do frete",L(o.vFrete),e,r),p(la.seguro,"Valor do seguro",L(o.vSeg),e,r),p(la.desconto,"Desconto",L(o.vDesc),e,r),p(la.outras,"Outras despesas acess\xF3rias",L(o.vOutro),e,r),p(la.ipi,"Valor do IPI",L(o.vIPI),e,r),p(la.total,"Valor total da nota",L(o.vNF),e,{...r,bold:!0})].join("")}var Ge=a=>[...new Set(a.filter(Boolean))].join(", "),Ve=a=>a.reduce((e,o)=>e+(Number(o)||0),0);function w0(a,e){let o=a.transp,r=o.transporta,t=o.volumes,i=t.length?Ve(t.map(l=>l.qVol)):0,n=l=>l.some(d=>d!=="");return[Fa(H.title,"Transportador / Volumes transportados",e),p(H.nome,"Nome / Raz\xE3o social",r.xNome,e),p(H.frete,"Frete por conta",M0[o.modFrete]??o.modFrete,e),p(H.antt,"C\xF3digo ANTT",o.veic.RNTC,e),p(H.placa,"Placa do ve\xEDculo",o.veic.placa,e),p(H.ufVeic,"UF",o.veic.UF,e),p(H.doc,"CNPJ / CPF",r.doc?V(r.doc):"",e),p(H.endereco,"Endere\xE7o",r.xEnder,e),p(H.municipio,"Munic\xEDpio",r.xMun,e),p(H.uf,"UF",r.UF,e),p(H.ie,"Inscri\xE7\xE3o estadual",r.IE,e),p(H.qtd,"Quantidade",n(t.map(l=>l.qVol))?yr(String(i)):"",e),p(H.especie,"Esp\xE9cie",Ge(t.map(l=>l.esp)),e),p(H.marca,"Marca",Ge(t.map(l=>l.marca)),e),p(H.numeracao,"Numera\xE7\xE3o",Ge(t.map(l=>l.nVol)),e),p(H.pesoB,"Peso bruto",n(t.map(l=>l.pesoB))?ma(String(Ve(t.map(l=>l.pesoB))),3):"",e,{align:"right"}),p(H.pesoL,"Peso l\xEDquido",n(t.map(l=>l.pesoL))?ma(String(Ve(t.map(l=>l.pesoL))),3):"",e,{align:"right"})].join("")}function R0(a,e){let o=a.total.issqn,r=t=>t===""?"":L(t);return[Fa($a.title,"C\xE1lculo do ISSQN",e),p($a.im,"Inscri\xE7\xE3o municipal",a.emit.IM,e),p($a.servicos,"Valor total dos servi\xE7os",r(o.vServ),e,{align:"right"}),p($a.bc,"Base de c\xE1lculo do ISSQN",r(o.vBC),e,{align:"right"}),p($a.iss,"Valor do ISSQN",r(o.vISS),e,{align:"right"})].join("")}function N0(a,e,o,r,t){let i=a.total,n=[];return o&&n.push("DOCUMENTO EMITIDO EM AMBIENTE DE HOMOLOGA\xC7\xC3O - SEM VALOR FISCAL"),a.infAdic.infAdFisco&&n.push(a.infAdic.infAdFisco),a.infAdic.infCpl&&n.push(a.infAdic.infCpl),Number(i.vICMSDeson)>0&&n.push(`Valor do ICMS desonerado: ${N(i.vICMSDeson)}`),Number(i.vFCP)>0&&n.push(`Valor total do FCP: ${N(i.vFCP)}`),Number(i.vFCPST)>0&&n.push(`Valor total do FCP ST: ${N(i.vFCPST)}`),n.push(...e),n.flatMap(l=>U(l,t,6,!1,r.font))}var D0=Ja.info.w-.2;function L0(a,e,o){let r=a.map(h).join("<br>")+(e?"<br><b>CONTINUA NA PR\xD3XIMA FOLHA</b>":"");return[Fa(Ja.title,"Dados adicionais",o),S(Ja.info,"f",`<div class="l">Informa\xE7\xF5es complementares</div><div class="v" style="font-size:6pt;line-height:${Ba}cm">${r}</div>`,o),S(Ja.fisco,"f",'<div class="l">Reservado ao fisco</div>',o)].join("")}var Eo=a=>ye.find(e=>e.key===a)?.w??1,Oo=.14;function E0(a,e){let o=U(a.cProd,Eo("cod")-Oo,6,!1,e),r=a.infAdProd?`${a.xProd}
${a.infAdProd}`:a.xProd,t=U(r,Eo("desc")-Oo,6,!1,e),i=Math.max(o.length,t.length,1),n={ncm:a.NCM,cst:a.cst,cfop:a.CFOP,un:a.uCom,qtd:ma(a.qCom,4),vun:ma(a.vUnCom,4),vtot:L(a.vProd),bc:L(a.vBC),vicms:L(a.vICMS),vipi:L(a.vIPI),aicms:L(a.pICMS),aipi:L(a.pIPI)};return Array.from({length:i},(l,d)=>({row:{cod:o[d]??"",desc:t[d]??"",...d===0?n:{}},last:d===i-1}))}function sr(a,e,o){let r=0,t=[],i=ye.map(l=>(r>0&&t.push(`<div class="vl" style="left:${ia(r)}"></div>`),r+=l.w,`<div style="width:${ia(l.w)}">${h(l.label)}</div>`)).join(""),n=e.map(({row:l,last:d})=>{let u=ye.map(f=>`<div class="${f.align==="right"?"r":""}" style="width:${ia(f.w)}">${h(l[f.key]??"")}</div>`).join("");return`<div class="row${d?" last":""}">${u}</div>`}).join("");return S(a,"q",`${t.join("")}<div class="qh" style="--hh:${ia(ya.headerH)}">${i}</div><div style="--lh:${ia(Ba)}">${n}</div>`,o,";padding:0")}var O0=.55;function q0(a){return a.ide.tpAmb==="2"?'<div class="wm">SEM VALOR FISCAL</div>':""}function z0(a,e,o,r,t,i,n){return[ut(a,r),jo(a,r,t,e.folha,o),F0(a,r),n,I0(a,r),w0(a,r),Fa({l:.25,t:17.45,w:4,h:ve},"Dados dos produtos / servi\xE7os",r),sr(ya.quadro,e.lines,r),R0(a,r),L0(i.lines,i.continues,r)].join("")}function k0(a,e,o,r,t){let i=tr(),n=ir(),l=e.infLines.length?e.infLines.length*Ba+O0:0,d={l:.25,t:i-r.dy,w:ya.quadro.w,h:n-l},u=[jo(a,r,t,e.folha,o),Fa({l:.25,t:i-ve-r.dy,w:4,h:ve},"Dados dos produtos / servi\xE7os",r),sr(d,e.lines,r)];if(e.infLines.length){let f={l:.25,t:Jo-l-r.dy,w:Ja.info.w+7.62,h:l};u.push(S(f,"f",`<div class="l">Informa\xE7\xF5es complementares (continua\xE7\xE3o)</div><div class="v" style="font-size:6pt;line-height:${Ba}cm">${e.infLines.map(h).join("<br>")}</div>`,r))}return u.join("")}function G0(a,e={}){let o=e.fontFamily??"times",r={font:o,dy:0,logoDataUri:e.logoDataUri},t={...r,dy:yo},i=T0(a,r),n=a.ide.tpAmb==="2",l=N0(a,i.overflow.length?[`Duplicatas (continua\xE7\xE3o): ${i.overflow.join("; ")}`]:[],n,r,D0),d=a.itens.flatMap(b=>E0(b,o)),u=A0({itemLines:d,infLines:l}),f=u.pages.length,C=u.pages.map((b,v)=>`<section class="page">${v===0?z0(a,b,f,r,e,{lines:u.firstInfLines,continues:u.infContinues},i.html):k0(a,b,f,t,e)}${q0(a)}</section>`).join(`
`),x=e.title??`DANFE ${a.chave}`;return`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${h(x)}</title><style>${ao(o)}</style></head><body>
${C}
</body></html>`}function nr(a,e={}){let o=Sr(a);switch(o.documentElement.localName){case"NFSe":return h0(o0(o),e);case"cteProc":case"CTe":case"cteOSProc":case"CTeOS":case"cteSimpProc":case"CTeSimp":return ei(Or(o),e);case"mdfeProc":case"MDFe":return Li(di(o),e);case"nfeProc":case"NFe":{let r=Fr(o);return r.ide.mod==="65"?_i(r,e):G0(r,e)}default:throw new da("unsupported-document",`Expected an NF-e (nfeProc/NFe), CT-e (cteProc/CTe/CTeOS/CTeSimp), MDF-e (mdfeProc/MDFe) or national NFS-e (NFSe), got <${o.documentElement.localName}>`)}}var we={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor","stroke-width":2,"stroke-linecap":"round","stroke-linejoin":"round"};var lr=([a,e,o])=>{let r=document.createElementNS("http://www.w3.org/2000/svg",a);return Object.keys(e).forEach(t=>{r.setAttribute(t,String(e[t]))}),o?.length&&o.forEach(t=>{let i=lr(t);r.appendChild(i)}),r},dr=(a,e={})=>{let r={...we,...e};return lr(["svg",r,a])};var ur=(...a)=>{let e=new Set;for(let o of a)if(typeof o=="string")for(let r of o.split(/\s+/))r&&e.add(r);return[...e].join(" ")};var oo=a=>{if(a==null||typeof a!="object")return!1;for(let e in a)if(Object.prototype.hasOwnProperty.call(a,e)&&(e.startsWith("aria-")||e==="role"||e==="title")&&a[e]!=null)return!0;return!1};var fr=a=>{let e="",o=!1;for(let r of a){if(r==="-"||r==="_"||r<=" "){o=e.length>0;continue}e.length===0?e+=r.toLowerCase():e+=o?r.toUpperCase():r,o=!1}return e};var mr=a=>{let e=fr(a);return e.charAt(0).toUpperCase()+e.slice(1)};var V0=a=>Array.from(a.attributes).reduce((e,o)=>(e[o.name]=o.value,e),{}),pr=a=>typeof a=="string"?a.split(" ").filter(Boolean):!a||!a.class?[]:a.class&&typeof a.class=="string"?a.class.split(" ").filter(Boolean):a.class&&Array.isArray(a.class)?a.class.filter(Boolean):[],ro=(a,{nameAttr:e,icons:o,attrs:r})=>{let t=a.getAttribute(e);if(t==null)return;let i=mr(t),n=o[i];if(!n)return console.warn(`${a.outerHTML} icon name was not found in the provided icons object.`);let l=V0(a),d=oo(l)||oo(r)?{}:{"aria-hidden":"true"},u={...we,"data-lucide":t,...d,...r,...l},f=pr(l),C=pr(r),x=ur("lucide",`lucide-${t}`,...f,...C);x&&Object.assign(u,{class:x});let b=dr(n,u);return a.parentNode?.replaceChild(b,a)};var to=[["path",{d:"M3 5v14"}],["path",{d:"M8 5v14"}],["path",{d:"M12 5v14"}],["path",{d:"M17 5v14"}],["path",{d:"M21 5v14"}]];var le=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5"}],["path",{d:"M12 17h.01"}]];var io=[["path",{d:"M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"}],["circle",{cx:"12",cy:"12",r:"3"}]];var Re=[["path",{d:"M4 12.15V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2h-3.35"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"m5 16-3 3 3 3"}],["path",{d:"m9 22 3-3-3-3"}]];var so=[["circle",{cx:"12",cy:"16",r:"1"}],["rect",{x:"3",y:"10",width:"18",height:"12",rx:"2"}],["path",{d:"M7 10V7a5 5 0 0 1 10 0v3"}]];var no=[["path",{d:"M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"}],["path",{d:"M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6"}],["rect",{x:"6",y:"14",width:"12",height:"8",rx:"1"}]];var lo=[["path",{d:"m21 21-4.34-4.34"}],["circle",{cx:"11",cy:"11",r:"8"}]];var uo=[["path",{d:"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"}],["path",{d:"m9 12 2 2 4-4"}]];var fo=[["path",{d:"M12 3v12"}],["path",{d:"m17 8-5-5-5 5"}],["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"}]];var mo=[["path",{d:"M18 6 6 18"}],["path",{d:"m6 6 12 12"}]];var po=({icons:a={},nameAttr:e="data-lucide",attrs:o={},root:r=document,inTemplates:t}={})=>{if(!Object.values(a).length)throw new Error(`Please provide an icons object.
If you want to use all the icons you can import it like:
 \`import { createIcons, icons } from 'lucide';
lucide.createIcons({icons});\``);if(typeof r>"u")throw new Error("`createIcons()` only works in a browser environment.");if(Array.from(r.querySelectorAll(`[${e}]`)).forEach(n=>ro(n,{nameAttr:e,icons:a,attrs:o})),t&&Array.from(r.querySelectorAll("template")).forEach(l=>po({icons:a,nameAttr:e,attrs:o,root:l.content,inTemplates:t})),e==="data-lucide"){let n=r.querySelectorAll("[icon-name]");n.length>0&&(console.warn("[Lucide] Some icons were found with the now deprecated icon-name attribute. These will still be replaced for backwards compatibility, but will no longer be supported in v1.0 and you should switch to data-lucide"),Array.from(n).forEach(l=>ro(l,{nameAttr:"icon-name",icons:a,attrs:o})))}};po({icons:{CircleHelp:le,ShieldCheck:uo,FileCode2:Re,Barcode:to,Upload:fo,Eye:io,Search:lo,LockKeyhole:so,X:mo,Printer:no}});var P=a=>document.getElementById(a),$=new Map,La=document.querySelector("iframe");var U0=a=>(11-[...a].reverse().reduce((e,o,r)=>e+(o.charCodeAt(0)-48)*(2+r%8),0)%11)%11%10,xo=a=>/^\d{6}[A-Z0-9]{12}\d{26}$/.test(a)&&a.slice(20,22)==="55"&&U0(a.slice(0,-1))===+a[43];function Co(a){a||(P("pass").value="",P("pfx").value=""),So(),P("error").textContent="",P("upload").hidden=a,P("lookup").hidden=!a,P("xml").classList.toggle("active",!a),P("key").classList.toggle("active",a),a&&P("access").focus()}P("xml").onclick=()=>Co(!1);P("key").onclick=()=>Co(!0);function cr(a,e){for(let o of["info","preview"])P(o).hidden=o!==a;P("title").textContent=e,P("modal").classList.toggle("wide",a==="preview"),P("modal").showModal()}P("close").onclick=()=>P("modal").close();P("modal").onclose=()=>{P("pass").value="",P("pfx").value="",La.srcdoc=""};P("help").onclick=()=>cr("info","Como usar");P("cert").onclick=()=>{Co(!0),P("a1panel").open=!0};function go(a){if(/<!DOCTYPE|<!ENTITY/i.test(a))throw Error("XML com declara\xE7\xE3o n\xE3o permitida.");let e=new DOMParser().parseFromString(a,"application/xml"),o=i=>e.querySelector(i)?.textContent.trim(),r=e.querySelector("infNFe")?.getAttribute("Id")?.slice(3)||"";if(e.querySelector("parsererror")||e.documentElement.localName!=="nfeProc"||e.querySelectorAll("infNFe").length!==1||o("ide mod")!=="55")throw Error("Selecione o XML processado da NF-e modelo 55 (nfeProc).");if(!xo(r)||o("infProt chNFe")!==r||!["100","150"].includes(o("infProt cStat"))||!o("infProt nProt")||o("ide tpAmb")!==o("infProt tpAmb")||!["1","2"].includes(o("ide tpAmb")))throw Error("Chave ou protocolo de autoriza\xE7\xE3o inconsistente.");if(!o("emit xNome")||!o("det prod xProd")||!o("ICMSTot vNF")||Number(o("ide nNF"))!==Number(r.slice(25,34)))throw Error("Dados incompletos ou n\xFAmero divergente.");let t=nr(a);return{k:r,h:t,name:"NF-e "+o("ide nNF")+" \u2022 "+o("emit xNome"),total:Number(o("ICMSTot vNF")).toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}}function Oa(a){let e=a[0].h.replace(/<body[^>]*>[\s\S]*<\/body>/i,()=>"<body>"+a.map(o=>o.h.match(/<body[^>]*>([\s\S]*)<\/body>/i)[1]).join("")+"</body>").replace(/<head>/i,`<head><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:"><style>@media screen{html body{padding:0;background:#dfe6f2}}</style>`);cr("preview",a.length>1?"Impress\xE3o em lote":"Pr\xE9via da DANFE"),P("print").disabled=!0,La.onload=()=>{let o=La.contentDocument?.querySelectorAll(".page").length;o&&(La.style.height=o*1145+50+"px",P("meta").textContent=a.length+" NF-e \u2022 "+o+" p\xE1g. \u2022 A4",P("print").disabled=!1,xr())},La.srcdoc=e}function xr(){P("preview").hidden||(La.style.zoom=Math.min(1,P("paper").clientWidth/800))}window.onresize=xr;P("print").onclick=()=>La.contentWindow.print();function co(a,e){let o=document.createElement("button");return o.textContent=a,o.onclick=e,o}function ho(){So();let a=P("list");if(a.hidden=!$.size,a.replaceChildren(),$.size>1){let e=co("Imprimir todas ("+$.size+")",()=>Oa([...$.values()]));e.className="primary",a.append(e)}for(let e of $.values()){let o=document.createElement("div"),r=document.createElement("span");o.className="item",r.textContent=e.name+" \u2022 "+e.total,o.append(r,co("Abrir",()=>Oa([e])),co("Remover",()=>{$.delete(e.k),ho()})),a.append(o)}}async function Cr(a){let e=[],o=[];for(let r of a)try{if(r.size>8e6)throw Error("Limite de 8 MB por XML.");let t=go(await r.text());if($.has(t.k)){o.push(r.name+" j\xE1 foi importado.");continue}$.set(t.k,t),e.push(t)}catch(t){o.push(r.name+" \u2014 "+t.message)}ho(),P("error").textContent=o.join(" "),e.length&&!o.length?Oa(e):$.size&&P("list").scrollIntoView()}P("drop").onclick=()=>P("files").click();P("files").onchange=a=>{Cr([...a.target.files]),a.target.value=""};P("drop").ondragover=a=>{a.preventDefault(),P("drop").classList.add("over")};P("drop").ondragleave=()=>P("drop").classList.remove("over");P("drop").ondrop=a=>{a.preventDefault(),P("drop").ondragleave(),Cr(a.dataTransfer.files)};P("sample").onclick=async()=>{try{Oa([go(await(await fetch("exemplo.xml")).text())])}catch(a){P("error").textContent=a.message}};var Qa=()=>P("access").value.toUpperCase().replace(/[\s.-]/g,"");function So(){let a=$.has(Qa());P("count").textContent=Qa().length+" / 44",P("search").hidden=!a,P("a1").hidden=a}P("access").oninput=()=>{So(),P("error").textContent="",P("status").textContent=""};P("search").onclick=()=>{$.has(Qa())&&Oa([$.get(Qa())])};P("native").onclick=()=>{let a=Qa();if(!xo(a)){pa("Confira a chave de acesso.");return}let e=new URL("https://www.nfe.fazenda.gov.br/portal/consultaRecaptcha.aspx");e.searchParams.set("nfe",a),e.searchParams.set("tipoConsulta","resumo"),e.searchParams.set("tipoConteudo","7PhJ+gAVw2g="),window.open(e.href,"_blank","noopener,noreferrer")};var Ia,Po,De,Ea=!1,Xa=!1,gr="";function bo(){P("locked").hidden=Ea,P("unlocked").hidden=!Ea,P("send").hidden=!Ea;for(let a of["access","pfx","pass","unlock","send","native"])P(a).disabled=Xa}function J0(){clearTimeout(De),Ea&&(De=setTimeout(()=>{wa(),P("status").textContent="Certificado bloqueado por inatividade."},9e5))}function wa(){clearTimeout(Po),clearTimeout(De),Ia?.terminate(),Ia=null,Ea=!1,Xa=!1,P("pass").value="",P("pfx").value="",bo()}function Ne(){clearTimeout(Po),Xa=!1,bo(),J0()}function pa(a){P("status").className="problem",P("status").textContent=a}P("lock").onclick=()=>{wa(),P("status").textContent="Certificado bloqueado."};window.addEventListener("pagehide",wa);function hr(){clearTimeout(De),Xa=!0,bo(),P("status").className="",Po=setTimeout(()=>{wa(),pa("Tempo esgotado. Desbloqueie o certificado novamente.")},55e3)}function y0(){let a=Ia=new Worker("a1-v3.js");return a.onerror=()=>{wa(),pa("N\xE3o foi poss\xEDvel iniciar o m\xF3dulo seguro.")},a.onmessage=async({data:e})=>{if(Ia===a){if(e.text){P("status").textContent=e.text;return}if(e.fatal){wa(),pa(e.error);return}if("unlocked"in e){if(Ea=e.unlocked,Ne(),e.error){wa(),pa(e.error);return}P("holder").textContent="Certificado desbloqueado \u2022 "+e.name,P("pfx").value="",P("status").textContent="Certificado pronto. Informe a chave e consulte.";return}if(e.error){Ne(),pa(e.error);return}try{let o=await j0(e.body);if(a!==Ia)return;if(o.k!==gr)throw Error("A chave do XML diverge da consulta.");$.set(o.k,o),Ne(),P("status").textContent="",ho(),Oa([o])}catch(o){Ne(),pa(o.message)}}},a}P("unlock").onclick=async()=>{if(Xa)return;let a=P("pfx").files[0];if(!a||a.size>5e5)return pa("Selecione um A1 de at\xE9 500 KB.");let e=Ia||y0();hr();try{let o=new Uint8Array(await a.arrayBuffer());if(e!==Ia)return;e.postMessage({type:"unlock",data:o,pass:P("pass").value},[o.buffer]),P("pass").value=""}catch{wa(),pa("N\xE3o foi poss\xEDvel ler o certificado.")}};async function j0(a){let e=new DOMParser().parseFromString(a,"application/xml"),o=u=>e.getElementsByTagNameNS("*",u)[0]?.textContent.trim(),r=Array.from(e.getElementsByTagNameNS("*","docZip")),t=r.find(u=>/^procNFe_v/i.test(u.getAttribute("schema")));if(!t||o("cStat")!=="138")throw Error(r.length?"A Sefaz retornou um resumo ou evento. Pe\xE7a o XML autorizado ao emitente.":"Sefaz "+(o("cStat")||"")+" \u2014 "+(o("xMotivo")||"Nenhuma nota dispon\xEDvel."));let i=Uint8Array.from(atob(t.textContent.trim()),u=>u.charCodeAt(0)),n=new Blob([i]).stream().pipeThrough(new DecompressionStream("gzip")).getReader(),l=[],d=0;for(;;){let{done:u,value:f}=await n.read();if(u)break;if(d+=f.length,d>8e6)throw await n.cancel(),Error("XML maior que 8 MB.");l.push(f)}return go(await new Blob(l).text())}P("lookup").onsubmit=a=>{if(a.preventDefault(),Xa)return;let e=Qa();if($.has(e))return Oa([$.get(e)]);if(!xo(e))return pa("Confira a chave de acesso.");if(!Ea){P("native").click();return}gr=e,hr(),Ia.postMessage({type:"query",key:e})};})();
/*! Bundled license information:

lucide/dist/esm/defaultAttributes.mjs:
lucide/dist/esm/createElement.mjs:
lucide/dist/esm/shared/src/utils/mergeClasses.mjs:
lucide/dist/esm/shared/src/utils/hasA11yProp.mjs:
lucide/dist/esm/shared/src/utils/toCamelCase.mjs:
lucide/dist/esm/shared/src/utils/toPascalCase.mjs:
lucide/dist/esm/replaceElement.mjs:
lucide/dist/esm/icons/barcode.mjs:
lucide/dist/esm/icons/circle-question-mark.mjs:
lucide/dist/esm/icons/eye.mjs:
lucide/dist/esm/icons/file-code-corner.mjs:
lucide/dist/esm/icons/lock-keyhole.mjs:
lucide/dist/esm/icons/printer.mjs:
lucide/dist/esm/icons/search.mjs:
lucide/dist/esm/icons/shield-check.mjs:
lucide/dist/esm/icons/upload.mjs:
lucide/dist/esm/icons/x.mjs:
lucide/dist/esm/lucide.mjs:
  (**
   * @license lucide v1.94.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
