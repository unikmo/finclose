'use client';
import {useState} from 'react';
import Link from 'next/link';
export default function ResetPassword(){
 const [message,setMessage]=useState('');
 const [done,setDone]=useState(false);
 return <main className="home-shell month-end-home"><article className="solution-rail"><section className="solution-hero">
 <h1>Reset your Finbuks password</h1>
 {!done&&<form onSubmit={async event=>{
  event.preventDefault();
  const fields=new FormData(event.currentTarget);
  const token=location.hash.slice(1);
  if(!/^[a-f0-9]{64}$/.test(token)){setMessage('Open the link in your reset email.');return}
  try{
   const r=await fetch('/api/account/password-reset',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:fields.get('email'),password:fields.get('password'),token})});
   if(!r.ok||!(await r.json()).reset)throw Error();
   history.replaceState(null,'','/reset-password');setDone(true);setMessage('Password changed. Sign in again.');
  }catch{setMessage('Could not reset your password. Check the email address or request a new link.')}
 }}>
 <label>Email <input className="input" name="email" autoComplete="email" type="email" required/></label>
 <label>New password <input className="input" name="password" type="password" autoComplete="new-password" minLength={10} maxLength={256} required/></label>
 <button className="home-cta">Change password</button></form>}
 <p role="status">{message}</p><Link href="/start/balance-books">Return to sign in</Link>
 </section></article></main>
}
