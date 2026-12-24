import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getWeeklySchedule,slotsForDate,durationMinutes,minutesOf } from "@/lib/availability";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){
 const date=req.nextUrl.searchParams.get("date")??"";
 const serviceId=req.nextUrl.searchParams.get("serviceId")??"";
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NextResponse.json({error:"A valid date is required."},{status:400});
 const [service,rows,blocks,schedule]=await Promise.all([
  serviceId?prisma.service.findFirst({where:{id:serviceId,active:true},select:{duration:true}}):Promise.resolve(null),
  prisma.booking.findMany({where:{date,status:"CONFIRMED",slotKey:{not:null}},select:{time:true,durationMinutes:true}}),
  prisma.blockedSlot.findMany({where:{date}}),
  getWeeklySchedule()
 ]);
 const needed=durationMinutes(service?.duration??60);
 const fullDay=blocks.some(b=>b.time===null);
 const busy=[...rows.map(r=>({start:minutesOf(r.time),end:minutesOf(r.time)+r.durationMinutes})),...blocks.filter(b=>b.time!==null).map(b=>({start:minutesOf(b.time!),end:minutesOf(b.time!)+30}))];
 const times=fullDay?[]:slotsForDate(date,schedule,needed).filter(t=>{
  const start=minutesOf(t),end=start+needed;
  return !busy.some(b=>start<b.end&&end>b.start);
 });
 return NextResponse.json({booked:busy.map(b=>String(Math.floor(b.start/60)).padStart(2,"0")+":"+String(b.start%60).padStart(2,"0")),times,durationMinutes:needed});
}
