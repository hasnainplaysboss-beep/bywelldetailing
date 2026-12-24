"use client";
import "./portfolio.css";
import {useEffect,useState} from "react";
import Link from "next/link";
type Photo={id:string;url:string;createdAt:string};
export default function PortfolioPage(){
 const [photos,setPhotos]=useState<Photo[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState("");
 useEffect(()=>{fetch("/api/portfolio",{cache:"no-store"}).then(async r=>{const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load portfolio.");setPhotos(d);}).catch(e=>setError(e.message)).finally(()=>setLoading(false));},[]);
 return <main className="portfolio-page"><header className="portfolio-header"><Link href="/" className="portfolio-back">← Bywell Detailing</Link><span>OUR WORK</span><h1>THE PORTFOLIO</h1><p>Real results. Professional finishes. Take a look at some of our detailing work.</p><Link className="portfolio-book" href="/#booking">Book your valet →</Link></header><section className="portfolio-gallery">{loading?<p>Loading photos…</p>:error?<p>{error}</p>:photos.length===0?<div className="portfolio-empty"><h2>Our work will be here soon.</h2><p>Check back to see the latest Bywell Detailing transformations.</p></div>:photos.map(photo=><a className="portfolio-photo" href={photo.url} target="_blank" rel="noreferrer" key={photo.id}><img src={photo.url} alt="Bywell Detailing vehicle detailing work" loading="lazy"/></a>)}</section><footer className="portfolio-footer"><Link href="/">BYWELL DETAILING</Link><span>PROFESSIONAL VALETING & DETAILING</span></footer></main>;
}
