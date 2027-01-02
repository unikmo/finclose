const net=require('node:net');
const connect=net.Socket.prototype.connect;
net.Socket.prototype.connect=function(...args){
 const opt=Array.isArray(args[0])?args[0][0]:args[0];
 const host=opt?.host||args[1];
 if(!['127.0.0.1','::1','localhost'].includes(host)){
  process.stderr.write('OUTBOUND_DENIED\n');throw Error('Offline rehearsal');
 }
 return connect.apply(this,args);
};
