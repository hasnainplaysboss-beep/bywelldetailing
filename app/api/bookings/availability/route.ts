import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getWeeklySchedule,slotsForDate } from "@/lib/availability";
export const dynamic="force-dynamic";
export async function GET(req:NextRequest){const date=req.nextUrl.searchParams.get("date")??"";if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return NextResponse.json({error:"A valid date is required."},{status:400});const [rows,schedule]=await Promise.all([prisma.booking.findMany({where:{date,slotKey:{not:null}},select:{time:true}}),getWeeklySchedule()]);return NextResponse.json({booked:rows.map(r=>r.time),times:slotsForDate(date,schedule)});}
