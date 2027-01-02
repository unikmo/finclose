import {NextRequest} from 'next/server';
import {productionGuard} from '../../../../lib/production-guard';
import {logoutManagedResponse} from '../../../../lib/managed-auth';
export async function POST(req:NextRequest){
 const denied=await productionGuard('account/logout',req);
 if(denied)return denied;
 return logoutManagedResponse(req);
}
