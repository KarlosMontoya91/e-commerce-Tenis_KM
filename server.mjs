import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {createHmac} from 'node:crypto';
import {jsPDF} from 'jspdf';
try { process.loadEnvFile('.env') } catch {}
const port=Number(process.env.PORT||4173);
const url=process.env.APPS_SCRIPT_URL;
const secret=process.env.APPS_SCRIPT_SECRET;
const origin='http://localhost:'+port;
const types={'index.html':'text/html; charset=utf-8','app.js':'text/javascript; charset=utf-8','styles.css':'text/css; charset=utf-8','favicon.svg':'image/svg+xml'};
const brands=['Nike','Adidas','New Balance','Puma','Vans','Converse','ASICS','Jordan','Reebok'];
const names=['Urban 01','Metro Court','Stride 90','District Low'];
const catalog=new Map(brands.flatMap((b,i)=>names.map((n,j)=>[b+' '+n,1099+i*120+j*250])));
function reply(res,code,data){res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
function validate(o){
if(!o||!/^SD-[A-F0-9]{8}$/.test(o.id)||!Array.isArray(o.lines)||!o.lines.length||o.lines.length>252||o.status!=='Aprobado'||!['card','paypal','transfer'].includes(o.method))throw Error('Pedido no válido');
let sum=0;
for(const l of o.lines){if(!catalog.has(l.name)||l.price!==catalog.get(l.name)||!Number.isInteger(l.qty)||l.qty<1||l.qty>5||!Number.isInteger(l.size)||l.size<24||l.size>30)throw Error('Producto no válido');sum+=l.price*l.qty}
if(o.subtotal!==sum||![0,Math.round(sum*.1*100)/100,Math.round(sum*.2*100)/100].includes(o.saved)||![0,89,149].includes(o.shipping)||Math.abs(o.total-(sum-o.saved+o.shipping))>.001)throw Error('Importes no válidos');
return {id:o.id,date:new Date().toISOString(),name:'Cliente demo',lines:o.lines.map(({name,qty,size,price})=>({name,qty,size,price})),subtotal:sum,saved:o.saved,shipping:o.shipping,total:o.total,method:o.method,status:'Aprobado'};
}
function pdf(o){const d=new jsPDF();let y=20;d.setFontSize(24);d.text('SOLE DISTRICT',15,y);d.setFontSize(10);y+=10;d.text('SIMULACION - SIN VALIDEZ FISCAL',15,y);y+=10;d.text(o.id+' | '+o.date,15,y);y+=12;for(const l of o.lines){if(y>260){d.addPage();y=20}d.text(l.name+' / Talla '+l.size+' / x'+l.qty,15,y);d.text('$'+(l.qty*l.price).toFixed(2),195,y,{align:'right'});y+=8}if(y>240){d.addPage();y=20}for(const [k,v] of [['Subtotal',o.subtotal],['Descuento',-o.saved],['Envio',o.shipping],['Total MXN',o.total]]){d.text(k+': $'+v.toFixed(2),15,y);y+=8}return Buffer.from(d.output('arraybuffer')).toString('base64')}
let last=0;
http.createServer(async(req,res)=>{try{
const path=new URL(req.url,origin).pathname;
if(req.method==='GET'&&path==='/api/status')return reply(res,200,{configured:!!(url&&secret)});
if(req.method==='POST'&&path==='/api/order'){
if(req.headers.origin!==origin)return reply(res,403,{error:'Origen no permitido'});
if(!url||!secret)return reply(res,503,{error:'Google no configurado'});
if(Date.now()-last<1500)return reply(res,429,{error:'Espera antes de reintentar'});
let body='';for await(const c of req){body+=c;if(body.length>100000)return reply(res,413,{error:'Solicitud demasiado grande'})}
const o=validate(JSON.parse(body));last=Date.now();
const payload=JSON.stringify({timestamp:Date.now(),order:o,pdf:pdf(o)});
const signature=createHmac('sha256',secret).update(payload).digest('base64');
const endpoint=new URL(url);if(endpoint.protocol!=='https:'||endpoint.hostname!=='script.google.com')throw Error('URL Apps Script inválida');
const r=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload,signature}),signal:AbortSignal.timeout(25000)});
const result=await r.json();return reply(res,result.ok?200:502,result);
}
if(req.method!=='GET')return reply(res,405,{error:'Método no permitido'});
const file=path==='/'?'index.html':path.slice(1);if(!Object.hasOwn(types,file))return reply(res,404,{error:'No encontrado'});
res.writeHead(200,{'Content-Type':types[file]});res.end(await readFile(new URL(file,import.meta.url)));
}catch(e){reply(res,400,{error:'No se pudo completar la operación de demostración.'})}}).listen(port,'127.0.0.1',()=>console.log(origin));
