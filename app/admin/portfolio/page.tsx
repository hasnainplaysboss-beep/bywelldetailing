"use client";
import {useEffect,useState,ChangeEvent} from "react";
import Link from "next/link";
import "./portfolio.css";
type Photo={id:string;url:string;createdAt?:string};
export default function AdminPortfolio(){
 const [ready,setReady]=useState(false),[photos,setPhotos]=useState<Photo[]>([]),[file,setFile]=useState<File|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState("");
 async function load(){const r=await fetch("/api/portfolio",{cache:"no-store"});if(r.ok)setPhotos(await r.json());}
 useEffect(()=>{fetch("/api/admin/session").then(r=>r.json()).then(d=>{if(d.authenticated){setReady(true);void load();}else window.location.href="/";});},[]);
 async function upload(){if(!file)return;setBusy(true);setMessage("");try{const body=new FormData();body.set("file",file);const r=await fetch("/api/portfolio",{method:"POST",body});const d=await r.json();if(!r.ok)throw new Error(d.error||"Upload failed.");setFile(null);const picker=document.getElementById("portfolio-file") as HTMLInputElement|null;if(picker)picker.value="";await load();setMessage("Photo uploaded successfully.");}catch(e){setMessage(e instanceof Error?e.message:"Upload failed.");}finally{setBusy(false);}}
 async function remove(id:string){if(!confirm("Delete this portfolio photo?"))return;setMessage("");const r=await fetch("/api/portfolio",{method:"DELETE",headers:{"Content-Type":"application/json"},body:JSON.stringify({id})});const d=await r.json();if(!r.ok){setMessage(d.error||"Could not delete photo.");return;}setPhotos(p=>p.filter(x=>x.id!==id));setMessage("Photo deleted.");}
 if(!ready)return <main className="admin-portfolio"><p>Checking admin login…</p></main>;
 return <main className="admin-portfolio"><header><div><span>BYWELL DETAILING</span><h1>Portfolio photos</h1><p>Upload the photos customers will see in your public portfolio.</p></div><Link href="/admin">← Back to admin</Link></header><section className="portfolio-upload"><label htmlFor="portfolio-file">Choose a photo</label><input id="portfolio-file" type="file" accept="image/*" onChange={(e:ChangeEvent<HTMLInputElement>)=>setFile(e.target.files?.[0]??null)}/><small>JPG, PNG, WebP and other image formats · maximum 10MB per photo.</small><button disabled={!file||busy} onClick={upload}>{busy?"Uploading…":"Upload photo"}</button>{message&&<p role="status">{message}</p>}</section><h2>Published photos ({photos.length})</h2><div className="admin-portfolio-grid">{photos.map(p=><article key={p.id}><img src={p.url} alt="Portfolio upload"/><button onClick={()=>remove(p.id)}>Delete photo</button></article>)}</div>{photos.length===0&&<p>No photos uploaded yet.</p>}</main>;
}
