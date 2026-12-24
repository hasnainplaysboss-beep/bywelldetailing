import { prisma } from "@/lib/prisma";

export const DAY_KEYS = ["sun","mon","tue","wed","thu","fri","sat"] as const;
export type DayKey = typeof DAY_KEYS[number];
export type DayAvailability = { enabled:boolean; start:string; end:string };
export type WeeklySchedule = Record<DayKey,DayAvailability>;
export const DEFAULT_SCHEDULE:WeeklySchedule = {
  sun:{enabled:false,start:"09:00",end:"17:00"},
  mon:{enabled:true,start:"09:00",end:"17:00"},
  tue:{enabled:true,start:"09:00",end:"17:00"},
  wed:{enabled:true,start:"09:00",end:"17:00"},
  thu:{enabled:true,start:"09:00",end:"17:00"},
  fri:{enabled:true,start:"09:00",end:"17:00"},
  sat:{enabled:true,start:"09:00",end:"17:00"}
};
export async function getWeeklySchedule():Promise<WeeklySchedule>{
  const row=await prisma.availability.findUnique({where:{id:"default"}});
  return row ? row.schedule as WeeklySchedule : DEFAULT_SCHEDULE;
}
export function durationMinutes(value:string|number|null|undefined):number {
  if(typeof value==="number"&&Number.isFinite(value))return Math.max(30,Math.ceil(value/30)*30);
  const text=String(value??"1 hour").trim().toLowerCase();
  const hours=text.match(/(\d+(?:\.\d+)?)\s*(?:h|hr|hrs|hour|hours)\b/);
  const mins=text.match(/(\d+(?:\.\d+)?)\s*(?:m|min|mins|minute|minutes)\b/);
  let total=(hours?Number(hours[1])*60:0)+(mins?Number(mins[1]):0);
  if(!total){const numeric=Number(text);if(Number.isFinite(numeric)&&numeric>0)total=numeric*60;}
  if(!total)total=60;
  return Math.max(30,Math.ceil(total/30)*30);
}
export function slotsForDate(date:string,schedule:WeeklySchedule,duration=60):string[]{
  const day=DAY_KEYS[new Date(date+"T12:00:00").getDay()];
  const rule=schedule[day];
  if(!rule?.enabled||!/^[0-2]\d:[0-5]\d$/.test(rule.start)||!/^[0-2]\d:[0-5]\d$/.test(rule.end))return [];
  const start=Number(rule.start.slice(0,2))*60+Number(rule.start.slice(3));
  const end=Number(rule.end.slice(0,2))*60+Number(rule.end.slice(3));
  const slots:string[]=[];
  for(let m=start;m+duration<=end;m+=30)slots.push(String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"));
  return slots;
}
export function minutesOf(time:string):number{return Number(time.slice(0,2))*60+Number(time.slice(3));}
