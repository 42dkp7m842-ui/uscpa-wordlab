// Locations on two illustrated 3 x 4 sheets. Shared settings are reused when
// the relationship or situation changes. The unseen probes have no image.
const shots=[
 'Friends meeting after work','A coffee break at work','A video call',
 'A phone call at the station','At a hotel reception desk','Friends sharing travel photos',
 'Meeting someone at a conference','Looking for a table at a café','At an airport check-in desk',
 'Carrying bags on a train','Checking a schedule together','A quiet evening at home',
 'Checking figures with a colleague','Working on a document','A team discussion',
 'Two drinks at a coffee shop','A lunch break with a teammate','Listening to a tired friend',
 'A phone call about a shipment','A ride from the station in the rain','A busy colleague with paperwork',
 'Preparing a meal together','Directions in the lobby','Friends at a movie theater'
];
// One suggested emphasis per model, not a mandatory stress pattern.
export const settings={
 rain:[[0,'Friday'],[1,'afternoon'],[2,'two']],
 repeat:[[3,'exit'],[2,'day'],[4,'room number']],
 curious:[[5,'how'],[1,'make'],[6,'here']],
 check:[[7,'inside'],[14,'total'],[8,'Chicago']],
 help:[[9,'bag'],[12,'numbers'],[4,'cab']],
 time:[[10,'calendar'],[13,'double-check'],[2,'get back']],
 preference:[[11,'stay in'],[7,'inside'],[2,'online']],
 delay:[[3,'ten minutes'],[13,'three'],[18,'tomorrow']],
 sympathy:[[17,'rough'],[20,'help'],[5,'looking forward']],
 repair:[[15,'iced'],[14,'Thursday'],[2,'fifty']],
 invite:[[23,'movie'],[16,'lunch'],[6,'coffee']],
 pushback:[[3,'train'],[12,'tomorrow morning'],[2,'team leads']],
 explain:[[10,'play it by ear'],[12,'cutoff'],[4,'extras']],
 thanks:[[19,'soaked'],[12,'time'],[14,'difference']],
 end:[[0,'train'],[1,'meeting'],[2,'another call']],
 reason:[[0,'closer'],[14,'traveled more'],[12,'less work']],
 followup:[[5,'hotels'],[13,'draft'],[2,'invoices']],
 offer:[[21,'chop'],[14,'notes'],[22,'way']]
};
export function picture(n,mini=false){
  if(!Number.isInteger(n)||!shots[n])return '';
  const x=n%3,y=Math.floor(n%12/3);
  return '<div class="fl-scene'+(mini?' mini':'')+'" role="img" aria-label="'+shots[n]+'"><span class="'+(n<12?'day-scene':'work-scene')+'" style="background-position:'+x*50+'% '+y*100/3+'%"></span></div>';
}
export function emphasis(reply,word,esc){
  const i=word?reply.toLowerCase().indexOf(word.toLowerCase()):-1;
  if(i<0)return esc(reply);
  return esc(reply.slice(0,i))+'<strong class="beat">'+esc(reply.slice(i,i+word.length))+'</strong>'+esc(reply.slice(i+word.length));
}
