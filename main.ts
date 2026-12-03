import fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:u='/output'}=process.env;
const TOK=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_]\w*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const E=c=>({e:c}),H=v=>v?.e;
const _v='#VALUE!',_d='#DIV/0!',_n='#NUM!',_a='#N/A',_r='#REF!',_m='#NAME?';
const isN=v=>typeof v=='number',isS=v=>typeof v=='string',isB=v=>typeof v=='boolean';
function p2(src){const ts=[...src.matchAll(TOK)],R=[];let i=0;const op=v=>ts[i]?.[5]===v;const bin=(n,o)=>()=>{let a=n();while(o.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,n()];return a};const prim=()=>{const t=ts[i++];if(t[1]||t[2])return['l',t[1]?+t[1]:t[2].slice(1,-1).replace(/""/g,'"')];if(t[3]){const[a,b=a]=t[3].replace(/\$/g,'').split(':').map(s=>[s.charCodeAt(0)&31,+s.slice(1)]),[c1,r1]=a,[c2,r2]=b,r=[c1<c2?c1:c2,r1<r2?r1:r2,c1>c2?c1:c2,r1>r2?r1:r2];R.push(r);return['g',r,a===b]}if(t[4]){const w=t[4].toUpperCase();if(op('(')){const a=[];for(i++;!op(')');op(',')&&i++)a.push(cmp());i++;return['f',w,a]}return w==='TRUE'||w==='FALSE'?['l',w>'T']:['m',w]}const e=cmp();return i++,e};const un=()=>(op('-')||op('+')?['n',ts[i++][5],un()]:prim());const pct=()=>{let a=un();for(;op('%');i++)a=['p',a];return a};let cmp=pct;['^','*/','+-','&','=<> <>>=<='].forEach(o=>cmp=bin(cmp,o));const ast=cmp();ast.refs=R;return ast}
const E0=-25569;
function b(text){const M=new Map(),Q=[];for(const line of text.split('\n')){if(!line)continue;const[ref,s]=line.split('\t'),[c,r]=[ref.charCodeAt(0)&31,+ref.slice(1)],x={};if(s[0]==='='){x.ast=p2(s.slice(1));Q.push([ref,c,r])}else x.v=s[0]==="'"?s.slice(1):s==='TRUE'||s==='FALSE'?s>'T':/^-?\d+(\.\d+)?$/.test(s)?+s:s;M.set(r*32+c,x)}
const $=new Map(),_=new Set();
for(const[k,x]of M)if(x.ast){const s=new Set();for(const q of x.ast.refs)for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)M.get(r*32+c)?.ast&&s.add(r*32+c);$.set(k,s)}
for(const k of $.keys()){const s=[k],t=[...$.get(k)];while(t.length){const z=t.pop();if(z===k){_.add(k);break}s.includes(z)||(s.push(z),t.push(...$.get(z)))}}
const g=(c,r)=>{const k=r*32+c,x=M.get(k);if(!x)return null;if(!x.ast||'v'in x)return x.v;if(_.has(k))return E('#CIRC!');return x.v=e(x.ast)??0};
const R=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%?)$/i;
const N=v=>isN(v)?v:v==null?0:H(v)?v:isB(v)?+v:(m=>m?+m[1]/(m[2]?100:1):E(_v))(R.exec(v.trim()));
const T=v=>isS(v)?v:v==null?'':H(v)?v:isB(v)?v?'TRUE':'FALSE':''+ +v.toPrecision(15);
const B=v=>isB(v)?v:H(v)?v:v==null?false:isN(v)?v!==0:(j=>({TRUE:true,FALSE:false})[j]??E(_v))(v.toUpperCase());
const f=x=>isFinite(x)?x:E(_n);
const z=v=>isN(v)?0:isS(v)?'':false;
const K=v=>isN(v)?0:isS(v)?1:2;
const O=(a,b)=>{a??=b==null?0:z(b);b??=z(a);const x=K(a),y=K(b);if(x!==y)return x-y;if(x===1)return(a=a.toLowerCase())<(b=b.toLowerCase())?-1:+(a>b);return a-b};
const G=n=>n[0]==='g'?n[1]:null;
const Y=q=>{const[a,b,c,d]=q,o=[];for(let r=b;r<=d;r++)for(let e=a;e<=c;e++)o.push(g(e,r));return o};
const A=a=>{const o=[];for(const n of a){const q=G(n);for(const v of q?Y(q):[N(e(n))]){if(H(v))return v;isN(v)&&o.push(v)}}return o};
const J=(a,j)=>{const x=A(a);return H(x)?x:x.length?j(...x):0};
const L=(v,l,t)=>{let j=-1;const w=K(v);for(let k=0;k<l.length;k++){const x=l[k];if(x==null||H(x)||K(x)!==w)continue;const o=O(x,v);if(!t){if(!o)return k}else if(o*t<=0)j=k;else break}return j};
const W=v=>H(v)?v:Math.trunc(v);
const C=(l,h,f)=>(a,...r)=>a.length>=l&&a.length<=h?f(a,...r):E(_v);
const U=x=>W(N(e(x)));
const F={SUM(a){const x=A(a);return H(x)?x:f(x.reduce((s,y)=>s+y,0))},AVERAGE(a){const x=A(a);return H(x)?x:x.length?f(x.reduce((s,y)=>s+y,0)/x.length):E(_d)},MIN:a=>J(a,Math.min),MAX:a=>J(a,Math.max),COUNT:a=>a.reduce((n,x)=>{const q=G(x);if(q)return n+Y(q).filter(isN).length;const v=e(x);return n+(isN(v)||isB(v)||isS(v)&&!H(N(v)))},0),IF:C(2,3,a=>{const c=B(e(a[0]));return H(c)?c:c?e(a[1]):a[2]?e(a[2]):false}),VLOOKUP:C(3,4,a=>{const v=e(a[0]);if(H(v))return v;if(v==null)return E(_a);const q=G(a[1]);if(!q)return E(_v);const col=U(a[2]);if(H(col))return col;const ap=a[3]?B(e(a[3])):true;if(H(ap))return ap;if(col<1)return E(_v);if(col>q[2]-q[0]+1)return E(_r);const k=L(v,Y([q[0],q[1],q[0],q[3]]),+ap);return k<0?E(_a):g(q[0]+col-1,q[1]+k)}),INDEX:C(2,3,a=>{const q=G(a[0]);if(!q)return E(_v);let row=U(a[1]);if(H(row))return row;const w=q[1]===q[3]&&q[2]>q[0];let col=a[2]?U(a[2]):w?row:1;if(H(col))return col;if(!a[2]&&w)row=1;if(row<1||col<1)return E(_v);if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)return E(_r);return g(q[0]+col-1,q[1]+row-1)}),MATCH:C(2,3,a=>{const v=e(a[0]);if(H(v))return v;if(v==null)return E(_a);const q=G(a[1]);if(!q)return E(_v);let t=a[2]?U(a[2]):1;if(H(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return E(_a);const k=L(v,Y(q),t);return k<0?E(_a):k+1}),CONCAT(a){let s='';for(const x of a){const q=G(x);for(const v of q?Y(q):[e(x)]){const t=T(v);if(H(t))return t;s+=t}}return s},LEFT:a=>S(a,1),RIGHT:a=>S(a,0),LEN:C(1,1,a=>{const t=T(e(a[0]));return H(t)?t:t.length}),DATE:C(3,3,a=>{const p=a.map(U);const v=p.find(H);if(v)return v;const[y,m,d]=p;if(y<1900||y>9999)return E(_n);const s=Date.UTC(y,m-1,d)/864e5-E0;return s<61||s>2958465?E(_n):s}),YEAR:a=>P(a,0),MONTH:a=>P(a,1),DAY:a=>P(a,2)};
const S=C(1,2,(a,l)=>{const t=T(e(a[0]));if(H(t))return t;const n=a[1]?U(a[1]):1;if(H(n))return n;if(n<0)return E(_v);return l?t.slice(0,n):n?t.slice(-n):''});
const P=C(1,1,(a,k)=>{let n=N(e(a[0]));if(H(n))return n;n=Math.floor(n);if(n<61||n>2958465)return E(_n);const d=new Date((n+E0)*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]});
function Z(op,a,b){if(op==='&'){const s=T(a),t=T(b);return H(s)?s:H(t)?t:s+t}if('<=>'.includes(op[0])){if(H(a))return a;if(H(b))return b;const o=O(a,b);return o===0?op[0]==='='||op[1]==='=':o<0?op[0]==='<':op[0]==='>'||op[1]==='>'}const x=N(a),y=N(b);if(H(x))return x;if(H(y))return y;if(op==='/')return y===0?E(_d):f(x/y);if(op!=='^')return f(op==='+'?x+y:op==='-'?x-y:x*y);if(x===0&&y<=0)return y===0?E(_n):E(_d);const p=x**y;return p!==p?E(_n):f(p)}
function e([k,a,b,c]){if(k==='l')return a;if(k==='g')return b?g(a[0],a[1]):E(_v);if(k==='m')return E(_m);if(k==='n'){if(a==='+')return e(b);const x=N(e(b));return H(x)?x:-x||0}if(k==='p'){const x=N(e(a));return H(x)?x:x/100}if(k==='f')return F[a]?F[a](b):E(_m);return Z(a,e(b),e(c))}
const V=v=>H(v)?v.e:isS(v)?JSON.stringify(v):isB(v)?v?'TRUE':'FALSE':''+(v||0);
return Q.map(([ref,c,r])=>ref+'\t'+V(g(c,r))+'\n').join('')}
fs.readdirSync(I).map(id=>{fs.mkdirSync(u+'/'+id,{recursive:true});fs.writeFileSync(u+'/'+id+'/values.txt',b(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))})
