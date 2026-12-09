"use strict";function _inheritsLoose(t,o){t.prototype=Object.create(o.prototype),t.prototype.constructor=t,_setPrototypeOf(t,o);}function _setPrototypeOf(t,e){return _setPrototypeOf=Object.setPrototypeOf?Object.setPrototypeOf.bind():function(t,e){return t.__proto__=e,t;},_setPrototypeOf(t,e);}/**
 * Battle Factory app
 *
 * A single-player Battle Factory that runs entirely in the browser: the simulator, the trainer AI and
 * the challenge rules run in a web worker (js/factory-worker.js, built from
 * ../pokemon-showdown/factory/worker.ts), and this page renders the screens and the battle, using the
 * client's battle engine. Progress is kept in localStorage.
 *
 * The battle controls are adapted from panel-battle.tsx.
 *
 * @license AGPLv3
 */

























































































































var SAVE_KEY='battleFactory.save';
var PLAYER_KEY='battleFactory.player';
var MUTE_KEY='battleFactory.mute';


var PLAYER_AVATARS=[
'lucas','dawn','hilbert','hilda','nate','rosa','calem','serena','elio','selene','victor','gloria',
'florian-s','juliana-s'];


function readStorage(key,fallback){
try{
var value=localStorage.getItem(key);
return value?JSON.parse(value):fallback;
}catch(_unused){
return fallback;
}
}

function writeStorage(key,value){
try{
localStorage.setItem(key,JSON.stringify(value));
}catch(_unused2){}
}





function TypeIcon(props){
var type=props.type||'???';
return preact.h("img",{
src:Dex.resourcePrefix+"sprites/types/"+encodeURIComponent(type)+".png",alt:type,title:type,
width:"32",height:"14","class":"pixelated factory-typeicon"}
);
}

function PokemonIcon(props){
return preact.h("span",{"class":"picon",style:Dex.getPokemonIcon(props.pokemon)});
}

var STAT_NAMES={hp:'HP',atk:'Atk',def:'Def',spa:'SpA',spd:'SpD',spe:'Spe'};

function statLine(set){
var evs=Object.entries(set.evs||{}).filter(function(_ref){var value=_ref[1];return value;}).
map(function(_ref2){var stat=_ref2[0],value=_ref2[1];return value+" "+STAT_NAMES[stat];}).join(' / ');
return""+(set.nature||'Hardy')+(evs?" \xB7 "+evs:'');
}

function baseSpeciesID(set){
return toID(Dex.species.get(set.species).baseSpecies);
}

function SetCard(props)

{
var set=props.set;
var species=Dex.species.get(set.species);
var sprite=Dex.getSpriteData(species.name,true,{gen:9,shiny:set.shiny});
var item=Dex.items.get(set.item);
var ability=Dex.abilities.get(set.ability);
return preact.h("div",{"class":"factory-set"+(props.selected?' selected':'')+(props.dim?' dim':'')},
preact.h("div",{"class":"factory-set-sprite"},preact.h("img",{src:sprite.url,alt:""})),
preact.h("strong",{"class":"factory-set-name"},species.name),
set.shiny&&preact.h("small",{"class":"factory-shiny",title:"Shiny"}," \u2605"),
props.badge&&preact.h("small",{"class":"factory-badge"}," ",props.badge),
preact.h("div",null,species.types.map(function(type){return preact.h(TypeIcon,{type:type});})),
preact.h("div",{"class":"factory-set-line"},
preact.h("span",{"class":"itemicon",style:Dex.getItemIcon(item)})," ",item.name||'No item'
),
preact.h("div",{"class":"factory-set-line",title:ability.shortDesc||ability.desc||''},
ability.name||set.ability," \xB7 Tera ",preact.h(TypeIcon,{type:set.teraType})
),
preact.h("ul",{"class":"factory-moves"},
set.moves.map(function(moveName){
var move=Dex.moves.get(moveName);
return preact.h("li",{title:move.shortDesc||move.desc||''},
preact.h(TypeIcon,{type:move.type})," ",move.name,
move.category!=='Status'&&preact.h("small",{"class":"factory-bp"}," ",move.basePower||'—')
);
})
),
preact.h("small",{"class":"factory-stats"},statLine(set)),
props.children&&preact.h("div",{"class":"factory-set-buttons"},props.children)
);
}

function Symbols(props){
return preact.h(preact.Fragment,null,props.symbols.map(function(symbol){return(
preact.h("span",{"class":"factory-symbol "+symbol,title:(symbol==='gold'?'Gold':'Silver')+" Symbol"},"\u25C6"));}
));
}


var BATTLE_WIDTH=642;var





BattleFrame=function(_preact$Component){function BattleFrame(){var _this;for(var _len=arguments.length,args=new Array(_len),_key=0;_key<_len;_key++){args[_key]=arguments[_key];}_this=_preact$Component.call.apply(_preact$Component,[this].concat(args))||this;_this.
resizeObserver=null;return _this;}_inheritsLoose(BattleFrame,_preact$Component);var _proto=BattleFrame.prototype;_proto.
shouldComponentUpdate=function shouldComponentUpdate(){
return false;
};_proto.
componentDidMount=function componentDidMount(){
var view=this.base.querySelector('.factory-battle-view');
var fit=function(){
var scale=Math.min(1,view.clientWidth/BATTLE_WIDTH);
view.style.setProperty('--battle-scale',""+scale);
};
fit();
this.resizeObserver=new ResizeObserver(fit);
this.resizeObserver.observe(view);
this.props.onMount(this.base);
};_proto.
componentWillUnmount=function componentWillUnmount(){var _this$resizeObserver;
(_this$resizeObserver=this.resizeObserver)==null||_this$resizeObserver.disconnect();
};_proto.
render=function render(){
return preact.h("div",{"class":"factory-battle-frame"},
preact.h("div",{"class":"factory-battle-view"},preact.h("div",{"class":"battle"})),
preact.h("div",{"class":"battle-log"})
);
};return BattleFrame;}(preact.Component);var






FactoryApp=function(_preact$Component2){





















function FactoryApp(){var _document$getElementB;var _this2;
_this2=_preact$Component2.call(this)||this;_this2.worker=void 0;_this2.player=readStorage(PLAYER_KEY,{name:'',avatar:'lucas'});_this2.muted=readStorage(MUTE_KEY,false);_this2.save=null;_this2.info=null;_this2.trainerStyle='';_this2.error='';_this2.busy=false;_this2.battleSetup=null;_this2.battle=null;_this2.pendingChunks=[];_this2.request=null;_this2.choices=null;_this2.battleResult=null;_this2.battleError='';_this2.battleCount=0;_this2.

































toggleMute=function(){
_this2.muted=!_this2.muted;
writeStorage(MUTE_KEY,_this2.muted);
BattleSound.setMute(_this2.muted);
_this2.forceUpdate();
};_this2.












































attachBattle=function(frame){
var setup=_this2.battleSetup;
var battle=new Battle({
id:"battle-factory-"+setup.battleNumber,
$frame:$(frame).find('.battle'),
$logFrame:$(frame).find('.battle-log')
});
battle.setMute(_this2.muted);
var scene=battle.scene;
scene.tooltips.listen(frame.parentElement);
battle.subscribe(function(){return _this2.forceUpdate();});
_this2.battle=battle;
var chunks=_this2.pendingChunks;
_this2.pendingChunks=[];for(var _i2=0;_i2<
chunks.length;_i2++){var chunk=chunks[_i2];_this2.receiveBattleChunk(chunk);}
_this2.forceUpdate();
};_this2.



























































forfeit=function(){
if(!confirm("Forfeit this battle? It ends your challenge."))return;
_this2.send({type:'forfeit'});
};_this2.

closeBattle=function(){var _this2$battle;
(_this2$battle=_this2.battle)==null||_this2$battle.destroy();
_this2.battle=null;
_this2.battleSetup=null;
_this2.request=null;
_this2.choices=null;
_this2.battleResult=null;
_this2.forceUpdate();
};_this2.

skipAnimation=function(){var _this2$battle2;
(_this2$battle2=_this2.battle)==null||_this2$battle2.seekTurn(Infinity);
};_this2.

toggleBoostedMove=function(e){
var checkbox=e.currentTarget;
var choices=_this2.choices;
if(!choices)return;
if(checkbox.name==='tera')choices.current.tera=checkbox.checked;
_this2.forceUpdate();
};var workerURL=((_document$getElementB=document.getElementById('factory-worker'))==null?void 0:_document$getElementB.getAttribute('href'))||'js/factory-worker.js';_this2.worker=new Worker(workerURL);_this2.worker.onmessage=function(event){return _this2.receive(event.data);};_this2.worker.onerror=function(event){_this2.error="The battle engine crashed: "+event.message+". Reload the page to continue.";_this2.forceUpdate();};BattleSound.setMute(_this2.muted);_this2.send({type:'init',save:readStorage(SAVE_KEY,null),player:_this2.playerForBattle()});return _this2;}_inheritsLoose(FactoryApp,_preact$Component2);var _proto2=FactoryApp.prototype;_proto2.send=function send(request){this.worker.postMessage(request);};_proto2.action=function action(_action){if(this.busy)return;this.busy=true;this.error='';for(var _len2=arguments.length,args=new Array(_len2>1?_len2-1:0),_key2=1;_key2<_len2;_key2++){args[_key2-1]=arguments[_key2];}this.send({type:'action',action:_action,args:args});};_proto2.playerForBattle=function playerForBattle(){return{name:this.player.name.trim()||'Player',avatar:this.player.avatar};};_proto2.setPlayer=function setPlayer(player){this.player=player;writeStorage(PLAYER_KEY,player);this.send({type:'setPlayer',player:this.playerForBattle()});this.forceUpdate();};_proto2.receive=function receive(response){switch(response.type){case'state':this.busy=false;this.save=response.save;this.info=response.info||null;this.trainerStyle=response.trainerStyle||'';this.error=response.error||'';writeStorage(SAVE_KEY,response.save);break;case'battleStart':this.battleSetup=response.setup;this.battle=null;this.pendingChunks=[];this.request=null;this.choices=null;this.battleResult=null;this.battleError='';this.battleCount++;break;case'battle':if(!this.battle){this.pendingChunks.push(response.chunk);return;}this.receiveBattleChunk(response.chunk);return;case'battleEnd':this.battleResult=response.won;this.request=null;this.choices=null;break;case'log':console.warn("[Battle Factory] "+response.message);return;}this.forceUpdate();};_proto2.receiveBattleChunk=function receiveBattleChunk(chunk){var battle=this.battle;var lines=[];var request=null;for(var _i4=0,_chunk$split2=chunk.split('\n');_i4<_chunk$split2.length;_i4++){var line=_chunk$split2[_i4];if(!line)continue;if(line.startsWith('|request|')){var json=line.slice(9);if(json)request=JSON.parse(json);}else if(line.startsWith('|error|')){this.battleError=line.slice(7).replace(/^\[[A-Za-z ]+\] /,'');if(this.request)this.choices=new BattleChoiceBuilder(this.request);}else{lines.push(line);}}if(lines.length)battle.addBatch(lines);if(request)this.receiveRequest(request);this.forceUpdate();};_proto2.receiveRequest=function receiveRequest(request){var battle=this.battle;BattleChoiceBuilder.fixRequest(request,battle);if(request.side){battle.myPokemon=request.side.pokemon;battle.setViewpoint(request.side.id);}this.request=request;this.choices=new BattleChoiceBuilder(request);this.battleError='';};_proto2.choose=function choose(choice){var choices=this.choices;if(!choices||!this.request)return;var error=choices.addChoices(choice);if(error){this.battleError=error;}else{this.battleError='';if(choices.isDone())this.send({type:'choose',choice:choices.toString()});}this.forceUpdate();};_proto2.cancelChoice=function cancelChoice(){var all=arguments.length>0&&arguments[0]!==undefined?arguments[0]:false;var choices=this.choices;if(!choices||!this.request)return;if(choices.isDone()||choices.isEmpty())this.send({type:'choose',choice:'undo'});this.choices=all?new BattleChoiceBuilder(this.request):choices.previous();this.battleError='';this.forceUpdate();};_proto2.

componentWillUnmount=function componentWillUnmount(){var _this$battle;
this.worker.terminate();
(_this$battle=this.battle)==null||_this$battle.destroy();
};_proto2.





uiText=function uiText(id,values){
return preact.h("span",{dangerouslySetInnerHTML:{__html:BattleLog.parseLogMessage(BattleTextParser.ui(id,values))[0]}});
};_proto2.

renderMoveButton=function renderMoveButton(props)


{var _this3=this;
var pp=props.moveData.maxpp?props.moveData.pp+"/"+props.moveData.maxpp:'—';
return preact.h("button",{
"class":"movebutton has-tooltip "+(props.moveData.disabled?'disabled':"type-"+props.type),
"data-tooltip":props.tooltip,"aria-disabled":props.moveData.disabled,
onClick:function(){return!props.moveData.disabled&&_this3.choose(props.choice);}},

props.name,preact.h("br",null),
preact.h("small",{"class":"type"},props.type," ",preact.h("span",{"class":"effectiveness-icon"},props.tags))," ",
preact.h("small",{"class":"pp"},pp),"\xA0"
);
};_proto2.

renderPokemonButton=function renderPokemonButton(props)


{var _this4=this;
var pokemon=props.pokemon;
var onClick=function(){return!props.disabled&&props.choice&&_this4.choose(props.choice);};
var className=(props.disabled?'disabled ':'')+"has-tooltip";
var style=props.disabled==='fade'?'opacity: 0.5':'';
if(!pokemon){
return preact.h("button",{
"class":className,"aria-disabled":!!props.disabled,style:style,"data-tooltip":props.tooltip,
onClick:onClick},
"(empty slot)");
}
var hpColorClass;
switch(BattleScene.getHPColor(pokemon)){
case'y':hpColorClass='hpbar hpbar-yellow';break;
case'r':hpColorClass='hpbar hpbar-red';break;
default:hpColorClass='hpbar';break;
}
return preact.h("button",{
"class":className,"aria-disabled":!!props.disabled,style:style,"data-tooltip":props.tooltip,
onClick:onClick},

preact.h(PokemonIcon,{pokemon:pokemon}),
pokemon.name,
!props.noHPBar&&!pokemon.fainted&&preact.h("span",{"class":hpColorClass},
preact.h("span",{style:{width:Math.round(pokemon.hp*92/pokemon.maxhp)||1}})
),
!props.noHPBar&&pokemon.status&&preact.h("span",{"class":"status "+pokemon.status})
);
};_proto2.

renderMoveMenu=function renderMoveMenu(request,choices){
var active=choices.currentMoveRequest();
var canTerastallize=choices.alreadyTera?null:active.canTerastallize;
return preact.h("div",{"class":"movemenu"},
active.maybeDisabled&&preact.h("p",null,preact.h("em",{"class":"movewarning"},this.uiText('mightBeDisabled'))),
active.maybeLocked&&preact.h("p",null,preact.h("em",{"class":"movewarning"},this.uiText('mightBeLocked'))),
this.renderMoves(active,choices),
preact.h("div",{"class":"megaevo-box"},
canTerastallize&&preact.h("label",{"class":"megaevo"+(choices.current.tera?' cur':'')},
preact.h("input",{type:"checkbox",name:"tera",checked:choices.current.tera,onChange:this.toggleBoostedMove})," ","Terastallize ",
preact.h(TypeIcon,{type:canTerastallize})
)
)
);
};_proto2.

renderMoves=function renderMoves(active,choices){var _this5=this;
var battle=this.battle;
var pokemonIndex=choices.index();
var serverPokemon=choices.request.side.pokemon[pokemonIndex];
var valueTracker=new ModifiableValue(battle,battle.nearSide.active[pokemonIndex],serverPokemon);
var tooltips=battle.scene.tooltips;
var special=choices.moveSpecial(choices.current);
return active.moves.map(function(moveData,i){
var move=battle.dex.moves.get(moveData.name);
var _tooltips$getMoveType=tooltips.getMoveTypeText(move,valueTracker),moveType=_tooltips$getMoveType[0],tags=_tooltips$getMoveType[1];
return _this5.renderMoveButton({
name:move.name,
choice:"move "+(i+1)+special,
type:moveType,
tags:tags,
tooltip:"move|"+moveData.name+"|"+pokemonIndex,
moveData:moveData
});
});
};_proto2.

renderMoveTargetControls=function renderMoveTargetControls(choices){var _choices$currentMove,_this6=this;
var battle=this.battle;
var moveTarget=(_choices$currentMove=choices.currentMove())==null?void 0:_choices$currentMove.target;
var moveChoice=choices.stringChoice(choices.current);
var userSlot=choices.index()+Math.floor(battle.mySide.n/2)*battle.pokemonControlled;
var userSlotCross=battle.farSide.active.length-1-userSlot;

return preact.h(preact.Fragment,null,
battle.farSide.active.map(function(pokemon,i){var _pokemon;
var disabled=false;
if(moveTarget==='adjacentAlly'||moveTarget==='adjacentAllyOrSelf'){
disabled=true;
}else if(moveTarget==='normal'||moveTarget==='adjacentFoe'){
if(Math.abs(userSlotCross-i)>1)disabled=true;
}
if((_pokemon=pokemon)!=null&&_pokemon.fainted)pokemon=null;
return _this6.renderPokemonButton({
pokemon:pokemon,
choice:disabled?'':moveChoice+" +"+(i+1),
disabled:disabled&&'fade',
tooltip:"activepokemon|1|"+i
});
}).reverse(),
preact.h("div",{style:{clear:'left'}}),
battle.nearSide.active.map(function(pokemon,i){var _pokemon2;
var disabled=false;
if(moveTarget==='adjacentFoe'){
disabled=true;
}else if(moveTarget==='normal'||moveTarget==='adjacentAlly'||moveTarget==='adjacentAllyOrSelf'){
if(Math.abs(userSlot-i)>1)disabled=true;
}
if(moveTarget!=='adjacentAllyOrSelf'&&userSlot===i)disabled=true;
if((_pokemon2=pokemon)!=null&&_pokemon2.fainted)pokemon=null;
return _this6.renderPokemonButton({
pokemon:pokemon,
choice:disabled?'':moveChoice+" -"+(i+1),
disabled:disabled&&'fade',
tooltip:"activepokemon|0|"+i
});
})
);
};_proto2.

renderSwitchMenu=function renderSwitchMenu(
request,choices)
{var _choices$currentMoveR,_choices$currentMoveR2,_this7=this;var ignoreTrapping=arguments.length>2&&arguments[2]!==undefined?arguments[2]:false;
var numActive=choices.requestLength();
var maybeTrapped=!ignoreTrapping&&((_choices$currentMoveR=choices.currentMoveRequest())==null?void 0:_choices$currentMoveR.maybeTrapped);
var trapped=!ignoreTrapping&&!maybeTrapped&&((_choices$currentMoveR2=choices.currentMoveRequest())==null?void 0:_choices$currentMoveR2.trapped);
return preact.h("div",{"class":"switchmenu"},
maybeTrapped&&preact.h("em",{"class":"movewarning"},this.uiText('mightBeTrapped'),preact.h("br",null)),
trapped&&preact.h("em",{"class":"movewarning"},this.uiText('cantSwitchTrapped'),preact.h("br",null)),
request.side.pokemon.map(function(serverPokemon,i){
var cantSwitch=trapped||i<numActive||choices.alreadySwitchingIn.includes(i+1)||
serverPokemon.fainted;
return _this7.renderPokemonButton({
pokemon:serverPokemon,
choice:"switch "+(i+1),
disabled:cantSwitch,
tooltip:"switchpokemon|"+i
});
})
);
};_proto2.

renderTeamList=function renderTeamList(){var _this8=this;
var request=this.request;
if(!(request!=null&&request.side))return null;
return preact.h("div",{"class":"switchcontrols"},
preact.h("h3",{"class":"switchselect"},"Team"),
preact.h("div",{"class":"switchmenu"},
request.side.pokemon.map(function(serverPokemon,i){return _this8.renderPokemonButton({
pokemon:serverPokemon,choice:'',disabled:true,tooltip:"switchpokemon|"+i
});})
)
);
};_proto2.


renderChosen=function renderChosen(request,choices){var _this9=this;
if(choices.isEmpty()||request.requestType!=='move'&&request.requestType!=='switch')return null;
var battle=this.battle;
var buf=[];
if(!choices.isDone()||choices.choices.length>1){
buf.push(preact.h("button",{"class":"button",onClick:function(){return _this9.cancelChoice();}},
preact.h("i",{"class":"fa fa-chevron-left","aria-hidden":true})," Back"
),' ');
}
for(var i=0;i<choices.choices.length;i++){
var choiceString=choices.choices[i];
if(choiceString==='pass')continue;
var choice=void 0;
try{
choice=choices.parseChoice(choiceString,i);
}catch(err){
buf.push(preact.h("span",{"class":"message-error"},err.message));
}
if(!choice)continue;
var pokemon=request.side.pokemon[i];
if(choice.choiceType==='move'){var _choices$currentMove2;
var active=request.requestType==='move'?request.active[i]:null;
var actions=choice.tera?
BattleTextParser.ui('actionTerastallize',{TYPE:(active==null?void 0:active.canTerastallize)||'???'}):'';
var target='';
if(choice.targetLoc>0){
var targetPokemon=battle.farSide.active[choice.targetLoc-1];
target=targetPokemon?
BattleTextParser.ui('atTarget',{TARGET:targetPokemon.name}):
BattleTextParser.ui('atSlot',{NUMBER:""+choice.targetLoc});
}else if(choice.targetLoc<0){
var _targetPokemon=battle.nearSide.active[-choice.targetLoc-1];
target=_targetPokemon?
BattleTextParser.ui('atAllyTarget',{TARGET:_targetPokemon.name}):
BattleTextParser.ui('atAllySlot',{NUMBER:""+choice.targetLoc});
}
buf.push(this.uiText('willUseMove',{
POKEMON:pokemon.name,ACTIONS:actions,MOVE:((_choices$currentMove2=choices.currentMove(choice,i))==null?void 0:_choices$currentMove2.name)||'???',AT:target
}));
}else if(choice.choiceType==='switch'){
var _target=request.side.pokemon[choice.targetPokemon-1];
buf.push(this.uiText('willSwitch',{POKEMON:pokemon.name,TARGET:_target.name}));
}
buf.push(preact.h("br",null));
}
return buf;
};_proto2.

renderBattleControls=function renderBattleControls(){var _this0=this;
var battle=this.battle;
if(!battle)return null;
var result=this.battleResult;

if(battle.ended||result!==null){var _this$save;
if(!battle.atQueueEnd){
return preact.h("div",{"class":"whatdo"},
preact.h("button",{"class":"button",onClick:this.skipAnimation},
preact.h("i",{"class":"fa fa-fast-forward","aria-hidden":true})," Skip animation"
)
);
}
var run=(_this$save=this.save)==null?void 0:_this$save.run;
var next='Continue';
if((run==null?void 0:run.phase)==='over')next='See results';else
if((run==null?void 0:run.phase)==='rent')next='Choose new rentals';else
if((run==null?void 0:run.phase)==='swap')next='Trade Pokémon';
return preact.h("div",{"class":"whatdo factory-battle-result"},
preact.h("p",null,result?preact.h("strong",null,"You won!"):preact.h("strong",null,"You lost.")),
preact.h("button",{"class":"button factory-primary",onClick:this.closeBattle,disabled:result===null},
next," ",preact.h("i",{"class":"fa fa-chevron-right","aria-hidden":true})
)
);
}

var request=this.request;
var choices=this.choices;
if(!battle.atQueueEnd){
return preact.h("div",{"class":"whatdo"},
preact.h("button",{"class":"button",onClick:this.skipAnimation},
preact.h("i",{"class":"fa fa-fast-forward","aria-hidden":true})," Skip animation"
)
);
}
if(!request||!choices)return preact.h("div",{"class":"whatdo"},preact.h("em",null,"Waiting for the battle to start\u2026"));
var error=this.battleError&&preact.h("p",{"class":"message-error"},this.battleError);

if(request.requestType==='wait'||choices.isDone()){
return preact.h(preact.Fragment,null,
preact.h("div",{"class":"whatdo"},
error,
request.requestType!=='wait'&&this.renderChosen(request,choices),
preact.h("em",null,this.uiText('waitingOpponent'))," ",
request.requestType!=='wait'&&!choices.noCancel&&
preact.h("button",{"class":"button",onClick:function(){return _this0.cancelChoice(true);}},"Cancel")
),
this.renderTeamList()
);
}

if(request.requestType==='move'){
var index=choices.index();
var pokemon=request.side.pokemon[index];
if(choices.current.move){var _choices$currentMove3;
var moveName=(_choices$currentMove3=choices.currentMove())==null?void 0:_choices$currentMove3.name;
return preact.h(preact.Fragment,null,
preact.h("div",{"class":"whatdo"},
error,
this.renderChosen(request,choices),
this.uiText('moveTarget',{POKEMON:pokemon.name,MOVE:moveName})
),
preact.h("div",{"class":"switchcontrols"},
preact.h("div",{"class":"switchmenu"},this.renderMoveTargetControls(choices))
)
);
}
return preact.h(preact.Fragment,null,
preact.h("div",{"class":"whatdo"},
error,
this.renderChosen(request,choices),
this.uiText('whatDo',{POKEMON:pokemon.name})
),
preact.h("div",{"class":"movecontrols"},
preact.h("h3",{"class":"moveselect"},"Attack"),
this.renderMoveMenu(request,choices)
),
preact.h("div",{"class":"switchcontrols"},
preact.h("h3",{"class":"switchselect"},"Switch"),
this.renderSwitchMenu(request,choices)
)
);
}

if(request.requestType==='switch'){
var _pokemon3=request.side.pokemon[choices.index()];
return preact.h(preact.Fragment,null,
preact.h("div",{"class":"whatdo"},
error,
this.renderChosen(request,choices),
this.uiText('replaceWho',{POKEMON:_pokemon3.name})
),
preact.h("div",{"class":"switchcontrols"},
preact.h("h3",{"class":"switchselect"},"Switch"),
this.renderSwitchMenu(request,choices,true)
)
);
}


return preact.h("div",{"class":"whatdo"},
preact.h("button",{"class":"button",onClick:function(){return _this0.choose('default');}},"Continue")
);
};_proto2.





renderHeader=function renderHeader(){var _this$save2;
var run=(_this$save2=this.save)==null?void 0:_this$save2.run;
var info=this.info;
var inRun=run&&run.phase!=='over'&&info;
return preact.h("header",{"class":"factory-header"},
preact.h("h1",null,"Battle Factory"),
inRun&&preact.h("span",{"class":"factory-status"},
info.modeName," \xB7 Round ",preact.h("strong",null,info.round)," (",info.tierLabel,") \xB7 ","Battle ",
preact.h("strong",null,info.battleInRound)," of ",info.battlesPerRound," \xB7 ","Win streak: ",
preact.h("strong",null,run.wins)
),
preact.h("span",{"class":"factory-header-buttons"},
preact.h("button",{"class":"button",onClick:this.toggleMute,title:this.muted?'Sound is off':'Sound is on'},
preact.h("i",{"class":"fa "+(this.muted?'fa-volume-off':'fa-volume-up'),"aria-hidden":true})," ",
this.muted?'Sound off':'Sound on'
)
)
);
};_proto2.

renderNotice=function renderNotice(run){
var notice=run==null?void 0:run.notice;
return preact.h(preact.Fragment,null,
this.error&&preact.h("div",{"class":"factory-notice factory-error"},this.error),
notice&&preact.h("div",{"class":"factory-notice"+(run.symbolEarned?" factory-symbol-earned "+run.symbolEarned:'')},
run.symbolEarned&&preact.h("span",{"class":"factory-symbol "+run.symbolEarned},"\u25C6")," ",notice
)
);
};_proto2.

renderStart=function renderStart(){var _this1=this;
var save=this.save;
var run=save.run;
var player=this.player;
return preact.h("div",{"class":"factory-screen"},
this.renderNotice(null),
(run==null?void 0:run.phase)==='over'&&preact.h("div",{"class":"factory-infobox"},
preact.h("h3",null,"Your challenge is over"),
preact.h("p",null,
run.lostTo?preact.h(preact.Fragment,null,"You were defeated by ",preact.h("strong",null,run.lostTo)):preact.h(preact.Fragment,null,"You gave up")," ","with a streak of ",
preact.h("strong",null,run.wins)," win",run.wins===1?'':'s',"."
),
run.team.length>0&&preact.h("p",null,"Final team: ",run.team.map(function(set){return preact.h(PokemonIcon,{pokemon:set.species});}))
),
preact.h("p",null,"Rent Pok\xE9mon and see how many trainers you can beat in a row. Every 7 wins, you rent a fresh team from a stronger pool. After each win you may trade one of your Pok\xE9mon for one of your opponent's. The Factory Head waits at battles 21 and 42. One loss ends the challenge."



),
preact.h("p",{"class":"factory-start-buttons"},
preact.h("button",{"class":"button factory-primary",onClick:function(){return _this1.action('start','singles');}},"Singles challenge"

)," ",preact.h("small",null,"single battles with 3 rental Pok\xE9mon"),preact.h("br",null),
preact.h("button",{"class":"button factory-primary",onClick:function(){return _this1.action('start','doubles');}},"Doubles challenge"

)," ",preact.h("small",null,"double battles with 3 rental Pok\xE9mon: two lead, one waits in the back")
),
preact.h("h3",null,"Records"),
preact.h("table",{"class":"factory-records"},
preact.h("tr",null,preact.h("th",null),preact.h("th",null,"Best streak"),preact.h("th",null,"Challenges"),preact.h("th",null,"Symbols")),
['singles','doubles'].map(function(mode){
var record=save.records[mode];
return preact.h("tr",null,
preact.h("td",null,mode==='singles'?'Singles':'Doubles'),
preact.h("td",null,record.best),
preact.h("td",null,record.runs),
preact.h("td",null,preact.h(Symbols,{symbols:record.symbols}))
);
})
),
preact.h("h3",null,"You"),
preact.h("p",null,
preact.h("label",null,"Name: ",preact.h("input",{
"class":"textbox",type:"text",maxLength:18,value:player.name,placeholder:"Player",
onInput:function(e){return _this1.setPlayer(Object.assign({},player,{name:e.currentTarget.value}));}}
))
),
preact.h("div",{"class":"factory-avatars"},
PLAYER_AVATARS.map(function(avatar){return(
preact.h("button",{
"class":"factory-avatar"+(avatar===player.avatar?' cur':''),title:avatar,
onClick:function(){return _this1.setPlayer(Object.assign({},player,{avatar:avatar}));}},
preact.h("img",{src:Dex.resolveAvatar(avatar),alt:avatar,width:"80",height:"80"})));}
)
)
);
};_proto2.

renderRent=function renderRent(run,info){var _this10=this;
var teamSize=info.teamSize,leads=info.leads;
return preact.h("div",{"class":"factory-screen"},
this.renderNotice(run),
preact.h("p",null,"Choose ",
preact.h("strong",null,teamSize)," rental Pok\xE9mon. They battle in the order you pick them, so the first ",
leads===1?'one leads':'two lead',". The order can't be changed later."
),
preact.h("div",{"class":"factory-sets"},
run.rentals.map(function(set,i){
var pickIndex=run.picks.indexOf(i);
var picked=pickIndex>=0;
return preact.h(SetCard,{set:set,selected:picked,badge:picked?"#"+(pickIndex+1):''},
picked?
preact.h("button",{"class":"button",onClick:function(){return _this10.action('toggleRental',i);}},"Return"):
preact.h("button",{
"class":"button",disabled:run.picks.length>=teamSize,
onClick:function(){return _this10.action('toggleRental',i);}},
"Rent")
);
})
),
preact.h("p",null,
preact.h("button",{
"class":"button factory-primary",disabled:run.picks.length!==teamSize,
onClick:function(){return _this10.action('confirmTeam');}},
"Confirm team (",
run.picks.length,"/",teamSize,")"
)
)
);
};_proto2.


renderOpponent=function renderOpponent(trainer){
return preact.h("div",{"class":"factory-infobox factory-opponent"+(trainer.isHead?' head':'')},
preact.h("img",{src:Dex.resolveAvatar(trainer.avatar),alt:"",width:"80",height:"80"}),
preact.h("div",null,
trainer.isHead?
preact.h("strong",{"class":"factory-head"},"The Factory Head, ",
trainer.name.replace(/^Factory Head /,''),", has appeared!"
):
preact.h(preact.Fragment,null,"Next opponent: ",preact.h("strong",null,trainer.name)),
preact.h("br",null),this.trainerStyle
)
);
};_proto2.

renderPrep=function renderPrep(run,info){var _this11=this;
var trainer=run.trainer;
var leads=info.leads;
return preact.h("div",{"class":"factory-screen"},
this.renderNotice(run),
this.renderOpponent(trainer),
preact.h("h3",null,"Your team"),
preact.h("div",{"class":"factory-sets"},
run.team.map(function(set,i){return preact.h(SetCard,{set:set,badge:i<leads?'Lead':''});})
),
preact.h("p",null,
preact.h("button",{"class":"button factory-primary",onClick:function(){return _this11.action('startBattle');}},
trainer.isHead?'Challenge the Factory Head!':'Battle!'
)," ",
preact.h("button",{
"class":"button",onClick:function(){
if(confirm("Give up this challenge? Your streak of "+run.wins+" will be recorded."))_this11.action('abandon');
}},
"Give up")
)
);
};_proto2.

renderSwap=function renderSwap(run,info){var _this12=this;
var defeated=run.defeated;
var leads=info.leads;
var keeping=run.team.filter(function(_,i){return i!==run.swapOut;}).map(baseSpeciesID);
return preact.h("div",{"class":"factory-screen"},
this.renderNotice(run),
run.trainer&&this.renderOpponent(run.trainer),
preact.h("p",null,"Would you like to swap a Pok\xE9mon? You may trade one of yours for one of ",
defeated.name,"'s: first pick the Pok\xE9mon to let go, then the one to take. The new Pok\xE9mon takes its place in your lineup."

),
preact.h("h3",null,"Your team"),
preact.h("div",{"class":"factory-sets"},
run.team.map(function(set,i){
var selected=run.swapOut===i;
return preact.h(SetCard,{set:set,selected:selected,badge:selected?'Trading away':i<leads?'Lead':''},
selected?
preact.h("button",{"class":"button",onClick:function(){return _this12.action('selectSwapOut',null);}},"Keep"):
preact.h("button",{"class":"button",onClick:function(){return _this12.action('selectSwapOut',i);}},"Trade away")
);
})
),
preact.h("h3",null,defeated.name,"'s team"),
preact.h("div",{"class":"factory-sets"},
defeated.team.map(function(set,i){
var unavailable=run.swapOut===null||keeping.includes(baseSpeciesID(set));
return preact.h(SetCard,{set:set,dim:unavailable},
preact.h("button",{"class":"button",disabled:unavailable,onClick:function(){return _this12.action('takeFromDefeated',i);}},"Take"

)
);
})
),
preact.h("p",null,preact.h("button",{"class":"button factory-primary",onClick:function(){return _this12.action('keepTeam');}},"Keep my team"))
);
};_proto2.

renderBattle=function renderBattle(){
var setup=this.battleSetup;
var battle=this.battle;
var inProgress=battle&&!battle.ended&&this.battleResult===null;
return preact.h("div",{"class":"factory-screen factory-battle-screen"},
preact.h("div",{"class":"factory-battle"},
preact.h(BattleFrame,{key:this.battleCount,onMount:this.attachBattle}),
preact.h("div",{"class":"battle-controls factory-controls",role:"region","aria-label":"Battle controls"},
this.renderBattleControls()
)
),
preact.h("p",{"class":"factory-battle-footer"},"Battle ",
setup.battleNumber," against ",preact.h("strong",null,setup.trainer.name)," ",
inProgress&&preact.h("button",{"class":"button",onClick:this.forfeit},"Forfeit")
)
);
};_proto2.

render=function render(){
var save=this.save;
var screen;
if(!save){
screen=preact.h("p",{"class":"factory-loading"},"Loading the Battle Factory\u2026");
}else if(this.battleSetup){
screen=this.renderBattle();
}else{
var run=save.run;
var info=this.info;
if(!run||run.phase==='over'||!info){
screen=this.renderStart();
}else if(run.phase==='rent'){
screen=this.renderRent(run,info);
}else if(run.phase==='prep'){
screen=this.renderPrep(run,info);
}else if(run.phase==='swap'){
screen=this.renderSwap(run,info);
}else{

screen=preact.h("p",{"class":"factory-loading"},"Starting the battle\u2026");
}
}
return preact.h("div",{"class":"factory"+(this.busy?' busy':'')},
this.renderHeader(),
screen
);
};return FactoryApp;}(preact.Component);


var appRoot=document.getElementById('factory-app');
appRoot.innerHTML='';
preact.render(preact.h(FactoryApp,null),appRoot);
//# sourceMappingURL=factory-app.js.map