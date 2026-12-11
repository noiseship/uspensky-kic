const localDate=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Krasnoyarsk',year:'numeric',month:'2-digit',day:'2-digit'});
const iso=/^\d{4}-\d{2}-\d{2}$/;
const time=/^(?:[01]\d|2[0-3]):[0-5]\d$/;
export const dayInKrasnoyarsk=(now=new Date())=>localDate.format(now);
export function ending(item){
  const day=item.endDate || item.startDate;
  if(!iso.test(day??''))return NaN;
  return Date.parse(day+'T'+(time.test(item.endTime??'')?item.endTime+':00.000':'23:59:59.999')+'+07:00');
}
export const isDone=(item,now=new Date())=>Number.isFinite(ending(item)) && ending(item)<=Number(now);
export const byStart=(a,b)=>((a.startDate??'9999')+'T'+(a.startTime||'23:59')).localeCompare((b.startDate??'9999')+'T'+(b.startTime||'23:59'))||a.title.localeCompare(b.title,'ru');
export const upcoming=(items,now=new Date())=>items.filter(x=>x.type==='event'&&iso.test(x.startDate??'')&&!isDone(x,now)).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||byStart(a,b));
export const archive=(items,now=new Date())=>items.filter(x=>x.type==='event'&&isDone(x,now)).sort((a,b)=>byStart(b,a));
export function forMonth(items,month){
  if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month??''))return [];
  const first=month+'-01', next=new Date(Date.parse(first+'T00:00:00Z'));next.setUTCMonth(next.getUTCMonth()+1);
  return items.filter(x=>x.type==='event'&&iso.test(x.startDate??'')&&x.startDate<next.toISOString().slice(0,10)&&(x.endDate||x.startDate)>=first).sort(byStart);
}
