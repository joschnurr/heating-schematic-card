// Writes .preview/index.html: the built card with invented values in several setups and widths.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const js = readFileSync('dist/heating-schematic-card.js', 'utf8').replaceAll('</script', '<\\/script');
const page = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;padding:12px;background:#111;font:14px Roboto,Arial;display:flex;flex-wrap:wrap;gap:12px;align-items:flex-start;color:#ccc}
.dark{--primary-text-color:#e1e1e1;--secondary-text-color:#9b9b9b;--card-background-color:#1c1c1c}
.light{--primary-text-color:#212121;--secondary-text-color:#727272;--card-background-color:#fff}
ha-card{display:block;background:var(--card-background-color);border-radius:12px;color:var(--primary-text-color)}</style><body><script>
customElements.define('ha-card',class extends HTMLElement{connectedCallback(){this.style.cssText='display:block;border-radius:12px;background:var(--card-background-color);color:var(--primary-text-color)'}set header(v){if(v){const h=document.createElement('div');h.textContent=v;h.style.cssText='font-size:24px;padding:16px 16px 0';this.prepend(h)}}});
customElements.define('ha-form',class extends HTMLElement{});
</script><script type="module">${js}
const s=(state,unit)=>({state:String(state),attributes:unit?{unit_of_measurement:unit}:{}});
const states={'sensor.collector':s(85.4,'°C'),'sensor.collector_max':s(97.1,'°C'),'sensor.solar_power':s(4.2,'kW'),'sensor.solar_return':s(43,'°C'),
'switch.solar_pump':s('on'),'sensor.speed':s(80,'%'),'sensor.valve':s('low'),'sensor.t1':s(72.5,'°C'),'sensor.t2':s(63,'°C'),'sensor.t3':s(48,'°C'),'sensor.t4':s(31.2,'°C'),
'sensor.boiler':s(69,'°C'),'sensor.boiler_flow':s(66.5,'°C'),'sensor.boiler_return':s(50,'°C'),'switch.boiler_pump':s('on'),'binary_sensor.fault':s('on'),
'sensor.flow':s(38,'°C'),'sensor.return':s(31,'°C'),'sensor.bar':s(1.9,'bar'),'sensor.dead':s('unavailable','°C')};
for(const [id,e] of Object.entries(states))e.entity_id=id;
const v=(entity,x={})=>({entity,...x});
const full={type:'custom:heating-schematic-card',solar:{temperature:v('sensor.collector'),maximum:v('sensor.collector_max'),power:v('sensor.solar_power'),return:v('sensor.solar_return'),pump:{entity:'switch.solar_pump',speed:v('sensor.speed')}},
valve:{entity:'sensor.valve',state_top:'high',state_bottom:'low'},tank:{sensor_1:v('sensor.t1'),sensor_2:v('sensor.t4')},generator_1:{temperature:v('sensor.boiler'),flow:v('sensor.boiler_flow'),pump:{entity:'switch.boiler_pump'}},
circuit_1:{flow:v('sensor.flow'),return:v('sensor.return')},pressure:{value:v('sensor.bar')}};
const four={...full,title:'Four sensors, no solar',solar:{show:false},tank:{sensors:4,sensor_1:v('sensor.t1',{decimals:0}),sensor_2:v('sensor.t2'),sensor_3:v('sensor.t3'),sensor_4:v('sensor.t4')},
circuit_1:{...full.circuit_1,name:'Ground floor',pump:{show:true,delta:5,label:'Pump'}},generator_1:{...full.generator_1,alert_entity:'binary_sensor.fault',return:v('sensor.boiler_return')}};
const small={...full,valve:{show:false},generator_1:{show:false},circuit_1:{show:false},solar:{...full.solar,modules:1,sun:false,name:''},tank:{name:'',sensors:1,sensor_1:v('sensor.dead')}};
const list=[[full,640,'dark','de'],[full,340,'dark','de'],[full,340,'light','en'],[four,640,'light','en'],[four,340,'dark','de'],[small,340,'dark','de'],[{type:full.type},640,'dark','en'],[{...full,display:{font_scale:1.3}},340,'dark','de'],[{...full,tank:{...full.tank,name:'Pufferspeicher im Heizungskeller'},circuit_1:{...full.circuit_1,name:'Fußbodenheizung Erdgeschoss'}},340,'dark','de']];

Object.assign(states,{'sensor.w':s(54,'°C'),'sensor.f2':s(52,'°C'),'sensor.r2':s(41,'°C'),'sensor.mix':s(45,'%'),'sensor.kw':s(2.1,'kW'),'sensor.outflow':s(48,'°C')});for(const [id,e] of Object.entries(states))e.entity_id=id;
const second={show:true,type:'gas',temperature:v('sensor.t2'),flow:v('sensor.t3'),return:v('sensor.r2'),power:v('sensor.kw'),pump:{entity:'switch.boiler_pump'}};
const c2={show:true,flow:v('sensor.f2'),return:v('sensor.r2'),pump:{show:true,entity:'switch.solar_pump',label:'Pumpe'}};
const mix={show:true,position:v('sensor.mix')};
const water={show:true,temperature:v('sensor.w'),pump:{entity:'switch.solar_pump'}};
const all={...full,generator_1:{...full.generator_1,type:'heat_pump',return:v('sensor.boiler_return'),power:v('sensor.kw')},generator_2:second,circuit_1:{...full.circuit_1,mixer:mix,pump:{show:true,entity:'switch.solar_pump'}},circuit_2:c2,hot_water:water};
const rad={...full,circuit_1:{...full.circuit_1,type:'radiator',mixer:mix,pump:{show:true,delta:5,label:'Pumpe'}},generator_1:{...full.generator_1,type:'pellet',power:v('sensor.kw')}};
if(location.hash==='#2')list.splice(0,99,[all,640,'dark','de'],[all,340,'dark','de'],[rad,640,'dark','de'],[rad,340,'light','de'],
[{...full,generator_1:{...full.generator_1,type:'heating_rod',active_entity:'switch.boiler_pump',power:v('sensor.kw')},hot_water:{...water,type:'fresh'}},640,'light','de'],
[{...full,generator_1:{...full.generator_1,type:'heating_rod',power:v('sensor.kw'),active_entity:'switch.boiler_pump'},generator_2:{...second,type:'oil'},circuit_1:{show:false},circuit_2:c2},340,'dark','de'],
[{...full,generator_2:{...second,type:'heat_pump',alert_entity:'binary_sensor.fault'}},340,'dark','de'],[{...full,hot_water:water},340,'dark','de'],
[{...full,generator_1:{...full.generator_1,type:'oil',active_entity:'sensor.dead'},circuit_1:{show:false},hot_water:water,display:{background:false}},340,'dark','en']);
/*cards*/for(const [config,width,theme,language] of list){const c=document.createElement('heating-schematic-card');c.setConfig(config);c.hass={states,language,formatEntityState:e=>{const n=Number(e.state),u=e.attributes.unit_of_measurement;return (Number.isFinite(n)?n.toLocaleString(language):e.state)+(u?' '+u:'')}};
const d=document.createElement('div');d.className=theme;d.style.width=width+'px';d.append(c);document.body.append(d)}
const e=document.createElement('heating-schematic-card-editor');e.setConfig({...full,grid_options:{columns:12}});e.hass={states,language:'de'};
const p=document.createElement('pre');document.body.prepend(p);document.body.append(e);await e.updateComplete;
const form=e.shadowRoot.querySelector('ha-form');let saved;e.addEventListener('config-changed',x=>saved=x.detail.config);
const data=structuredClone(form.data);data.tank.name=undefined;data.circuit_1.show=false;form.dispatchEvent(new CustomEvent('value-changed',{detail:{value:data}}));
const names=[];const walk=(a)=>a.forEach(f=>{const l=form.computeLabel(f);if(l===f.name)names.push(f.name);if(f.schema)walk(f.schema)});walk(form.schema);
let action;document.addEventListener('hass-action',x=>action=x.detail);
document.querySelector('heating-schematic-card').shadowRoot.querySelector('.tap').dispatchEvent(new MouseEvent('click',{bubbles:true}));
p.textContent='EDITOR '+JSON.stringify({unlabeled:names,tank:saved.tank,circuit:saved.circuit_1,grid:saved.grid_options,action});p.style.cssText='white-space:pre-wrap;width:640px';
e.style.display='none';
</script>`;
mkdirSync('.preview', { recursive: true });
writeFileSync('.preview/index.html', page);

// Pictures for the README, one page each
const [head] = page.split('/*cards*/');
const put = (config, width, theme, language) => `{const c=document.createElement('heating-schematic-card');c.setConfig(${config});
c.hass={states,language,formatEntityState:e=>{const u=e.attributes.unit_of_measurement;return Number(e.state).toLocaleString(language)+(u?' '+u:'')}};
const d=document.createElement('div');d.className='${theme}';d.style.width='${width}px';d.append(c);document.body.append(d)}`.replaceAll('language', `'${language}'`).replace("{states,'", "{states,language:'").replace("'en',formatEntityState", "'en',formatEntityState");
const pictures = {
  overview: [put('{...full,generator_1:{...full.generator_1,return:v("sensor.boiler_return")}}', 900, 'dark', 'en')],
  full: [put('{...all,generator_1:{...all.generator_1,temperature:v("sensor.t3"),flow:v("sensor.t3"),return:v("sensor.r2")},generator_2:{...second,flow:v("sensor.t2"),return:v("sensor.boiler_return"),power:undefined},circuit_2:{...all.circuit_2,pump:{show:true,entity:"switch.solar_pump"}}}', 1000, 'dark', 'en')],
  phone: [put('{...full,solar:{show:false},valve:{show:false},generator_1:{...full.generator_1,type:"heat_pump",flow:v("sensor.t3"),temperature:v("sensor.t3")},tank:{sensors:3,sensor_1:v("sensor.t3"),sensor_2:v("sensor.r2"),sensor_3:v("sensor.t4")},circuit_1:{...full.circuit_1,type:"radiator"}}', 360, 'light', 'en'), put('{...full,hot_water:water}', 360, 'dark', 'en')],
};
for (const [name, cards] of Object.entries(pictures)) writeFileSync(`.preview/${name}.html`, `${head}document.body.style.background='transparent';${cards.join('')}</script>`);
