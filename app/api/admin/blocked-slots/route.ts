import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin,unauthorized } from "@/lib/admin";
import { minutesOf } from "@/lib/availability";
export const dynamic="force-dynamic";
export async function GET(){if(!(await isAdmin()))return unauthorized();return NextResponse.json(await prisma.blockedSlot.findMany({orderBy:[{date:"asc"},{time:"asc"}]}));}
export async function POST(req:NextRequest){
 if(!(await isAdmin()))return unauthorized();
 const b=await req.json(),date=String(b.date??""),time=b.time===""||b.time==null?null:String(b.time),reason=String(b.reason??"External booking").trim().slice(0,100)||"External booking";
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<new Date().toISOString().slice(0,10)||(time!==null&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))return NextResponse.json({error:"Choose a valid future date and time."},{status:400});
 const [bookings,blocks]=await Promise.all([
  prisma.booking.findMany({where:{date,status:"CONFIRMED",slotKey:{not:null}},select:{time:true,durationMinutes:true}}),
  prisma.blockedSlot.findMany({where:{date}})
 ]);
 if(time===null){
  if(bookings.length||blocks.length)return NextResponse.json({error:"That day already has bookings or a block. Remove them first if you need to block the whole day."},{status:409});
 }else{
  const start=minutesOf(time),end=start+60;
  const overlapsBooking=bookings.some(x=>start<minutesOf(x.time)+x.durationMinutes&&end>minutesOf(x.time));
  const overlapsBlock=blocks.some(x=>x.time===null||(start<minutesOf(x.time!)+60&&end>minutesOf(x.time!)));
  if(overlapsBooking||overlapsBlock)return NextResponse.json({error:"That time overlaps an existing booking or block."},{status:409});
 }
 const row=await prisma.blockedSlot.create({data:{date,time,reason}});
 return NextResponse.json(row,{status:201});
}
