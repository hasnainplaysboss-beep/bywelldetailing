import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin,unauthorized } from "@/lib/admin";
import { getWeeklySchedule,slotsForDate,durationMinutes,minutesOf } from "@/lib/availability";
export const dynamic="force-dynamic";
function minimumBookingDateTime(){
 const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/London",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(new Date(Date.now()+24*60*60*1000));
 const value=(type:string)=>parts.find(p=>p.type===type)?.value??"";
 return `${value("year")}-${value("month")}-${value("day")}T${value("hour") }:${value("minute")}`;
}

export async function GET(){if(!(await isAdmin()))return unauthorized();const rows=await prisma.booking.findMany({orderBy:[{date:"asc"},{time:"asc"}]});return NextResponse.json(rows.map(b=>({...b,price:b.pricePence/100})));}
export async function POST(req:NextRequest){
 const b=await req.json(),name=String(b.name??"").trim(),phone=String(b.phone??"").trim(),registration=String(b.registration??"").replace(/\s/g,"").toUpperCase(),date=String(b.date??""),time=String(b.time??"");
 const earliest=minimumBookingDateTime();
 if(!name||name.length>100||!phone||phone.length>30||!/^[A-Z0-9]{2,8}$/.test(registration)||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)||date+"T"+time<earliest||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))return NextResponse.json({error:"Please check your name, phone, registration, date and time."},{status:400});
 const service=await prisma.service.findFirst({where:{id:String(b.serviceId??""),active:true}});
 if(!service)return NextResponse.json({error:"That service is no longer available."},{status:400});
 const needed=durationMinutes(service.duration),start=minutesOf(time),end=start+needed,schedule=await getWeeklySchedule();
 if(!slotsForDate(date,schedule,needed).includes(time))return NextResponse.json({error:"That appointment does not fit within the working hours."},{status:400});
 try{
  const row=await prisma.$transaction(async tx=>{
   const [existing,blocks]=await Promise.all([
    tx.booking.findMany({where:{date,status:"CONFIRMED",slotKey:{not:null}},select:{time:true,durationMinutes:true}}),
    tx.blockedSlot.findMany({where:{date}})
   ]);
   const overlaps=existing.some(x=>start<minutesOf(x.time)+x.durationMinutes&&end>minutesOf(x.time))||blocks.some(x=>x.time===null||(start<minutesOf(x.time!) + 60&&end>minutesOf(x.time!)));
   if(overlaps)throw new Error("SLOT_UNAVAILABLE");
   return tx.booking.create({data:{serviceId:service.id,serviceName:service.name,pricePence:service.pricePence,durationMinutes:needed,date,time,slotKey:date+"T"+time,name,phone,registration,carMake:String(b.carMake??"").slice(0,80)||null}});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({id:row.id,serviceName:row.serviceName,price:row.pricePence/100,date:row.date,time:row.time,name:row.name,registration:row.registration},{status:201});
 }catch(e){
  if(e instanceof Error&&e.message==="SLOT_UNAVAILABLE")return NextResponse.json({error:"That appointment is no longer available. Please choose another time."},{status:409});
  if(typeof e==="object"&&e!==null&&"code" in e&&(e.code==="P2002"||e.code==="P2034"))return NextResponse.json({error:"That time has just been booked. Please choose another slot."},{status:409});
  throw e;
 }
}
