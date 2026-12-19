/** @type {import('next').NextConfig} */
const nextConfig={async headers(){return[
{source:"/next.html",headers:[
{key:"X-Frame-Options",value:"SAMEORIGIN"},{key:"X-Content-Type-Options",value:"nosniff"},
{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
{key:"Permissions-Policy",value:"camera=(), microphone=(self), geolocation=()"},
{key:"Strict-Transport-Security",value:"max-age=63072000; includeSubDomains; preload"},
{key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.tailwindcss.com https://unpkg.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: https:; connect-src 'self' https:; font-src 'self' data: https://fonts.gstatic.com; frame-ancestors 'self';"}
]},
{source:"/((?!next\\.html$).*)",headers:[
{key:"X-Frame-Options",value:"DENY"},{key:"X-Content-Type-Options",value:"nosniff"},
{key:"Referrer-Policy",value:"strict-origin-when-cross-origin"},
{key:"Permissions-Policy",value:"camera=(), microphone=(self), geolocation=()"},
{key:"Strict-Transport-Security",value:"max-age=63072000; includeSubDomains; preload"},
{key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self' https:; font-src 'self' data:;"}
]}]}};
export default nextConfig;
