import type { NextConfig } from 'next';
const config:NextConfig={
 devIndicators:false,
 distDir:process.env.CAMPUS_AUDIT==='1'?'.next-audit':'.next',
 async headers() {
  return process.env.CAMPUS_AUDIT==='1'&&process.env.CAMPUS_DATABASE_PATH?.endsWith('audit-only.sqlite')
   ?[{source:'/:path*',headers:[{key:'X-Campus-Audit',value:'isolated'}]}]:[];
 }
};
export default config;
