/* 更新のお知らせ。画面に戻ったときと30分おきに公開中の版を確かめ、新しければ上に出す。
   版の番号は、各ページの update.js?v=◯（tools/bump_version.py が公開前に上げる）。
   問題を解いている途中（window.busy() が true）には出さない。記録は消えない */
(()=>{
const ver=t=>+((/update\.js\?v=(\d+)/.exec(t)||[0,0])[1]),V=ver(document.currentScript.src),page=location.pathname;
let found=false,last=0,bar=null,going=false;
const css=document.createElement("style");
css.textContent=`.upd{position:sticky;top:0;z-index:6;background:#FBDD8C;color:#4A382E;border-bottom:2px solid #F4B73E;padding:calc(8px + env(safe-area-inset-top)) 14px 8px}.upd[hidden]{display:none}.upd div{max-width:612px;margin:auto;display:flex;align-items:center;justify-content:space-between;gap:12px}.upd b{display:block;word-break:keep-all;font-size:1rem;line-height:1.4}.upd small{display:block;font-size:.85rem;line-height:1.4}.upd button{flex:none;min-height:44px;padding:0 18px;border:0;border-radius:99px;background:#4A382E;color:#fff;font:inherit;font-weight:800}.upd button:disabled{opacity:.6}`;
document.head.append(css);
function show(){
  if(!found)return;
  if(!bar){bar=document.createElement("div");bar.className="upd";bar.setAttribute("role","status");
    bar.innerHTML='<div><span><b>アプリが<wbr>新しくなりました</b><small>記録はそのまま残ります</small></span><button type="button">更新する</button></div>';
    bar.querySelector("button").onclick=update;document.body.prepend(bar)}
  bar.hidden=!going&&!!(window.busy&&window.busy());
}
async function check(){
  if(found||!navigator.onLine||document.hidden||Date.now()-last<6e4)return;last=Date.now();
  try{const r=await fetch(page+"?check",{cache:"no-store"});if(r.ok&&ver(await r.text())>V){found=true;show()}}catch(e){}
}
/* このページと、ここから行けるページ、その問題データを取り直してから読み込み直す */
async function update(){
  if(going)return;going=true;const b=bar.querySelector("button");b.disabled=true;b.textContent="更新中…";
  const get=u=>fetch(u,{cache:"reload"}).then(r=>r.ok?r.text():"").catch(()=>"");
  const pages=new Set([page]);document.querySelectorAll("a[href]").forEach(a=>{const h=a.getAttribute("href");if(h==="./"||/^[\w-]+\.html$/.test(h))pages.add(new URL(h,location.href).pathname)});
  const all=Promise.all([...pages].map(async u=>Promise.all([...(await get(u)).matchAll(/<script src="([\w-]+\.js[^"]*)"/g)].map(m=>get(m[1])))));
  await Promise.race([all,new Promise(r=>setTimeout(r,8000))]);location.reload();
}
document.addEventListener("visibilitychange",check);addEventListener("pageshow",check);setInterval(check,18e5);
document.addEventListener("click",()=>setTimeout(show,0));addEventListener("hashchange",()=>setTimeout(show,0));
})();
