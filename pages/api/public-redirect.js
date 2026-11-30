import bundle from '../../V1.1/lib/publicRedirect.generated.json';
export default function handler(req,res){
 if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return res.status(405).end();}
 const slug=req.query.linkId;if(typeof slug!=='string'||!slug||slug.length>120||! /^[a-zA-Z0-9_-]+$/.test(slug)){res.setHeader('Cache-Control','private, no-store');return res.status(404).end('This page is unavailable.');}
 const api=(process.env.NODE_ENV==='development'&&process.env.NEXT_PUBLIC_V11_API_URL?process.env.NEXT_PUBLIC_V11_API_URL:process.env.NEXT_PUBLIC_API_URL)?.replace(new RegExp('/$'),'');
 if(!api){res.setHeader('Cache-Control','private, no-store');return res.status(503).end('This page is temporarily unavailable.');}
 const data=JSON.stringify({slug,api}).replaceAll('<',String.fromCharCode(92)+'u003c');
 res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Cache-Control','public, max-age=0, must-revalidate');res.setHeader('Vercel-CDN-Cache-Control','public, s-maxage=86400');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Robots-Tag','noindex, nofollow');
 return res.status(200).send('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Redirect Link</title><meta name="robots" content="noindex,nofollow"><link rel="icon" href="/favicon-v11.png"><style>body{margin:0;font-family:Arial,sans-serif}button{font:inherit}'+bundle.css+'</style></head><body><div id="redirect-root">'+bundle.loading+'</div><noscript>Please enable JavaScript to open this link.</noscript><script type="application/json" id="redirect-config">'+data+'</script><script defer src="'+bundle.script+'"></script></body></html>');
}
