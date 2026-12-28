import type { NextConfig } from 'next';
const development = process.env.NODE_ENV === 'development';
const securityHeaders = [
 {key:'X-Content-Type-Options',value:'nosniff'},
 {key:'X-Frame-Options',value:'DENY'},
 {key:'Referrer-Policy',value:'no-referrer'},
 {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
 {key:'Cross-Origin-Opener-Policy',value:'same-origin'},
 {key:'Cross-Origin-Resource-Policy',value:'same-origin'},
 {key:'Content-Security-Policy',value:[
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'"+(development?" 'unsafe-eval'":""),
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'"+(development?" ws:":""),
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'"
 ].join('; ')}
];
const config:NextConfig={
 devIndicators:false,
 distDir:process.env.CAMPUS_AUDIT==='1'?'.next-audit':'.next',
 async headers() {
  const headers=[...securityHeaders];
  if(process.env.CAMPUS_HTTPS==='1')headers.push({key:'Strict-Transport-Security',value:'max-age=31536000'});
  if(process.env.CAMPUS_AUDIT==='1'&&process.env.CAMPUS_DATABASE_PATH?.endsWith('audit-only.sqlite'))
   headers.push({key:'X-Campus-Audit',value:'isolated'});
  return [{source:'/:path*',headers}];
 }
};
export default config;
