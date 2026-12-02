/* Hanoi policy explorer v2 — based on user Word summary, not legal navigation advice. */
(function(root){
'use strict';
const phases=(d,date)=>d.PERIODS.find(p=>date>=p.start&&(!p.end||date<p.end));
const num=(n)=>typeof n==='number'&&Number.isFinite(n);
function massMatches(r,m){return (r.min_kg==null||(r.min_inclusive?m>=r.min_kg:m>r.min_kg))&&(r.max_kg==null||(r.max_inclusive?m<=r.max_kg:m<r.max_kg));}
function evaluate(d,pid,kind,m,payload,minute){
 const period=d.PERIODS.find(p=>p.period_id===pid);
 if(!period||!Number.isInteger(minute)||minute<0||minute>=1440||(!['oversize'].includes(kind)&&(!num(m)||m<=0))||(kind==='van'&&(!num(payload)||payload<0)))return {code:'UNKNOWN',text:'Thiếu dữ liệu đầu vào hoặc nằm ngoài thời kỳ được mã hóa.'};
 const peak=(minute>=360&&minute<540)||(minute>=(pid==='P13'?990:960)&&minute<1170), night=minute>=1260||minute<360;
 let r=d.TRUCK_RULES.find(r=>r.period_id===pid&&r.vehicle_kind===kind&&massMatches(r,m)&&(r.payload_lt_kg==null||payload<r.payload_lt_kg));
 let fallback=false;
 if(!r&&['pickup','van'].includes(kind)){r=d.TRUCK_RULES.find(r=>r.period_id===pid&&r.vehicle_kind==='truck'&&massMatches(r,m));fallback=true;}
 if(!r)return {code:'UNKNOWN',text:'Chưa đủ căn cứ phân loại.'};
 const result=(code,text)=>({code,text,rule:r,peak,night,fallback});
 const ordinary=()=>result('OUTSIDE','Ngoài khung giờ hạn chế của quy định này');
 const permit=()=>result('PERMIT','Cần văn bản chấp thuận/giấy phép theo điều khoản');
 const ban=()=>result('BAN','Thuộc khung giờ hạn chế thông thường');
 switch(r.mode){
 case 'PEAK_BAN':return peak?ban():ordinary();
 case 'PEAK_PERMIT':return peak?permit():ordinary();
 case 'NIGHT_BAN':return night?ordinary():ban();
 case 'NIGHT_PERMIT':return night?permit():ban();
 case 'NIGHT_OUTSIDE_PERMIT':return night?ordinary():permit();
 case 'LICENSE':return permit();
 case 'ALL':return result('OUTSIDE','24/24 giờ theo điều khoản này');
 case 'EXCEPTION_ONLY':return result('UNKNOWN','Ngoại lệ khoản 1; chưa đủ căn cứ khẳng định 24/24 giờ');
 case 'AMBIGUOUS':return result('UNKNOWN','Chồng lấn ngưỡng đúng 1.500 kg – cần đối chiếu');
 default:return result('UNKNOWN','Chưa đủ dữ liệu để tự động kết luận');
 }
}
const API={evaluate,phases}; if(typeof module!=='undefined'&&module.exports)module.exports=API; if(typeof document==='undefined')return;
const $=id=>document.getElementById(id);
const color={BAN:'#b23a40',PERMIT:'#c07c13',OUTSIDE:'#287961',UNKNOWN:'#64748b'};
const label={BAN:'HẠN CHẾ',PERMIT:'CẦN CHẤP THUẬN',OUTSIDE:'NGOÀI GIỜ HẠN CHẾ / 24H',UNKNOWN:'CẦN XÁC MINH'};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let data,geo,map,drawn,byGeo,docs;
function money(n){return new Intl.NumberFormat('vi-VN').format(n)}
function minute(s){if(!/^\d\d:\d\d$/.test(s))return -1;let [h,m]=s.split(':').map(Number);return h*60+m;}
function source(id){let d=docs[id];return d?esc(d.doc_number)+(d.source_url&&/^https:\/\//.test(d.source_url)?` · <a href="${esc(d.source_url)}" target="_blank" rel="noopener">Văn bản</a>`:''):esc(id);}
function current(){return {date:$('date').value,minute:minute($('time').value),kind:$('kind').value,m:$('mass').value===''?NaN:Number($('mass').value),payload:$('payload').value===''?NaN:Number($('payload').value)};}
function show(){let q=current(),p=phases(data,q.date);$('payloadrow').hidden=q.kind!=='van';$('massrow').hidden=q.kind==='oversize';
 let evalP=p?evaluate(data,p.period_id,q.kind,q.m,q.payload,q.minute):{code:'UNKNOWN',text:'Ngày nằm ngoài phạm vi dữ liệu.'};
 $('result').innerHTML=`<div class="eyebrow">${esc(p?.label||'Ngoài phạm vi')}</div><div class="status" style="color:${color[evalP.code]}">${label[evalP.code]}</div><p>${esc(evalP.text)}</p>${evalP.rule?`<small>${source(evalP.rule.doc_id)} · ${esc(evalP.rule.article_ref)}<br>${esc(evalP.rule.notes)}${evalP.rule.authority?'<br>Thẩm quyền: '+esc(evalP.rule.authority):''}${evalP.fallback?'<br>Giả định xe được phân loại là xe tải thông dụng; chưa xác minh phân loại đăng ký.':''}</small>`:''}`;
 $('leznotice').textContent=q.date>='2026-07-01'?'Từ 01/07/2026: còn có lớp LEZ. Word chưa đủ điều kiện để mã hóa quy định nhiên liệu/khí thải. Kết quả trên chỉ phản ánh QĐ 01 + 52.':'Kết quả chỉ phản ánh quy định chung; các hạn chế theo tuyến/phố đi bộ có thể áp dụng bổ sung.';
 $('timeline').innerHTML=data.PERIODS.map(per=>{let e=evaluate(data,per.period_id,q.kind,q.m,q.payload,q.minute);return `<button class="phase ${p?.period_id===per.period_id?'selected':''}" data-period="${esc(per.period_id)}"><span>${esc(per.label)}</span><b style="color:${color[e.code]}">${label[e.code]}</b><small>${esc(e.text)}</small></button>`}).join('');
 $('timeline').querySelectorAll('[data-period]').forEach(el=>el.onclick=()=>{let per=data.PERIODS.find(p=>p.period_id===el.dataset.period);$('date').value=per.start;show()});
 // compute 24-hour bands for selected profile
 const band=$('hours');band.replaceChildren();if(p){let start=0,last=evaluate(data,p.period_id,q.kind,q.m,q.payload,0).code;for(let i=1;i<=1440;i++){let code=i<1440?evaluate(data,p.period_id,q.kind,q.m,q.payload,i).code:'END';if(code!==last){let a=document.createElement('div');a.style.flex=String(i-start);a.style.background=color[last];a.title=`${Math.floor(start/60)}:${String(start%60).padStart(2,'0')} – ${Math.floor(i/60)}:${String(i%60).padStart(2,'0')} · ${label[last]}`;band.append(a);start=i;last=code;}}}
 const spatial=p?data.SPATIAL.filter(f=>f.period_id===p.period_id):[];
 const enabledLocal=data.LOCAL_POLICIES.filter(l=>$('local').checked&&q.date.slice(0,l.start.length)>=l.start&&(!l.end||q.date<l.end));
 const loc=enabledLocal.flatMap(l=>data.SPATIAL.filter(f=>f.period_id===l.layer_id));
 const visible=[...spatial.filter(f=>f.role==='ZONE'?$('zones').checked:f.role==='BOUNDARY'?$('boundaries').checked:f.role==='EXCEPTION'?$('exceptions').checked:true),...loc];
 $('coverage').textContent=`${spatial.filter(f=>f.geometry_id).length}/${spatial.length} đối tượng phạm vi có hình học tham chiếu. ${spatial.some(f=>f.role==='ZONE'&&!f.geometry_id)?'Chưa có polygon lịch sử; chỉ hiển thị đoạn tuyến có dữ liệu.':''}`;
 if(drawn){drawn.clearLayers();for(let f of visible){let g=byGeo.get(f.geometry_id);if(!g)continue;let c=f.role==='EXCEPTION'?'#287961':f.role==='LOCAL'?'#6356a5':f.role==='SPECIAL'?'#ae6a15':color[evalP.code];let lyr=L.geoJSON(g,{style:{color:c,weight:f.role==='EXCEPTION'?5:3,dashArray:f.role==='BOUNDARY'?'7 5':null,fillOpacity:f.role==='ZONE'?.13:0}});lyr.bindPopup(`<b>${esc(f.name_vi)}</b><p>${esc(f.role==='EXCEPTION'?'Tuyến ngoại lệ theo quy định chung, không phải miễn trừ toàn bộ.':f.role==='LOCAL'?'Lớp chính sách địa phương; chưa được tính vào bộ lọc xe tải.':evalP.text)}</p><small>${esc(f.source_ref)}<br>Hình học tham chiếu – cần xác minh.</small>`);drawn.addLayer(lyr);}}
 $('spatial').innerHTML=spatial.map(f=>`<tr><td>${esc(f.name_vi)}</td><td>${esc(f.role)}</td><td class="${f.geometry_id?'':'missing'}">${f.geometry_id?'Tham chiếu':'Thiếu hình học'}</td><td>${esc(f.source_ref)}</td></tr>`).join('');
 $('locals').innerHTML=data.LOCAL_POLICIES.map(l=>`<tr><td>${esc(l.label)}</td><td>${esc(l.start)}${l.end?' → '+esc(l.end):''}</td><td>${esc(l.window)}<br>${esc(l.days)}</td><td>${source(l.doc_id)}<br>${esc(l.notes)}</td></tr>`).join('');
 const group=$('group').value, search=$('search').value.toLocaleLowerCase('vi');const records=data.POLICY_CATALOG.filter(r=>(!p||r.period_id===p.period_id)&&(group==='all'||r.group===group)&&`${r.vehicle_vi} ${r.rule_text}`.toLocaleLowerCase('vi').includes(search));
 $('recordcount').textContent=`${records.length} dòng quy định trong kỳ đã chọn`; $('catalog').innerHTML=records.map(r=>`<tr><td>${esc(r.vehicle_vi)}</td><td>${esc(r.rule_text)}</td><td>${esc(r.authority||'—')}</td><td>${source(r.doc_id)}<br>${esc(r.article_ref)}<br><small>${esc(r.word_ref)}</small></td></tr>`).join('');
}
async function main(){try{const r=await fetch('./policy-data.json');if(!r.ok)throw Error('policy-data.json: '+r.status);data=await r.json();docs=Object.fromEntries(data.DOCUMENTS.map(d=>[d.doc_id,d]));const g=await fetch('./geometry.geojson');if(!g.ok)throw Error('geometry.geojson: '+g.status);geo=await g.json();byGeo=new Map(geo.features.map(f=>[f.id,f]));if(typeof L!=='undefined'){map=L.map('map').setView([21.03,105.84],11);L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(map);drawn=L.featureGroup().addTo(map);}else{$('map').textContent='Không tải được Leaflet; vẫn có thể tra cứu bảng và bộ lọc.';}$('load').textContent=`${data.POLICY_CATALOG.length} dòng quy định · ${data.SPATIAL.length} bản ghi không gian · bản nghiên cứu`;['date','time','kind','mass','payload','zones','boundaries','exceptions','local','group','search'].forEach(id=>$(id).addEventListener('input',show));show();}catch(e){$('load').textContent='Không tải được dữ liệu: '+e.message;console.error(e);}}
main();
})(globalThis);
