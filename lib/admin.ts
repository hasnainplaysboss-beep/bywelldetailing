import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
const COOKIE="bywell_admin", TTL=60*60*12;
function sign(value:string){const secret=process.env.AUTH_SECRET;if(!secret||secret.length<32)throw new Error("AUTH_SECRET must be at least 32 characters.");return createHmac("sha256",secret).update(value).digest("hex");}
export function issueAdminCookie(response:NextResponse){const payload=String(Date.now()+TTL*1000);response.cookies.set(COOKIE,payload+"."+sign(payload),{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:TTL});}
export async function isAdmin(){const value=(await cookies()).get(COOKIE)?.value;if(!value)return false;const [payload,sig]=value.split(".");if(!payload||!sig||Number(payload)<Date.now())return false;const a=Buffer.from(sig),b=Buffer.from(sign(payload));return a.length===b.length&&timingSafeEqual(a,b);}
export function clearAdminCookie(response:NextResponse){response.cookies.set(COOKIE,"",{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:0});}
export function unauthorized(){return NextResponse.json({error:"Admin login required."},{status:401});}