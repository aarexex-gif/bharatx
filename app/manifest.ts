import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name:"BharatX — India ka apna X", short_name:"BharatX",
    description:"Premium features free. Creators earn from 1M views.",
    start_url:"/", display:"standalone", background_color:"#000000", theme_color:"#ff9933",
    icons:[{src:"/icon.svg",sizes:"any",type:"image/svg+xml"}] };
}
