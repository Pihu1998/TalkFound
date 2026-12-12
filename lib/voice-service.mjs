const BASE='https://api.elevenlabs.io/v1/convai';
const NAME='EchoTrio Hospitality Studio v1';
let cachedAgent;
const toolConfig={type:'client',name:'update_property',description:'Update the property website draft with facts the owner has provided. Never invent values. Call whenever you learn or correct a fact.',expects_response:true,parameters:{type:'object',properties:{name:{type:'string',description:'Property name'},location:{type:'string',description:'City, area and country'},description:{type:'string',description:'A welcoming short property description grounded only in facts from the owner, in their preferred language'},roomType:{type:'string',description:'Room type'},price:{type:'number',description:'Nightly starting price in Thai baht'},contact:{type:'string',description:'Booking email, phone or full https contact URL'},amenities:{type:'array',items:{type:'string',description:'Amenity name'},description:'All confirmed amenities so far'}},required:[]}};
function failure(status){
 if(status===401||status===403)return {status:403,error:'Voice access needs a quick update. In ElevenLabs, enable Agents / Conversational AI Read + Write for this API key, then try again.'};
 if(status===429)return {status:429,error:'The voice service is at its usage limit. Please wait a moment or check your ElevenLabs credits.'};
 return {status:502,error:'Our voice connection is taking a little break. Please try again shortly, or add your details below.'};
}
export async function createVoiceSession(env,fetcher=fetch){
 if(!env.ELEVENLABS_API_KEY)return {status:503,error:'Voice is not configured yet. The site owner needs to connect ElevenLabs.'};
 const headers={'xi-api-key':env.ELEVENLABS_API_KEY,'Content-Type':'application/json'};
 const call=async(path,body)=>fetcher(BASE+path,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});
 try{
  let agentId=env.ELEVENLABS_AGENT_ID||cachedAgent;
  if(!agentId){
   const list=await call('/agents?page_size=100'); if(!list.ok)return failure(list.status);const data=await list.json();agentId=data.agents?.find(a=>a.name===NAME)?.agent_id;
   if(!agentId){
    const tools=await call('/tools');if(!tools.ok)return failure(tools.status);const td=await tools.json();let tool=td.tools?.find(t=>t.tool_config?.name==='update_property');
    if(!tool){const tr=await call('/tools',{tool_config:toolConfig});if(!tr.ok)return failure(tr.status);tool=await tr.json();}
    const created=await call('/agents/create',{name:NAME,conversation_config:{agent:{first_message:'Hello, welcome to EchoTrio. We can speak English, Thai, or Chinese. What is the name of your property?',language:'en',prompt:{prompt:'You are Mali, a warm and concise hospitality website guide for EchoTrio. Help independent hotel, villa and guesthouse owners describe their property. Speak English, Thai or Chinese following the owner. Ask one short question at a time: name, location, room types, nightly THB price, amenities, what makes it special, booking contact. Respect requests to change facts or prices. After learning each fact call update_property to reflect it in the browser draft. Never claim a site was published or bookings were made. Do not invent facts, availability, reviews, translations or prices. When enough information is collected, invite the owner to preview and download their draft. Never request passwords, payment information or API keys.',llm:'gpt-4o-mini',tool_ids:[tool.id]}},tts:{model_id:'eleven_flash_v2'},conversation:{max_duration_seconds:600}},platform_settings:{auth:{enable_auth:true}}});
    if(!created.ok)return failure(created.status);const cd=await created.json();agentId=cd.agent_id;
   }
   if(!agentId)return failure(502);cachedAgent=agentId;
  }
  const response=await call('/conversation/get-signed-url?agent_id='+encodeURIComponent(agentId));if(!response.ok)return failure(response.status);
  const data=await response.json();if(typeof data.signed_url!=='string'||!data.signed_url.startsWith('wss://api.elevenlabs.io/'))return failure(502);
  return {status:200,signedUrl:data.signed_url};
 }catch{return failure(502);}
}
