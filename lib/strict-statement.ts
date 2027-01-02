function fail(message:string,status=400):never {
  throw Object.assign(new Error(message),{status});
}

// Only the authenticated statement endpoints use this restricted CSV dialect.
// Parse boundaries before passing text to the existing bank-format importer.
export function validateStatement(value:unknown) {
  if(typeof value!=='string'||!value.trim()) fail('CSV required');
  if(value.length>2_000_000||new TextEncoder().encode(value).length>2_000_000) fail('CSV exceeds 2 MB',413);
  const csv=value.replace(/^\uFEFF/,'');
  if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\ufffd\ufeff\ud800-\udfff]/u.test(csv)||/^\s*(?:%PDF|PK\x03|<)/i.test(csv)) fail('Expected plain UTF-8 CSV');
  const lines=csv.replace(/\r\n/g,'\n').replace(/\n$/,'').split('\n');
  if(lines.length<2||lines.length>20001||csv.replace(/\r\n/g,'').includes('\r')) fail('Invalid CSV row count or line endings');
  const delimiter=lines[0].match(/[,;\t]/)?.[0];
  if(!delimiter) fail('CSV header required');
  let width=0;
  for(const line of lines) {
    let quoted=false, closed=false, field='', count=0;
    for(let i=0;i<=line.length;i++) {
      const c=line[i];
      if(quoted) {
        if(c===undefined) fail('Unclosed CSV quote');
        if(c==='"') {
          if(line[i+1]==='"'){field+='"';i++;}
          else {quoted=false;closed=true;}
        } else field+=c;
      } else if(c===delimiter||c===undefined) {
        const text=field.normalize('NFKC').replace(/^[\s\p{Cf}]+/u,'');
        if(/^[=+@-]/.test(text)&&!/^[-+]?\d+(?:[.,]\d+)?$/.test(text)) fail('Spreadsheet formula rejected');
        if(++count>128) fail('Too many CSV columns');
        field='';closed=false;
      } else if(closed) fail('Invalid text after quoted field');
      else if(c==='"'&&!field) quoted=true;
      else if(c==='"') fail('Unexpected CSV quote');
      else field+=c;
      if(field.length>8192) fail('CSV field too long');
    }
    if(!width) width=count;
    if(width<2||count!==width) fail('Inconsistent CSV columns');
  }
}

export async function boundedJsonText(req:Request,max:number) {
  if(!/^application\/json(?:\s*;\s*charset="?utf-8"?)?$/i.test(req.headers.get('content-type')||'')||req.headers.has('content-encoding')) fail('Expected uncompressed JSON',415);
  if(Number(req.headers.get('content-length'))>max) fail('Request too large',413);
  const reader=req.body?.getReader();
  if(!reader) fail('Request body required');
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0,raw='';
  try {
    for(;;){
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>max){await reader.cancel();fail('Request too large',413);}
      raw+=decoder.decode(value,{stream:true});
    }
    return raw+decoder.decode();
  } catch(e) {
    if(e instanceof TypeError) fail('Invalid UTF-8');
    throw e;
  } finally {reader.releaseLock();}
}
