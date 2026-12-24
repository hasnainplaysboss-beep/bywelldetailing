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
  const files = form.getAll("files").filter((item): item is File => item instanceof File);
  const legacyFile = form.get("file");
  if (files.length === 0 && legacyFile instanceof File) files.push(legacyFile);
  if (files.length === 0) return NextResponse.json({error:"Choose at least one image to upload."},{status:400});
  if (files.length > 20) return NextResponse.json({error:"Upload a maximum of 20 images at once."},{status:400});
  const invalid = files.find(file => !file.type.startsWith("image/") || file.size > 10*1024*1024 || file.size === 0);
  if (invalid) return NextResponse.json({error:!invalid.type.startsWith("image/")?"Only image files can be uploaded.":invalid.size>10*1024*1024?"Each image must be 10MB or smaller.":"One of the selected files is empty."},{status:400});
  const results = await Promise.all(files.map(async file => {
    try {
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
      if (!response.ok) return {name:file.name,success:false,error:data.error?.message??"Upload failed."};
      return {name:file.name,success:true,id:data.public_id,url:data.secure_url};
    } catch {
      return {name:file.name,success:false,error:"Upload failed. Please try again."};
    }
  }));
  const uploaded = results.filter(item => item.success);
  return NextResponse.json({uploaded,results,failed:results.length-uploaded.length},{status:uploaded.length===0?502:200});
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
