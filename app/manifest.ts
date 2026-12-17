import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name:"BharatX — India ka apna X", short_name:"BharatX",
    description:"Premium features free. Creators earn from 1M views.",
    start_url:"/", display:"standalone", background_color:"#ffffff", theme_color:"#ff9933",
    icons:[
      {src:"/icons/icon-192.png",sizes:"192x192",type:"image/png",purpose:"any"},
      {src:"/icons/icon-512.png",sizes:"512x512",type:"image/png",purpose:"any"},
      {src:"/icons/icon-maskable-512.png",sizes:"512x512",type:"image/png",purpose:"maskable"},
      {src:"/icon.svg",sizes:"any",type:"image/svg+xml"}] };
}
