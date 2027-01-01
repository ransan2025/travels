(()=>{
 "use strict";
 const $=id=>document.getElementById(id),pay=$("pay"),check=$("check");
 const valid=/^(TEST|LIVE)\.[a-f0-9]{32}\.[A-Za-z0-9_-]{43}$/;
 const token=location.hash.slice(1),env=token.split(".")[0];
 const money=n=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",minimumFractionDigits:0}).format(n/100);
 const time=n=>new Date(n).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"medium",timeStyle:"short"})+" IST";
 let busy=false,launched=false,expires=0,timer,scriptPromise,expected;
 function status(text,tone=""){ $("status").textContent=text;$("status").dataset.tone=tone; }
 function lock(on){busy=on;pay.disabled=check.disabled=on;}
 async function request(op,proof){
  const controller=new AbortController(),deadline=setTimeout(()=>controller.abort(),45000);
  try{
   const url=new URL(getRanSanApiUrl());url.searchParams.set("env",env);
   const res=await fetch(url.href,{method:"POST",cache:"no-store",referrerPolicy:"no-referrer",signal:controller.signal,
    headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({action:"rsPaymentPage",env,token,op,proof})});
   if(!res.ok)throw Error();
   const r=await res.json();
   if(!r.success)return {error:r.message||"We could not read your payment request."};
   if(r.env!==env)throw Error();
   return r;
  }catch(_){return {error:"The payment service did not respond. Check your payment status before trying again."};}
  finally{clearTimeout(deadline);}
 }
 function show(r){
  clearTimeout(timer);pay.hidden=true;check.hidden=false;check.textContent="Check Payment";
  if(r.error){
   $("title").textContent="Status unavailable";status(r.error+" If your account was debited, do not pay again.","error");return;
  }
  $("detail").hidden=!["ACTIVE","PAID"].includes(r.status);
  $("ref").textContent=r.bookingId?"Booking ID · "+r.bookingId:"RanSan Travels · Secure checkout";
  if(!$("detail").hidden){
   for(const k of ["total","paid","amount"])$(k).textContent=money(r[k]);
   $("amountLabel").textContent=r.status==="PAID"?"Payment received":"Outstanding balance";
   $("expiry").textContent=r.status==="PAID"?"Receipt · "+r.receipt:"Link expires "+time(r.expires);
  }
  if(r.status==="PAID"){
   $("title").textContent="Payment received";check.hidden=true;
   status("Thank you. Your payment has been verified and recorded against this booking. Keep the receipt number for your records.","paid");return;
  }
  if(r.status!=="ACTIVE"){
   const labels={VERIFYING:"Confirming payment",REVIEW:"Payment under review",CHANGED:"Booking balance changed",EXPIRED:"This link has expired",CANCELLED:"This link was cancelled"};
   $("title").textContent=labels[r.status]||"Link unavailable";
   check.hidden=!r.started;
   status(r.started?"If you have already paid, check the status or contact RanSan. Please do not pay again.":"Contact RanSan for an updated payment request.","error");return;
  }
  const awaiting=["authorized","captured","attempted","paid","pending"].includes(r.gateway);
  $("title").textContent=awaiting?"Confirming payment":"Review your payment";
  expires=r.expires;expected={amount:r.amount,id:r.bookingId};
  if(awaiting){status("Razorpay is processing your payment. Check the status again in a few minutes. Do not pay twice.");return;}
  pay.textContent="Pay "+money(r.amount)+" with Razorpay →";pay.hidden=false;
  status(env==="TEST"?"TEST checkout · Use test payment details only.":r.gateway==="failed"?"The last attempt failed. Confirm your bank has not debited you before retrying.":"Check the booking ID and amount before opening Razorpay.");
  if(expires>Date.now())timer=setTimeout(()=>{if(!busy&&!launched)refresh("view")},Math.min(expires-Date.now()+1500,900000));
 }
 async function refresh(op="check",proof){
  if(busy||launched)return;
  lock(true);pay.hidden=true;status(op==="verify"?"Verifying your payment with Razorpay…":"Checking the current status…");
  try{show(await request(op,proof));}finally{lock(false);}
 }
 function loadCheckout(){
  if(window.Razorpay)return Promise.resolve();
  if(!scriptPromise)scriptPromise=new Promise((resolve,reject)=>{
    const s=document.createElement("script");s.src="https://checkout.razorpay.com/v1/checkout.js";s.referrerPolicy="no-referrer";
    s.onload=()=>window.Razorpay?resolve():reject();s.onerror=reject;document.head.append(s);
  }).catch(()=>{scriptPromise=null;throw Error();});
  return scriptPromise;
 }
 async function checkout(){
  if(busy||launched||pay.hidden)return;
  lock(true);clearTimeout(timer);status("Checking the amount and preparing checkout…");
  try{
   await loadCheckout();
   const order=await request("start");
   if(order.error){lock(false);show(order);return;}
   if(!order.keyId?.startsWith("rzp_"+env.toLowerCase()+"_")||!order.orderId||order.currency!=="INR"||!Number.isSafeInteger(order.amount)||order.amount<100||order.amount!==expected.amount||order.bookingId!==expected.id)throw Error();
   let completed=false;
   const finish=(op,proof)=>{
    if(completed)return;
    completed=true;launched=false;lock(false);refresh(op,proof);
   };
   const widget=new window.Razorpay({key:order.keyId,order_id:order.orderId,amount:order.amount,currency:"INR",
     name:"RanSan Travels",description:"Booking "+order.bookingId,theme:{color:"#2455b6"},
     handler:p=>finish("verify",{razorpay_order_id:p.razorpay_order_id,razorpay_payment_id:p.razorpay_payment_id,razorpay_signature:p.razorpay_signature}),
     modal:{ondismiss:()=>finish("check")}});
   launched=true;widget.open();
  }catch(_){launched=false;lock(false);show({error:"Unable to open Razorpay. Check your connection and payment status."});}
 }
 if(!valid.test(token)){
   $("title").textContent="Link unavailable";status("Open the complete private link from your RanSan payment message.","error");return;
 }
 $("env").hidden=env!=="TEST";
 check.addEventListener("click",()=>refresh());pay.addEventListener("click",checkout);
 window.addEventListener("pageshow",e=>{if(e.persisted)refresh()});
 window.addEventListener("hashchange",()=>location.reload());
 refresh("view");
})();
