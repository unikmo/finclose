import {cleanExpiredHostRows} from '../lib/host-store.ts';
if(process.argv[2]!=='--expire' || !process.env.FINBUKS_PRIVATE_ROOT) throw Error('explicit private root and --expire required');
console.log(JSON.stringify(cleanExpiredHostRows()));
