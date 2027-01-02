import {createHash} from 'node:crypto';
import type {PackRecord,PackStore} from './pack-store';
import {readPackInput} from './pack-lifecycle';

export async function archive(store:PackStore,id:string,company:string){
 const hit=await store.get(id);
 if(!hit||hit.record.company_id!==company||hit.record.pack_id!==id)throw Object.assign(Error('Unknown pack'),{status:404});
 const {record,input}=hit;
 const data=JSON.stringify({format:'Finbuks-workpaper-v1',status:'ARCHIVE_ONLY_NO_POSTING',record,request:readPackInput(input)},null,2);
 return {record,data,sha256:createHash('sha256').update(data).digest('hex')};
}
export async function confirmArchive(store:PackStore,id:string,company:string,hash:unknown){
 const a=await archive(store,id,company);
 if(hash!==a.sha256||!store.confirmArchive)throw Object.assign(Error('Choose the saved archive for this exact revision'),{status:409});
 await store.confirmArchive(a.record,a.sha256);
}
