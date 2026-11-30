export function publicCacheHeaders({req,query={},seconds=30}){
 const privateQuery=['preview','token','receipt','order','account','checkout','cart','code'];
 if(req?.headers?.authorization||privateQuery.some(k=>query[k]!==undefined))return {'Cache-Control':'private, no-store'};
 return {'Cache-Control':'public, max-age=0, must-revalidate','Vercel-CDN-Cache-Control':`public, s-maxage=${seconds}`};
}
export function cachePublicResponse(context,seconds=30){for(const [key,value] of Object.entries(publicCacheHeaders({...context,seconds})))context.res.setHeader(key,value);}
