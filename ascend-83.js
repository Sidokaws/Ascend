'use strict';
/* SYSTEM // ASCEND — OAB 48, temporada de 83 dias; ativação confirmada e backup local. */
(function(){
const ACTIVE='ascendPlanSelected',KEY='ascendOab48Plan83_v24',BACKUP='ascendOab48V3_Backup_83_20261201',URL='./data/plano-oab48-83-dias-v2.4.json';
const E=id=>document.getElementById(id);
function validate(p){
 if(p?.schema_version!=='2.4-83'||p.days?.length!==83||p.simulations?.length!==10||
 p.date_start!=='2026-12-01'||p.date_training_end!=='2027-02-21'||
 p.days.reduce((s,d)=>s+Number(d.planned_minutes||0),0)!==13620||
 p.missions.reduce((s,m)=>s+Number(m.duration_min||0),0)!==13620||
 p.missions.filter(m=>m.type==='treino_guiado_peca').length!==30||
 p.missions.filter(m=>m.type==='discursiva').length!==85||
 p.missions.filter(m=>m.type==='simulado_completo').length!==10)
 throw Error('Integridade do cronograma não confirmada. Não foi ativado.');
 return p;
}
async function activate(){
 const b=E('activatePlan83');if(b)b.disabled=true;
 try{
  const res=await fetch(URL,{cache:'no-cache'});if(!res.ok)throw Error('Falha no acesso ao arquivo ('+res.status+')');
  const p=validate(await res.json());
  if(!confirm('ATIVAR 83 DIAS (01/12/2026 a 21/02/2027)? Metas: 227h, 30 oficinas, 85 discursivas, 10 simulados. Missões antigas, XP, correções e PDFs vinculados permanecem no navegador.'))return;
  const old=localStorage.getItem('ascendOab48V3');
  if(old&&!localStorage.getItem(BACKUP))localStorage.setItem(BACKUP,old);
  localStorage.setItem(KEY,JSON.stringify(p));localStorage.setItem(ACTIVE,'83');location.reload();
 }catch(err){notify('Ativação não concluída: '+(err.message||err));console.error(err)}
 finally{if(b)b.disabled=false}
}
const prevOpen=openMission;
openMission=function(id){
 prevOpen(id);
 if(plan?.schema_version!=='2.4-83')return;
 const m=state.missions?.[id];if(!m?.source_pending)return;
 E('v12MissionOutline')?.insertAdjacentHTML('beforeend','<div class="actions"><button type="button" class="btn primary small-btn" data-bind83-source="'+safe(id)+'">Vincular enunciado real</button></div>');
};
function bind(id){
 const m=state.missions?.[id];if(plan?.schema_version!=='2.4-83'||!m?.source_pending)return;
 const reference=prompt('Qual o arquivo/questão/página do ENUNCIADO real? Caso autoral: indique a conversa e a identificação. Não informe somente a página do calendário CEISC.');
 if(!reference||reference.trim().length<15)return;
 if(!confirm('Confirma que você possui o enunciado completo e verificou esta referência? Isso NÃO conclui a tarefa nem concede XP.'))return;
 state.sourceBindings83=state.sourceBindings83||{};
 state.sourceBindings83[id]={reference:reference.trim(),confirmed_at:today()};
 m.source=reference.trim();m.source_pending=false;m.case_status='referencia_informada_pelo_estudante';
 save();render();notify('Fonte vinculada. Execute a produção antes de consultar o padrão.');openMission(id);
}
document.addEventListener('DOMContentLoaded',()=>E('activatePlan83')?.addEventListener('click',activate));
document.addEventListener('click',e=>{const b=e.target.closest('[data-bind83-source]');if(b)bind(b.dataset.bind83Source)});
const prevRender=render;
render=function(){
 prevRender();
 if(plan?.schema_version!=='2.4-83')return;
 const info=E('plan105Info');
 if(info)info.innerHTML='<b>VIGENTE: cronograma integrado de 83 dias, 01/12 a 21/02, 227 horas.</b> Os outros planos e o histórico continuam preservados. Enunciados pendentes precisam ser vinculados antes da atividade.';
 for(const el of document.querySelectorAll('#page-dashboard .statsline span')){
  if(/(?:26\/10\/2026|09\/11\/2026)/.test(el.textContent||''))el.textContent='01/12/2026 – 21/02/2027';
 }
 const calendar=document.querySelector('#page-calendar h3.heading');
 if(calendar&&/Mapa de (119|105) dias/.test(calendar.textContent))calendar.textContent='Mapa de 83 dias';
 const qs=E('qualityStats');
 if(qs)qs.innerHTML='<div class="quality-summary"><div><small>OFICINAS PROGRAMADAS</small><strong>30</strong><small>22 prioritárias + 8 complementares; só contam com produção</small></div><div><small>DISCURSIVAS A/B</small><strong>85</strong><small>Avulsas, mais 40 nos simulados</small></div><div><small>SIMULADOS</small><strong>10</strong><small>5 horas cada, com pacotes verificados</small></div><div><small>CARGA PROGRAMADA</small><strong>227h</strong><small>01/12/2026 a 21/02/2027</small></div></div>';
 const notice=E('qualitySlots')?.querySelector('.notice');
 if(notice)notice.innerHTML='<b>Agenda de 83 dias: 227 horas.</b> As correções e reescritas estão dentro das missões de cada dia. Não somar cargas de 105/119 dias. Peças, questões e simulados exigem texto produzido e fonte identificada.';
 for(const el of document.querySelectorAll('#page-theory .notice,#page-quality .notice')){
  if(el.textContent.includes('105 dias'))el.textContent=el.textContent.replaceAll('105 dias','83 dias');
  if(el.textContent.includes('300 horas'))el.textContent=el.textContent.replaceAll('300 horas','227 horas');
 }
};
})();
