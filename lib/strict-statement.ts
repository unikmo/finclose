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
  if(/\r(?!\n)/.test(csv))fail('Bare carriage return');
  const data=csv.replace(/\r\n/g,'\n').replace(/\n$/,'');
  let delimiter='',field='',quoted=false,closed=false,line=1;
  const rows:string[][]=[],starts=[1];
  let cells:string[]=[];
  for(let i=0;i<=data.length;i++){
    const ch=data[i];
    if(quoted){
      if(ch===undefined)fail('Unclosed quote');
      if(ch==='"'){
        if(data[i+1]==='"'){field+='"';i++}
        else {quoted=false;closed=true}
      }else{field+=ch;if(ch==='\n')line++}
    }else{
      if(!delimiter&&[',',';','\t'].includes(ch))delimiter=ch;
      if(ch===undefined||ch==='\n'||ch===delimiter){
        const text=field.normalize('NFKC').replace(/^[\s\p{Cf}]+/u,'');
        if(/^[=+@-]/.test(text)&&!/^[-+]?\d+(?:[.,]\d+)?$/.test(text))fail('Spreadsheet formula rejected');
        if(cells.length>=128)fail('Too many columns');
        cells.push(field);field='';closed=false;
        if(ch!==delimiter){
          if(!delimiter||cells.length<2||(rows.length&&cells.length!==rows[0].length))fail('Inconsistent columns');
          if(rows.length>=20001)fail('Too many rows',413);
          rows.push(cells);cells=[];
          if(ch==='\n')starts.push(++line);
        }
      }else if(closed)fail('Unexpected text after quote');
      else if(ch==='"'){if(field)fail('Unexpected quote');quoted=true}
      else field+=ch;
    }
    if(field.length>8192)fail('CSV field too long');
  }
  return {rows,starts,delimiter};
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
