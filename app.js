const $=id=>document.getElementById(id);
let rawPoints=[], processed=[], fileName="";
const defaults=[["BL","Boundary Limit"],["BW","Boundary Wall"],["BWO","Others Boundary Wall"],["SP","Semi Pacca"],["B5","Five Storied Building"],["P","Pond"],["D","Drain"],["N","Nature / Spot Level"],["EP","Electric Pole"]];
const validLines=["Continuous","Dashed","Dotted","Dash-Dot"];
let codes=loadCodes();
function loadCodes(){
  try{
    const saved=JSON.parse(localStorage.getItem("surveyCodes")||"null");
    if(Array.isArray(saved)) return saved.map(c=>({...c,thickness:Number(c.thickness)||0.25,layer:c.layer||c.code||"SURVEY",line:validLines.includes(c.line)?c.line:"Continuous",color:/^#[0-9a-f]{6}$/i.test(c.color||"")?c.color:"#245b4a",active:c.active!==false}));
  }catch(e){}
  return defaults.map(([code,name])=>({code,name,color:"#245b4a",line:"Continuous",thickness:0.25,layer:code,active:true}));
}
function saveCodes(){localStorage.setItem("surveyCodes",JSON.stringify(codes));renderCodes()}
function renderCodes(){
  $("codes").innerHTML="";
  codes.forEach((c,i)=>{
    let d=document.createElement("details");d.className="codeitem";
    let s=document.createElement("summary");s.textContent=`${c.code} — ${c.name}${c.active?"":" (Inactive)"}`;d.append(s);
    let f=document.createElement("div");f.className="codeform";
    f.innerHTML=`
      <label>Survey Code<input data-k="code" value="${esc(c.code)}" maxlength="24"></label>
      <label>পূর্ণ নাম / Description<input data-k="name" value="${esc(c.name)}"></label>
      <label>Layer Name<input data-k="layer" value="${esc(c.layer||c.code)}" maxlength="40"></label>
      <label>রং নির্বাচন<input data-k="color" type="color" value="${c.color||"#245b4a"}"></label>
      <label>রেখার পুরুত্ব (mm)<input data-k="thickness" type="number" min="0.05" max="5" step="0.05" value="${Number(c.thickness)||0.25}"></label>
      <label>রেখার ধরন<select data-k="line">${validLines.map(v=>`<option ${c.line===v?"selected":""}>${v}</option>`).join("")}</select></label>
      <label class="active-label"><span>Active</span><input data-k="active" type="checkbox" ${c.active?"checked":""}></label>
      <div class="line-preview wide"><span>Live Preview</span><i class="preview-line" style="--line-color:${c.color};--line-width:${Math.max(.5,Number(c.thickness)||.25)}px;--line-pattern:${c.line==="Dashed"?"dashed":c.line==="Dotted"?"dotted":c.line==="Dash-Dot"?"dashdot":"solid"}"></i></div>
      <div class="wide codebuttons"><button type="button" class="danger">Delete</button><button type="button" class="primary">Save Style</button></div>`;
    d.append(f);
    const [del,save]=f.querySelectorAll("button");
    del.onclick=()=>{if(confirm("এই কোড / Layer মুছবেন?")){codes.splice(i,1);saveCodes()}};
    save.onclick=()=>{
      let obj={};
      f.querySelectorAll("[data-k]").forEach(el=>obj[el.dataset.k]=el.type==="checkbox"?el.checked:el.value);
      obj.code=String(obj.code||"").trim().toUpperCase();
      obj.layer=String(obj.layer||obj.code).trim().replace(/[<>/\\\\":;?*|,=]/g,"_");
      obj.thickness=Number(obj.thickness);
      if(!obj.code){alert("Survey Code লিখুন");return}
      if(!Number.isFinite(obj.thickness)||obj.thickness<0.05||obj.thickness>5){alert("পুরুত্ব 0.05 থেকে 5.00 mm-এর মধ্যে দিন");return}
      if(codes.some((x,j)=>j!==i&&String(x.code).toUpperCase()===obj.code)){alert("এই Survey Code আগে থেকেই আছে");return}
      if(!obj.layer)obj.layer=obj.code;
      codes[i]=obj;saveCodes();
    };
    f.querySelector('[data-k="color"]').addEventListener("input",updatePreview);
    f.querySelector('[data-k="thickness"]').addEventListener("input",updatePreview);
    f.querySelector('[data-k="line"]').addEventListener("change",updatePreview);
    function updatePreview(){
      const color=f.querySelector('[data-k="color"]').value;
      const width=Number(f.querySelector('[data-k="thickness"]').value)||.25;
      const line=f.querySelector('[data-k="line"]').value;
      const p=f.querySelector(".preview-line");
      p.style.setProperty("--line-color",color);
      p.style.setProperty("--line-width",Math.max(.5,width)+"px");
      p.style.setProperty("--line-pattern",line==="Dashed"?"dashed":line==="Dotted"?"dotted":line==="Dash-Dot"?"dashdot":"solid");
    }
    $("codes").append(d);
  });
}
function esc(v){return String(v??"").replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function parseTxt(t){let out=[];for(let line of t.split(/\r?\n/)){if(!/^\s*08TP\b/.test(line))continue;let m=line.match(/^\s*08TP\s+(\d+)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)\s*(.*?)\s*$/);if(m)out.push({oldNo:m[1],e:+m[2],n:+m[3],z:+m[4],code:m[5].trim()})}return out}
function parseCsv(t){let lines=t.replace(/^\uFEFF/,"").split(/\r?\n/).filter(x=>x.trim());let delim=lines[0].includes(";")?";":",";let out=[];for(let line of lines){let a=line.split(delim).map(x=>x.trim().replace(/^"|"$/g,""));if(a.length<4)continue;let start=/^\d+$/.test(a[0])?1:0;if(a.length-start<4)continue;let nums=a.slice(start,start+3).map(Number);if(nums.some(x=>!Number.isFinite(x)))continue;out.push({oldNo:start?a[0]:"",e:nums[0],n:nums[1],z:nums[2],code:a[start+3]||""})}return out}
$("loadBtn").onclick=async()=>{let f=$("file").files[0];if(!f){alert("TXT বা CSV ফাইল নির্বাচন করুন");return}fileName=f.name;let t=await f.text();rawPoints=/\.txt$/i.test(f.name)?parseTxt(t):parseCsv(t);$("fileInfo").textContent=`${f.name}: ${rawPoints.length}টি পয়েন্ট রেকর্ড পাওয়া গেছে।`;if(!rawPoints.length){$("fileInfo").textContent+=" ফাইলের গঠন শনাক্ত হয়নি; CSV-তে Point, Easting, Northing, Elevation, Code ক্রম থাকা দরকার।"}else processData()};
function processData(){if(!rawPoints.length)return;let start=Number($("startNo").value);if(!Number.isFinite(start))start=1;let from=$("inUnit").value,to=$("outUnit").value,off=Number($("offset").value)||0;processed=rawPoints.map((p,i)=>({...p,no:start+i,z:((from===to?p.z:from==="m"?p.z*3.28084:p.z/3.28084)+off)}));renderRows();$("csvOut").disabled=$("dxfOut").disabled=false}
function renderRows(){$("count").textContent=processed.length+" points";$("rows").innerHTML=processed.map(p=>`<tr><td>${p.no}</td><td>${p.e.toFixed(3)}</td><td>${p.n.toFixed(3)}</td><td>${p.z.toFixed(3)}</td><td>${esc(p.code)}</td></tr>`).join("")}
$("processBtn").onclick=processData;$("resetBtn").onclick=()=>{$("startNo").value=1;processData()};
$("addCode").onclick=()=>{codes.push({code:"NEW"+(codes.length+1),name:"New Survey Code",color:"#245b4a",line:"Continuous",thickness:0.25,layer:"NEW"+(codes.length+1),active:true});saveCodes();let ds=$("codes").querySelectorAll("details");ds[ds.length-1].open=true};
function download(name,content,type){let b=new Blob([content],{type}),u=URL.createObjectURL(b),a=document.createElement("a");a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
$("csvOut").onclick=()=>{let lines=[["Point","Easting","Northing","Elevation","Description"],...processed.map(p=>[p.no,p.e,p.n,p.z,p.code])];download("processed_survey.csv",lines.map(r=>r.map(x=>`"${String(x).replace(/"/g,'""')}"`).join(",")).join("\r\n"),"text/csv;charset=utf-8")};
function hexToAci(hex){
  const h=hex.replace("#",""),r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16);
  const palette=[[0,0,0,7],[255,0,0,1],[255,255,0,2],[0,255,0,3],[0,255,255,4],[0,0,255,5],[255,0,255,6],[255,255,255,7]];
  let best=palette[0],dist=Infinity;for(const p of palette){const q=(r-p[0])**2+(g-p[1])**2+(b-p[2])**2;if(q<dist){dist=q;best=p}}
  return best[3];
}
function rgbInt(hex){return parseInt(hex.slice(1),16)}
function dxfPair(arr,code,value){arr.push(String(code),String(value))}
$("dxfOut").onclick=()=>{
  const d=[];
  dxfPair(d,0,"SECTION");dxfPair(d,2,"HEADER");dxfPair(d,9,"$ACADVER");dxfPair(d,1,"AC1015");dxfPair(d,0,"ENDSEC");
  const active=codes.filter(c=>c.active);
  const usedLayers=[{name:"SURVEY_CODES",color:"#245b4a",line:"Continuous",thickness:.25},{name:"SURVEY_POINTS",color:"#777777",line:"Continuous",thickness:.25},{name:"POINT_NUMBERS",color:"#245b4a",line:"Continuous",thickness:.18},...active.map(c=>({name:c.layer||c.code,color:c.color,line:c.line,thickness:c.thickness}))];
  const uniqueLayers=[...new Map(usedLayers.map(x=>[x.name.toUpperCase(),x])).values()];
  dxfPair(d,0,"SECTION");dxfPair(d,2,"TABLES");
  dxfPair(d,0,"TABLE");dxfPair(d,2,"LTYPE");dxfPair(d,70,4);
  const ltypes=[["CONTINUOUS","Solid line",[]],["DASHED","Dashed line",[0.6,-0.3]],["DOTTED","Dotted line",[0.0,-0.2]],["DASHDOT","Dash-dot line",[0.6,-0.2,0.0,-0.2]]];
  for(const [name,desc,pattern] of ltypes){dxfPair(d,0,"LTYPE");dxfPair(d,2,name);dxfPair(d,70,0);dxfPair(d,3,desc);dxfPair(d,72,65);dxfPair(d,73,pattern.length);dxfPair(d,40,pattern.reduce((s,v)=>s+Math.abs(v),0));for(const v of pattern)dxfPair(d,49,v)}
  dxfPair(d,0,"ENDTAB");
  dxfPair(d,0,"TABLE");dxfPair(d,2,"LAYER");dxfPair(d,70,uniqueLayers.length);
  for(const l of uniqueLayers){dxfPair(d,0,"LAYER");dxfPair(d,2,l.name);dxfPair(d,70,0);dxfPair(d,62,hexToAci(l.color));dxfPair(d,420,rgbInt(l.color));dxfPair(d,6,l.line==="Dashed"?"DASHED":l.line==="Dotted"?"DOTTED":l.line==="Dash-Dot"?"DASHDOT":"CONTINUOUS");dxfPair(d,370,Math.round(Number(l.thickness||.25)*100))}
  dxfPair(d,0,"ENDTAB");dxfPair(d,0,"ENDSEC");
  dxfPair(d,0,"SECTION");dxfPair(d,2,"ENTITIES");
  for(const p of processed){
    dxfPair(d,0,"POINT");dxfPair(d,8,"SURVEY_POINTS");dxfPair(d,10,p.e);dxfPair(d,20,p.n);dxfPair(d,30,p.z);
    dxfPair(d,0,"TEXT");dxfPair(d,8,"POINT_NUMBERS");dxfPair(d,10,p.e);dxfPair(d,20,p.n);dxfPair(d,30,p.z);dxfPair(d,40,.5);dxfPair(d,1,String(p.no));
    if(p.code){const c=active.find(x=>x.code.toUpperCase()===String(p.code).toUpperCase());const layer=c?(c.layer||c.code):"SURVEY_CODES";if(!uniqueLayers.some(x=>x.name.toUpperCase()===layer.toUpperCase())){dxfPair(d,0,"TEXT");dxfPair(d,8,layer);dxfPair(d,10,p.e);dxfPair(d,20,p.n);dxfPair(d,30,p.z);dxfPair(d,40,.35);dxfPair(d,1,p.code)}else{dxfPair(d,0,"TEXT");dxfPair(d,8,layer);dxfPair(d,10,p.e);dxfPair(d,20,p.n);dxfPair(d,30,p.z);dxfPair(d,40,.35);dxfPair(d,1,p.code)}}
  }
  dxfPair(d,0,"ENDSEC");dxfPair(d,0,"EOF");
  download("survey_points_styled.dxf",d.join("\r\n"),"application/dxf");
};
renderCodes();
if("serviceWorker" in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
