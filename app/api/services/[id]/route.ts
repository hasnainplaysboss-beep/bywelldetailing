import { NextRequest,NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isAdmin,unauthorized } from "@/lib/admin";
type Ctx={params:{id:string}};
export async function PATCH(req:NextRequest,ctx:Ctx){
 if(!(await isAdmin()))return unauthorized();
 const {id}=ctx.params,b=await req.json(),data:Prisma.ServiceUpdateInput={};
 if(typeof b.name==="string"&&b.name.trim())data.name=b.name.trim();
 if(typeof b.description==="string")data.description=b.description;
 if(typeof b.duration==="string")data.duration=b.duration;
 if(typeof b.active==="boolean")data.active=b.active;
 if(Number.isInteger(b.pricePence)&&b.pricePence>=0)data.pricePence=b.pricePence;
 const service=await prisma.service.update({where:{id},data});
 return NextResponse.json(service);
}
export async function DELETE(_req:NextRequest,ctx:Ctx){
 if(!(await isAdmin()))return unauthorized();
 const {id}=ctx.params,count=await prisma.booking.count({where:{serviceId:id}});
 if(count){await prisma.service.update({where:{id},data:{active:false}});return NextResponse.json({archived:true});}
 await prisma.service.delete({where:{id}});
 return NextResponse.json({deleted:true});
}