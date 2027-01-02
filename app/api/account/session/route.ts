import {NextRequest,NextResponse} from 'next/server';
import {productionGuard} from '../../../../lib/production-guard';
import {currentManagedUser} from '../../../../lib/managed-auth';
import {runtimeMode} from '../../../../lib/runtime-mode';
export const dynamic='force-dynamic';
export async function GET(req:NextRequest){
 const denied=await productionGuard('account/session',req);
 if(denied)return denied;
 const user=await currentManagedUser(req);
 return NextResponse.json({authenticated:!!user,user,company_id:user&&runtimeMode()==='PRODUCTION'?'csv_'+user.user_id:undefined},{headers:{'Cache-Control':'no-store'}});
}
