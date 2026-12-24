import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin,unauthorized } from "@/lib/admin";
import { DEFAULT_SCHEDULE,getWeeklySchedule,WeeklySchedule } from "@/lib/availability";
export const dynamic="force-dynamic";
const valid=(v:any)=>v&&typeof v==="object"&&["sun","mon","tue","wed","thu","fri","sat"].every(k=>v[k]&&typeof v[k].enabled==="boolean"&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v[k].start)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v[k].end)&&v[k].start<v[k].end);
export async function GET(){return NextResponse.json(await getWeeklySchedule());}
export async function PUT(req:NextRequest){if(!(await isAdmin()))return unauthorized();const schedule=await req.json();if(!valid(schedule))return NextResponse.json({error:"Check each day's opening and closing times. Closing time must be later than opening time."},{status:400});await prisma.availability.upsert({where:{id:"default"},create:{id:"default",schedule},update:{schedule}});return NextResponse.json({ok:true,schedule});}
