// Optional CrazyGames v3 integration, excluded from the self-contained web build.
let sdk,playing=false;
export async function initPlatform(){
  const script=document.createElement('script');
  script.src='https://sdk.crazygames.com/crazygames-sdk-v3.js';
  const ready=new Promise((resolve,reject)=>{
    script.onload=async()=>{
      try{
        const api=window.CrazyGames.SDK;
        await api.init();
        resolve(api);
      }catch(error){reject(error)}
    };
    script.onerror=reject;
    document.head.append(script);
  });
  try{
    const api=await Promise.race([ready,new Promise(resolve=>setTimeout(resolve,4000))]);
    if(api&&['local','crazygames'].includes(api.environment))sdk=api;
  }catch{ /* A blocked SDK should not prevent play. */ }
}
export function gameplay(active){
  if(!sdk||active===playing)return;
  playing=active;
  try{
    if(active)sdk.game.gameplayStart();
    else sdk.game.gameplayStop();
  }catch{}
}
export async function midgame(audio,api=sdk){
  if(!api?.ad)return;
  const resume=audio?.state==='running';
  try{
    if(resume)await audio.suspend();
    await new Promise(resolve=>{
      const request=api.ad.requestAd('midgame',{
        adStarted:()=>{},
        adFinished:resolve,
        adError:resolve
      });
      request?.catch?.(resolve);
    });
  }catch{ /* SDK unavailable: continue the ride. */ }
  finally{if(resume)await audio.resume().catch(()=>{})}
}
