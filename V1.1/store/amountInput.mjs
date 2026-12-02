// Commas and grouping spaces are formatting, not part of a price.
// Preserve decimal points and invalid characters so validation cannot silently change intent.
export function normalizeAmount(value){return String(value??'').replace(/[,\s\u00a0\u202f]/g,'');}
export function validAmount(value,{optional=false,positive=false}={}){
 const text=normalizeAmount(value);
 if(!text)return optional;
 return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text)&&Number.isFinite(Number(text))&&(positive?Number(text)>0:Number(text)>=0);
}
