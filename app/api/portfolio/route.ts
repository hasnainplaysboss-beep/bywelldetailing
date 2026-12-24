import { NextRequest, NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { isAdmin, unauthorized } from "@/lib/admin";

export const runtime = "nodejs";
const cloud = () => process.env.CLOUDINARY_CLOUD_NAME;
const key = () => process.env.CLOUDINARY_API_KEY;
const secret = () => process.env.CLOUDINARY_API_SECRET;
function signature(params: Record<string,string>) {
  const value = Object.keys(params).sort().map(k => k+"="+params[k]).join("&");
  return createHash("sha1").update(value+secret()).digest("hex");
}
export async function GET() {
  if (!cloud() || !key() || !secret()) return NextResponse.json({error:"Portfolio storage is not configured."},{status:503});
  const url = new URL("https://api.cloudinary.com/v1_1/"+cloud()+"/resources/image");
  url.searchParams.set("type","upload");
  url.searchParams.set("prefix","bywell-detailing/portfolio/");
  url.searchParams.set("max_results","100");
  const auth = Buffer.from(key()+":"+secret()).toString("base64");
  const response = await fetch(url,{headers:{Authorization:"Basic "+auth},cache:"no-store"});
  const data = await response.json();
  if (!response.ok) return NextResponse.json({error:"Could not load portfolio images."},{status:502});
  return NextResponse.json((data.resources??[]).map((item:any)=>({id:item.public_id,url:item.secure_url,createdAt:item.created_at})));
}
export async function POST(request: NextRequest) {
  if (!(await isAdmin())) return unauthorized();
  if (!cloud() || !key() || !secret()) return NextResponse.json({error:"Cloudinary is not configured."},{status:503});
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) return NextResponse.json({error:"Choose an image to upload."},{status:400});
  if (!file.type.startsWith("image/")) return NextResponse.json({error:"Only image files can be uploaded."},{status:400});
  if (file.size > 10*1024*1024) return NextResponse.json({error:"Each image must be 10MB or smaller."},{status:400});
  const timestamp = String(Math.floor(Date.now()/1000));
  const params = {folder:"bywell-detailing/portfolio",timestamp};
  const body = new FormData();
  body.set("file",file);
  body.set("folder",params.folder);
  body.set("timestamp",timestamp);
  body.set("api_key",key()!);
  body.set("signature",signature(params));
  const response = await fetch("https://api.cloudinary.com/v1_1/"+cloud()+"/image/upload",{method:"POST",body});
  const data = await response.json();
  if (!response.ok) return NextResponse.json({error:data.error?.message??"Upload failed."},{status:502});
  return NextResponse.json({id:data.public_id,url:data.secure_url});
}
export async function DELETE(request: NextRequest) {
  if (!(await isAdmin())) return unauthorized();
  if (!cloud() || !key() || !secret()) return NextResponse.json({error:"Cloudinary is not configured."},{status:503});
  const {id} = await request.json();
  if (typeof id!=="string" || !id.startsWith("bywell-detailing/portfolio/")) return NextResponse.json({error:"Invalid portfolio image."},{status:400});
  const timestamp=String(Math.floor(Date.now()/1000));
  const params={public_id:id,timestamp};
  const body=new URLSearchParams({...params,api_key:key()!,signature:signature(params)});
  const response=await fetch("https://api.cloudinary.com/v1_1/"+cloud()+"/image/destroy",{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body});
  const data=await response.json();
  if(!response.ok || data.result!=="ok") return NextResponse.json({error:"Could not delete image."},{status:502});
  return NextResponse.json({success:true});
}
