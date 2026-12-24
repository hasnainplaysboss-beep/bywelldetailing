import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin,unauthorized } from "@/lib/admin";
export const dynamic="force-dynamic";
export async function GET(){const rows=await prisma.service.findMany({where:{active:true},orderBy:{sortOrder:"asc"}});return NextResponse.json(rows.map(s=>({id:s.id,name:s.name,description:s.description,price:s.pricePence/100,duration:s.duration})));}
export async function POST(req:NextRequest){if(!(await isAdmin()))return unauthorized();const b=await req.json();if(typeof b.name!=="string"||!b.name.trim()||!Number.isInteger(b.pricePence)||b.pricePence<0)return NextResponse.json({error:"A service name and valid price are required."},{status:400});const service=await prisma.service.create({data:{name:b.name.trim(),description:String(b.description??""),pricePence:b.pricePence,duration:String(b.duration??"1 hour"),active:b.active!==false}});return NextResponse.json(service,{status:201});}