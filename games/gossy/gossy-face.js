// ゴッシー（架空の人物）の似顔絵パーツ
// 架空の人物ゴッシーの似顔絵（SVGパーツ）
// 着せ替え（window.LOOK：shirt / glasses / hat / pet）
const SHIRT = { stripe: 'url(#st)', suit: '#17191f', lab: '#f2f2ef', aloha: 'url(#al)', hood: '#1d1f24' };
function face(o={}){
const g=o.glow||'#39ff7a', sm=o.smile||0, sq=o.squint||0;
const eh=1-sq*.75, br=sq*8;
const L=o.look||window.LOOK||{}, sh=L.shirt||'stripe';
return `
<g>
${sh==='hood'?'<path d="M96 300 Q90 70 256 56 Q422 70 416 300 Q420 380 360 400 L152 400 Q92 380 96 300Z" fill="#1d1f24"/>':''}
<!-- 首・シャツ -->
<path d="M196 330 L196 400 L316 400 L316 330Z" fill="#d9a57c"/>
<path d="M40 560 L60 450 Q100 390 196 375 L256 430 L316 375 Q412 390 452 450 L472 560Z" fill="${SHIRT[sh]||SHIRT.stripe}"/>
${sh==='suit'?'<path d="M196 372 L256 430 L316 372 L300 380 L256 420 L212 380Z" fill="#fff"/><path d="M248 425 L264 425 L270 470 L256 520 L242 470Z" fill="#b01818"/>':''}
${sh==='lab'?'<path d="M256 430 L256 560" stroke="#ccc" stroke-width="3"/><rect x="330" y="470" width="50" height="40" fill="none" stroke="#ccc" stroke-width="3"/>':''}
${sh!=='hood'?`<path d="M196 368 L256 430 L226 462 L178 392Z M316 368 L256 430 L286 462 L334 392Z" fill="${sh==='suit'?'#17191f':'#f4f4f2'}" stroke="#b9b9b9" stroke-width="3"/>`:'<path d="M200 380 L256 440 L312 380" fill="none" stroke="#333" stroke-width="8"/><path d="M236 440 v50 M276 440 v50" stroke="#aaa" stroke-width="4"/>'}
<!-- 耳 -->
<ellipse cx="140" cy="250" rx="20" ry="30" fill="#dba57a"/><ellipse cx="372" cy="250" rx="20" ry="30" fill="#dba57a"/>
<!-- 顔（丸く頬がふっくら） -->
<path d="M144 200 Q146 108 256 104 Q366 108 368 200 L374 266 Q376 336 322 364 Q290 382 256 382 Q222 382 192 362 Q136 336 138 266Z" fill="#e8b88e"/>
<path d="M330 150 Q366 200 362 270 Q356 330 312 362 Q344 300 340 230Z" fill="${g}" opacity=".22"/>
<path d="M150 270 Q160 340 220 372 Q190 330 182 280Z" fill="#000" opacity=".12"/>
<!-- ひげの剃り跡 -->
<path d="M196 318 Q256 396 316 318 Q300 360 256 364 Q212 360 196 318Z" fill="#6d5a4c" opacity=".28"/>
<path d="M222 306 Q256 296 290 306 Q256 314 222 306Z" fill="#6d5a4c" opacity=".3"/>
<!-- 髪（短めでぼさっと） -->
<path d="M140 222 Q128 120 196 92 Q256 66 318 90 Q384 116 372 222 Q366 180 350 160 Q344 186 330 170 Q312 150 300 160 Q284 140 266 158 Q248 138 232 156 Q214 140 200 160 Q186 150 176 172 Q160 162 156 186 Q146 196 140 222Z" fill="#17181a"/>
<path d="M150 150 Q150 96 200 86 Q190 70 220 74 Q236 58 262 68 Q290 58 304 76 Q340 74 344 98 Q372 110 368 150 Q330 120 256 116 Q190 118 150 150Z" fill="#17181a"/>
<!-- 眉（目を細めると内側が下がる） -->
<path d="M180 ${212-sm*2} Q206 ${198+br*.3} 236 ${208+br}" stroke="#202020" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M276 ${206+br} Q306 ${194+br*.3} 334 ${206-sm*2}" stroke="#202020" stroke-width="10" fill="none" stroke-linecap="round"/>
<!-- 目 -->
<path d="M188 240 Q210 ${240-14*eh} 234 238 Q212 ${240+8*eh} 188 240Z" fill="#fff"/><circle cx="213" cy="${239-2*sq}" r="${7-2*sq}" fill="#1a1a1a"/>
<path d="M186 236 Q210 ${236-14*eh} 236 236" stroke="#2a1d16" stroke-width="${5+sq*2}" fill="none"/>
<path d="M278 236 Q302 ${238-14*eh} 326 238 Q302 ${238+8*eh} 278 236Z" fill="#fff"/><circle cx="302" cy="${237-2*sq}" r="${7-2*sq}" fill="#1a1a1a"/>
<path d="M276 234 Q302 ${234-14*eh} 328 234" stroke="#2a1d16" stroke-width="${5+sq*2}" fill="none"/>
<path d="M190 ${250-sm*3} Q210 ${258-sm*2} 232 ${250-sm*3} M280 ${248-sm*3} Q302 ${256-sm*2} 324 ${248-sm*3}" stroke="#b07c58" stroke-width="${3+sm*2}" fill="none"/>
<!-- 目の下の影 -->
<path d="M188 ${252} Q212 ${262+sq*4} 236 ${252} M276 ${250} Q302 ${260+sq*4} 326 ${250}" stroke="#5a3a2a" stroke-width="4" opacity="${sq*.5}" fill="none"/>
<!-- 頬（笑うと上がる） -->
<ellipse cx="196" cy="${300-sm*10}" rx="26" ry="16" fill="#d9a07a" opacity="${sm*.6}"/><ellipse cx="318" cy="${298-sm*10}" rx="26" ry="16" fill="#d9a07a" opacity="${sm*.6}"/>
<!-- 鼻 -->
<path d="M256 244 Q252 276 240 290 Q256 302 274 290 Q262 276 260 244" fill="#d39c72"/>
<path d="M238 290 Q244 298 252 294 M262 294 Q270 298 276 290" stroke="#8a5a3c" stroke-width="3" fill="none"/>
<!-- 口（笑みが広がり、歯がのぞく） -->
${sm>.45?`<path d="M${224-sm*14} ${326-sm*14} Q256 ${328-sm*4} ${296+sm*12} ${318-sm*18} Q258 ${334+sm*28} ${224-sm*14} ${326-sm*14}Z" fill="#3a1410"/>
<path d="M${226-sm*12} ${326-sm*13} Q256 ${329-sm*4} ${294+sm*11} ${318-sm*17} Q258 ${334+sm*18} ${226-sm*12} ${326-sm*13}Z" fill="#f4efe2"/>`:''}
<path d="M${224-sm*14} ${326-sm*14} Q256 ${332-sm*4} ${296+sm*12} ${318-sm*18}" stroke="#7a4a36" stroke-width="5" fill="none" stroke-linecap="round"/>
${gear(L)}
</g>`;}
function gear(L){
  let h='';
  if(L.glasses==='black') h+='<g fill="none" stroke="#111" stroke-width="7"><rect x="178" y="220" width="66" height="40" rx="10"/><rect x="270" y="218" width="66" height="40" rx="10"/><path d="M244 238 h26 M178 236 l-34 -6 M336 234 l34 -6"/></g>';
  if(L.glasses==='sun') h+='<g fill="#0b0b0b" stroke="#000" stroke-width="5"><path d="M176 222 h70 q-2 40 -36 40 q-34 0 -34 -40Z"/><path d="M268 220 h70 q0 40 -34 40 q-34 0 -36 -40Z"/><path d="M246 230 h22 M176 226 l-32 -6 M338 224 l32 -6" fill="none"/></g><path d="M190 228 l14 0" stroke="#666" stroke-width="4"/>';
  if(L.glasses==='mono') h+='<circle cx="302" cy="238" r="30" fill="none" stroke="#d4af37" stroke-width="6"/><path d="M330 250 Q360 330 340 400" fill="none" stroke="#d4af37" stroke-width="3"/>';
  if(L.hat==='fedora') h+='<ellipse cx="256" cy="132" rx="160" ry="30" fill="#2a2a2e"/><path d="M160 132 Q166 52 256 48 Q346 52 352 132Z" fill="#323238"/><path d="M164 112 Q256 124 348 112 L350 130 Q256 142 162 130Z" fill="#7a1010"/>';
  if(L.hat==='knit') h+='<path d="M140 168 Q140 40 256 36 Q372 40 372 168Z" fill="#a33"/><rect x="134" y="150" width="244" height="36" rx="16" fill="#822"/><circle cx="256" cy="34" r="22" fill="#c55"/><g stroke="#922" stroke-width="5">'+[170,200,230,260,290,320,350].map(x=>`<path d="M${x} 154 v28"/>`).join('')+'</g>';
  if(L.hat==='crown') h+='<path d="M170 140 L182 60 L220 104 L256 44 L292 104 L330 60 L342 140Z" fill="#e8b923" stroke="#a07800" stroke-width="5"/><circle cx="256" cy="80" r="10" fill="#d22"/><circle cx="200" cy="112" r="7" fill="#29f"/><circle cx="312" cy="112" r="7" fill="#29f"/>';
  return h;
}
// 黒猫（目が光る）
function petCat(x,y,k=1){return `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 Q-4 -40 14 -58 L10 -84 L30 -66 Q40 -70 50 -66 L70 -84 L66 -58 Q84 -40 80 0Z" fill="#050505" stroke="#39ff7a" stroke-opacity=".35" stroke-width="2"/><path d="M80 -6 Q118 -10 110 -50" fill="none" stroke="#050505" stroke-width="9" stroke-linecap="round"/><ellipse cx="26" cy="-42" rx="6" ry="4" fill="#ffd400"/><ellipse cx="54" cy="-42" rx="6" ry="4" fill="#ffd400"/><path d="M26 -45 v6 M54 -45 v6" stroke="#000" stroke-width="2"/></g>`;}
function hands(){return `
<g fill="#e3ad84" stroke="#8a5a3c" stroke-width="3">
<path d="M120 560 Q150 470 220 440 L250 380 Q258 372 262 386 L250 450 L200 560Z"/>
<path d="M392 560 Q362 470 292 440 L262 380 Q254 372 250 386 L262 450 L312 560Z"/>
<path d="M226 440 L246 392 M236 452 L252 404 M286 440 L266 392 M276 452 L260 404" fill="none" stroke-width="3"/>
</g>`;}
const defs=`<defs><pattern id="st" width="22" height="22" patternUnits="userSpaceOnUse"><rect width="22" height="22" fill="#e6ece6"/><rect width="9" height="22" fill="#2f7353"/></pattern>
<pattern id="al" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#d9542b"/><g fill="#ffe9a8"><circle cx="15" cy="15" r="7"/><circle cx="23" cy="11" r="5"/><circle cx="9" cy="10" r="5"/><circle cx="45" cy="44" r="7"/><circle cx="52" cy="38" r="5"/></g><path d="M30 30 q10 -14 22 -6 q-10 4 -22 6Z M2 50 q8 -10 18 -4Z" fill="#2f8a4c"/></pattern>
<radialGradient id="bg" cx="70%" cy="20%" r="90%"><stop offset="0" stop-color="#1f5a3e"/><stop offset="1" stop-color="#020604"/></radialGradient></defs>`;
