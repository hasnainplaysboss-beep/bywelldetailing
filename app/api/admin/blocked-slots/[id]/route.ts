import { NextRequest,NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdmin,unauthorized } from "@/lib/admin";
export async function DELETE(_req:NextRequest,{params}:{params:Promise<{id:string}>}){if(!(await isAdmin()))return unauthorized();const {id}=await params;await prisma.blockedSlot.delete({where:{id}});return NextResponse.json({ok:true});}
