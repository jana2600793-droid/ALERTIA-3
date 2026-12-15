const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = __dirname, PUBLIC = path.join(ROOT, 'public'), DB = path.join(ROOT, 'data', 'alertia.json');
const PORT = process.env.PORT || 3000;
const seed = {
  profile:{name:'Alex Morgan',email:'alex@example.com',phone:'+20 100 000 0000',birthDate:'2005-06-15',bloodType:'O+',avatar:'AM'},
  medical:{bloodType:'O+',allergies:['Penicillin'],conditions:['Asthma'],notes:'Keep emergency medication accessible.',medications:[]},
  medications:[{id:'med-demo-1',name:'Vitamin D',dosage:'1000 IU',schedule:['09:00'],startDate:new Date().toISOString().slice(0,10),notes:'Demo medication'}],
  contacts:[{id:'contact-demo-1',name:'Sam Morgan',phone:'+20 100 111 1111',email:'sam@example.com',role:'Primary Caregiver',relationship:'Family',shareLocation:true}],
  appointments:[], healthReadings:[], healthAlerts:[], doses:[], alerts:[], locationHistory:[], safeZones:[], settings:{notifications:false,locationSharing:false,units:'metric'}
};
function readDB(){try{return JSON.parse(fs.readFileSync(DB,'utf8'))}catch{fs.mkdirSync(path.dirname(DB),{recursive:true});fs.writeFileSync(DB,JSON.stringify(seed,null,2));return structuredClone(seed)}}
let db=readDB(); if(!Array.isArray(db.healthReadings))db.healthReadings=[]; if(!Array.isArray(db.healthAlerts))db.healthAlerts=[];
function save(){fs.writeFileSync(DB,JSON.stringify(db,null,2))}
function json(res,status,obj){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});res.end(JSON.stringify(obj))}
function body(req){return new Promise((resolve,reject)=>{let s='';req.on('data',c=>{s+=c;if(s.length>1e6)reject(new Error('Request too large'))});req.on('end',()=>{try{resolve(s?JSON.parse(s):{})}catch{reject(new Error('Invalid JSON'))}})})}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer(async(req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'GET,POST,PUT,DELETE,OPTIONS','Access-Control-Allow-Headers':'Content-Type'});return res.end()}
  if(url.pathname.startsWith('/api/')){
    try{
      if(url.pathname==='/api/health')return json(res,200,{ok:true,app:'ALERTIA',storage:'persistent-json-file',integrations:{sms:false,email:false,hospital:false}});
      if(url.pathname==='/api/data'&&req.method==='GET')return json(res,200,db);
      if(url.pathname==='/api/profile'&&req.method==='PUT'){db.profile={...db.profile,...await body(req)};save();return json(res,200,db.profile)}
      if(url.pathname==='/api/medical'&&req.method==='PUT'){db.medical={...db.medical,...await body(req)};save();return json(res,200,db.medical)}
      const match=url.pathname.match(/^\/api\/(medications|contacts|appointments|safeZones|health-readings)(?:\/([^/]+))?$/);
      if(match){const [,routeKey,id]=match;const key=routeKey==='health-readings'?'healthReadings':routeKey;if(!Array.isArray(db[key]))db[key]=[];if(req.method==='GET')return json(res,200,db[key]);if(req.method==='POST'){const item={...await body(req),id:crypto.randomUUID(),recordedAt:new Date().toISOString()};db[key].push(item);save();return json(res,201,item)}if(id&&req.method==='PUT'){const i=db[key].findIndex(x=>x.id===id);if(i<0)return json(res,404,{error:'Not found'});db[key][i]={...db[key][i],...await body(req)};save();return json(res,200,db[key][i])}if(id&&req.method==='DELETE'){db[key]=db[key].filter(x=>x.id!==id);save();return json(res,200,{ok:true})}}
      if(url.pathname==='/api/doses'&&req.method==='POST'){const item={...await body(req),id:crypto.randomUUID(),recordedAt:new Date().toISOString()};db.doses.unshift(item);save();return json(res,201,item)}
      if(url.pathname==='/api/location'&&req.method==='POST'){const item={...await body(req),id:crypto.randomUUID(),recordedAt:new Date().toISOString()};db.locationHistory.unshift(item);db.locationHistory=db.locationHistory.slice(0,100);save();return json(res,201,item)}
      if(url.pathname==='/api/alerts'&&req.method==='POST'){const item={...await body(req),id:crypto.randomUUID(),createdAt:new Date().toISOString(),delivery:{status:'not_configured',message:'No SMS, email, or emergency-service integration is configured. No recipient has been notified.'}};db.alerts.unshift(item);save();return json(res,201,item)}
      const alertMatch=url.pathname.match(/^\/api\/alerts\/([^/]+)$/);if(alertMatch&&req.method==='PUT'){const i=db.alerts.findIndex(x=>x.id===alertMatch[1]);if(i<0)return json(res,404,{error:'Alert not found'});db.alerts[i]={...db.alerts[i],...await body(req)};save();return json(res,200,db.alerts[i])}
      if(url.pathname==='/api/settings'&&req.method==='PUT'){db.settings={...db.settings,...await body(req)};save();return json(res,200,db.settings)}
      return json(res,404,{error:'API route not found'});
    }catch(e){return json(res,400,{error:e.message||'Request failed'})}
  }
  let file=path.join(PUBLIC,url.pathname==='/'?'index.html':decodeURIComponent(url.pathname));
  if(!file.startsWith(PUBLIC)){res.writeHead(403);return res.end('Forbidden')}
  fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found')}res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});res.end(data)});
});
server.listen(PORT,()=>console.log(`ALERTIA running at http://localhost:${PORT}`));
