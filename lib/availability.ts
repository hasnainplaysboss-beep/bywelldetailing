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
export function slotsForDate(date:string,schedule:WeeklySchedule):string[]{
  const day=DAY_KEYS[new Date(date+"T12:00:00").getDay()];
  const rule=schedule[day];
  if(!rule?.enabled||!/^\d{2}:\d{2}$/.test(rule.start)||!/^\d{2}:\d{2}$/.test(rule.end))return [];
  const start=Number(rule.start.slice(0,2))*60+Number(rule.start.slice(3));
  const end=Number(rule.end.slice(0,2))*60+Number(rule.end.slice(3));
  const slots:string[]=[];
  for(let m=start;m+60<=end;m+=60)slots.push(String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0"));
  return slots;
}
