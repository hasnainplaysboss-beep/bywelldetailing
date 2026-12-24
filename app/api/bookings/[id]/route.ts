import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin, unauthorized } from "@/lib/admin";
type Ctx={params:Promise<{id:string}>};
export async function PATCH(req:NextRequest,ctx:Ctx){
 if(!(await isAdmin())) return unauthorized();
 const {id}=await ctx.params, body=await req.json();
 if(body.status!=="CANCELLED") return NextResponse.json({error:"Unsupported status."},{status:400});
 const booking=await prisma.booking.update({where:{id},data:{status:"CANCELLED",slotKey:null}});
 return NextResponse.json({id:booking.id,status:booking.status});
}