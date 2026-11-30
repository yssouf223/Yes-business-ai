const ALLOWED_ORIGIN = "https://yssouf223.github.io";
const MODEL = "@cf/zai-org/glm-4.7-flash";
const SPORT_API = "https://sportscore.com";
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json; charset=utf-8","cache-control":"no-store","access-control-allow-origin":ALLOWED_ORIGIN,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"authorization, content-type","vary":"Origin"}});}
function val(o,keys){for(const k of keys){const v=o?.[k];if(v!==undefined&&v!==null&&v!=="")return v;}return null;}
function name(v){return typeof v==="string"?v:(val(v,["name","display_name","short_name","title","full_name"])||"");}
function idOf(m){return String(val(m,["id","fixture_id","fixtureId","match_id","matchId","event_id","eventId","slug"])||"");}
function dateOf(m){let v=val(m,["start_time","kickoff","kickoff_at","utc_kickoff","date","date_utc","datetime","match_date","timestamp","start_timestamp","start_at","scheduled_at","scheduled_timestamp","match_time","time","utc_date"]);if(v&&typeof v==="object")v=val(v,["timestamp","unix","date","datetime","utc","iso","start_time"]);if(typeof v==="number")return new Date(v<1e12?v*1000:v);return v?new Date(v):null;}
function team(m,side){const direct=val(m,side==="home"?["home_team","home","team_home","homeTeam","participant1","player1"]:["away_team","away","team_away","awayTeam","participant2","player2"]);if(direct)return direct;const teams=m?.teams||m?.participants||m?.competitors;if(Array.isArray(teams))return teams[side==="home"?0:1]||{};return teams?.[side]||{};}
function slug(t){return val(t,["slug","team_slug","url_slug","player_slug"]);}
function rowsOf(p){let a=Array.isArray(p)?p:(p?.matches||p?.fixtures||p?.events||p?.results||p?.data||[]);if(!Array.isArray(a)&&a&&typeof a==="object")a=a.matches||a.fixtures||a.events||a.results||a.items||a.data||[];return Array.isArray(a)?a:[];}
async function getJson(url){const r=await fetch(url,{headers:{"accept":"application/json"}});if(!r.ok)throw new Error("Source sportive indisponible ("+r.status+")");return r.json();}
async function recentTeam(sport,t){const s=slug(t);if(!s)return {available:false,reason:"Identifiant équipe/joueur absent de la source"};try{const p=await getJson(SPORT_API+"/api/widget/team/?sport="+encodeURIComponent(sport)+"&slug="+encodeURIComponent(s)+"&limit=12");const all=rowsOf(p);const now=Date.now();const past=all.filter(m=>{const d=dateOf(m),st=String(val(m,["status","state","match_status"])||"").toLowerCase();return d&&d.getTime()<now&&/finish|ended|complete|ft|final/.test(st);}).slice(0,8);return {available:past.length>0,slug:s,recent:past.map(m=>({date:dateOf(m)?.toISOString(),home:name(team(m,"home")),away:name(team(m,"away")),home_score:val(m,["home_score","score_home","home_points"]),away_score:val(m,["away_score","score_away","away_points"]),status:val(m,["status","state"])}))};}catch(e){return {available:false,reason:String(e.message||e)};}}
function extractText(r){if(typeof r==="string")return r;if(typeof r?.response==="string")return r.response;if(typeof r?.output==="string")return r.output;if(typeof r?.choices?.[0]?.message?.content==="string")return r.choices[0].message.content;if(Array.isArray(r?.content))return r.content.map(x=>x?.text||"").join("");return "";}
export default {async fetch(request,env){
 const origin=request.headers.get("Origin")||"";
 if(origin!==ALLOWED_ORIGIN)return json({error:"Origine non autorisée."},403);
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{"access-control-allow-origin":ALLOWED_ORIGIN,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"authorization, content-type","access-control-max-age":"86400","vary":"Origin"}});
 if(request.method!=="POST")return json({error:"Méthode non autorisée."},405);
 let body;try{const raw=await request.text();if(raw.length>12000)return json({error:"Requête trop volumineuse."},413);body=JSON.parse(raw);}catch{return json({error:"Requête invalide."},400);}
 if(body.mode!=="analyze_fixture")return json({error:"Seule l'analyse automatique d'un match programmé est disponible."},400);
 const sport=["football","basketball","tennis"].includes(body.sport)?body.sport:"";
 const submitted=body.fixture;
 if(!sport||!submitted||typeof submitted!=="object")return json({error:"Match invalide."},400);
 const kickoff=dateOf(submitted),fixtureId=idOf(submitted);
 if(!kickoff||!Number.isFinite(kickoff.getTime())||kickoff.getTime()<=Date.now()||!fixtureId)return json({error:"Seuls les matchs programmés et identifiables peuvent être analysés."},400);
 const home=team(submitted,"home"),away=team(submitted,"away"),homeName=name(home),awayName=name(away);
 if(!homeName||!awayName)return json({error:"Les participants du match ne sont pas identifiables dans la source."},422);
 try{
   const date=kickoff.toISOString().slice(0,10);
   const p=await getJson(SPORT_API+"/api/v1/fixtures/?sport="+sport+"&date="+date+"&status=upcoming&limit=100");
   const verified=rowsOf(p).find(m=>idOf(m)===fixtureId);
   if(!verified)return json({error:"Ce match n'est plus confirmé comme rencontre à venir par la source sportive. Actualisez le calendrier."},409);
   const [homeForm,awayForm]=await Promise.all([recentTeam(sport,home),recentTeam(sport,away)]);
   const comp=val(verified,["competition","league","tournament","competition_name"]);
   const matchData={sport,competition:typeof comp==="object"?name(comp):comp,kickoff:kickoff.toISOString(),home:homeName,away:awayName,source:"SportScore",home_recent_form:homeForm,away_recent_form:awayForm,fixture_context:{id:fixtureId,status:val(verified,["status","state"]),venue:val(verified,["venue","stadium"]),round:val(verified,["round","stage"])}};
   const system=[
    "Tu es le moteur d'analyse sportive de YES PRONOSTICS AI. Réponds exclusivement en français.",
    "Tu reçois un match réel confirmé à venir et des historiques de résultats récupérés depuis SportScore.",
    "N'invente aucune statistique, blessure, composition, cote, classement, confrontation directe ou donnée absente.",
    "Choisis automatiquement le marché le plus raisonnable parmi ceux que les données permettent réellement d'évaluer. Si les données sont trop faibles, choisis marché 'Aucune sélection fiable' et sélection 'S'abstenir'.",
    "Les probabilités sont des estimations heuristiques issues uniquement des informations reçues, jamais des certitudes ni des probabilités calibrées. Si aucun historique fiable n'est fourni, ne donne pas de pourcentage artificiellement précis: probability doit être null et confidence 'Données insuffisantes'.",
    "Pour football, utilise exclusivement le marché 1X2 et la sélection doit être exactement 1, X ou 2. Pour basketball et tennis, utilise exclusivement le marché Vainqueur du match et la sélection doit être exactement le nom du participant favori tel qu’il apparaît dans les données. Ces marchés sont choisis pour permettre une vérification du résultat final. Si les historiques sont insuffisants, abstiens-toi.",
    "Ne propose jamais de cote inventée. Ne promets jamais de gain. Signale les limites et recommande de s'abstenir si les éléments sont faibles.",
    "Retourne uniquement un objet JSON valide avec les clés: market, selection, probability (nombre 1-99 ou null), confidence (Faible/Moyenne/Élevée/Données insuffisantes), verdict, content. content doit être une fiche lisible avec faits de la source, lecture des historiques, pronostic, risques et limites."
   ].join(" ");
   const prompt="Analyse ce match et choisis toi-même le marché et la sélection. Données vérifiées:\n"+JSON.stringify(matchData);
   const result=await env.AI.run(MODEL,{messages:[{role:"system",content:system},{role:"user",content:prompt}],max_completion_tokens:1600,temperature:0.2,chat_template_kwargs:{enable_thinking:false}});
   let raw=extractText(result).trim().replace(/^\u0060\u0060\u0060(?:json)?/i,"").replace(/\u0060\u0060\u0060$/,"").trim(),out;
   try{out=JSON.parse(raw);}catch{return json({error:"Le moteur IA a renvoyé un format invalide. Réessayez."},502);}
   if(typeof out.content!=="string"||!out.content.trim()||typeof out.market!=="string"||typeof out.selection!=="string")return json({error:"Analyse incomplète. Réessayez."},502);
   const probability=Number.isFinite(Number(out.probability))&&out.probability!==null?Math.max(1,Math.min(99,Number(out.probability))):null;
   return json({content:out.content,market:out.market,selection:out.selection,probability,confidence:String(out.confidence||"Non déterminée"),verdict:String(out.verdict||""),fixture_id:fixtureId,source:"SportScore",model:MODEL,verified_at:new Date().toISOString()});
 }catch(e){const msg=String(e?.message||"");if(/limit|quota|neuron/i.test(msg))return json({error:"La limite gratuite du moteur IA est atteinte. Réessayez plus tard."},429);return json({error:"Analyse impossible : "+msg},502);}
}};
