import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name:"BharatX — India's own X", short_name:"BharatX",
    description:"Premium features free. Creators earn from 1M views.",
    start_url:"/", display:"standalone", background_color:"#050510", theme_color:"#ff7a00",
    icons:[
      {src:"/icons/icon-192.jpg",sizes:"192x192",type:"image/jpeg",purpose:"any"},
      {src:"/icons/icon-512.jpg",sizes:"512x512",type:"image/jpeg",purpose:"any"},
      {src:"/icons/icon-maskable-512.jpg",sizes:"512x512",type:"image/jpeg",purpose:"maskable"}] };
}
