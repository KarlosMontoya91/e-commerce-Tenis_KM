// Configurar Script Properties: SHEET_ID, SECRET y RECIPIENT (correo autorizado).
// Ejecutar setup() manualmente desde el editor, después desplegar como aplicación web.
function setup() {
  const p=PropertiesService.getScriptProperties();
  const ss=SpreadsheetApp.openById(p.getProperty('SHEET_ID'));
  const defs={Pedidos:['ID','Fecha','Subtotal','Descuento','Envio','Total','Metodo','Estado','Correo'],Detalle_pedidos:['ID','Producto','Talla','Cantidad','Precio'],Notificaciones:['ID','Fecha','Mensaje']};
  Object.keys(defs).forEach(k=>{let sh=ss.getSheetByName(k);if(!sh)sh=ss.insertSheet(k);if(sh.getLastRow()===0){sh.appendRow(defs[k]);sh.setFrozenRows(1);sh.getRange(1,1,1,defs[k].length).setFontWeight('bold');}});
  return 'Listo';
}
function doPost(e){
  const out=x=>ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);
  let lock;
  try{
    const props=PropertiesService.getScriptProperties(),secret=props.getProperty('SECRET'),recipient=props.getProperty('RECIPIENT');
    if(!secret||!recipient||!e.postData||e.postData.contents.length>2000000)return out({ok:false,error:'Configuración requerida'});
    const req=JSON.parse(e.postData.contents);
    if(typeof req.payload!=='string'||typeof req.signature!=='string')return out({ok:false,error:'Solicitud no válida'});
    const sig=Utilities.base64Encode(Utilities.computeHmacSha256Signature(req.payload,secret));
    let diff=sig.length^req.signature.length;for(let i=0;i<sig.length;i++)diff|=sig.charCodeAt(i)^(req.signature.charCodeAt(i)||0);
    if(diff)return out({ok:false,error:'No autorizado'});
    const data=JSON.parse(req.payload),o=data.order;
    if(!Number.isFinite(data.timestamp)||Math.abs(Date.now()-data.timestamp)>120000||!o||!/^SD-[A-F0-9]{8}$/.test(o.id)||o.status!=='Aprobado'||!Array.isArray(o.lines)||o.lines.length<1||o.lines.length>252||typeof data.pdf!=='string'||data.pdf.length>1500000)return out({ok:false,error:'Solicitud no válida'});
    lock=LockService.getScriptLock();lock.waitLock(10000);
    const ss=SpreadsheetApp.openById(props.getProperty('SHEET_ID')),orders=ss.getSheetByName('Pedidos'),details=ss.getSheetByName('Detalle_pedidos'),notes=ss.getSheetByName('Notificaciones');
    if(!orders||!details||!notes)return out({ok:false,error:'Ejecutar setup primero'});
    const rows=orders.getDataRange().getValues();const old=rows.find(r=>r[0]===o.id);
    if(old)return out({ok:true,mail:old[8],duplicate:true});
    const safe=x=>String(x).replace(/^[=+\-@]/,"'"+String(x).charAt(0));
    orders.appendRow([o.id,o.date,o.subtotal,o.saved,o.shipping,o.total,o.method,'Aprobado','Pendiente']);
    const row=orders.getLastRow();
    details.getRange(details.getLastRow()+1,1,o.lines.length,5).setValues(o.lines.map(l=>[o.id,safe(l.name),l.size,l.qty,l.price]));
    let mail='Cuota agotada';
    if(MailApp.getRemainingDailyQuota()>0){
      try{
        const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
        const body='<h1>SOLE DISTRICT</h1><p>Compra de demostración confirmada: '+esc(o.id)+'</p><ul>'+o.lines.map(l=>'<li>'+esc(l.name)+' · talla '+esc(l.size)+' · x'+esc(l.qty)+'</li>').join('')+'</ul><p>Total: $'+esc(o.total)+' MXN</p><p>Sin cargos reales. Comprobante sin validez fiscal.</p>';
        MailApp.sendEmail({to:recipient,subject:'Compra de demostración | '+o.id,body:'Pedido '+o.id+' — simulación sin cargos reales. Total: '+o.total+' MXN.',htmlBody:body,name:'SOLE DISTRICT DEMO',attachments:[Utilities.newBlob(Utilities.base64Decode(data.pdf),'application/pdf',o.id+'.pdf')]});
        mail='Enviado mediante MailApp';
      }catch(err){mail='Fallido';}
    }
    orders.getRange(row,9).setValue(mail);
    notes.appendRow([o.id,new Date(),mail]);SpreadsheetApp.flush();
    return out({ok:true,mail:mail});
  }catch(err){return out({ok:false,error:'Error de integración; revisar Apps Script'});}
  finally{if(lock&&lock.hasLock())lock.releaseLock();}
}
