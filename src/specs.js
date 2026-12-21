'use strict';
// Keyed by the stable mesh name, independent of save IDs and menu order.
// Engine and drive describe the build. Gear counts and 1–10 ratings are
// Nightshift tuning values. "delivery" is a fictional engine swap.
const MotorBook=(()=>{
 const engines={
  S20:'2.0 L inline-six',RB26DETT:'2.6 L twin-turbo inline-six',
  VR38DETT:'3.8 L twin-turbo V6','RB-X GT2':'2.8 L twin-turbo inline-six',
  'RB26 Z2':'2.8 L twin-turbo inline-six',Prince:'1.5 L inline-four',
  GB4:'1.9 L inline-four',L20E:'2.0 L inline-six',L16S:'1.6 L inline-four',
  FJ20E:'2.0 L inline-four',FJ20ET:'2.0 L turbo inline-four',
  RB20DET:'2.0 L turbo inline-six','RB20DET-R':'2.0 L turbo inline-six',
  'EJ22 modified':'2.2 L turbo flat-four','Boxer 9500':'2.0 L turbo flat-four'
 };
 // Engine, driven wheels, gears, braking, stability, shocks, off-road, driver's note
 const builds={
  brat:['Boxer 9500','AWD',6,9,8,10,10,'A Nightshift trophy build of the Brataroo 9500 Turbo. Long-travel shocks and tall tires soak up the wash. Use all six gears on the flats and square up before takeoff.'],
  alsid:['Prince','RWD',5,4,5,6,4,'A tall, chrome-trimmed sedan from the first Skyline generation. Brake early and let the body settle before you turn.'],
  blra:['GB4','RWD',5,5,6,5,3,'The Prince Sport pairs an Italian-designed coupé body with a larger four-cylinder engine. Carry speed through wide, flowing bends.'],
  s50:['Prince','RWD',5,5,6,6,5,'A compact four-door with a light touch on turn-in. Smooth steering keeps this early Skyline balanced through linked corners.'],
  kpgc10:['S20','RWD',5,6,5,5,4,'The boxy Hakosuka sends its high-revving straight-six to the rear wheels. Start a slide with a short tap and unwind the steering early.'],
  kpgc110:['S20','RWD',5,6,6,5,4,'The fastback Kenmeri keeps the S20 six under a long hood. Set the nose before the apex and let the rear follow in one sweep.'],
  c111:['L20E','RWD',5,5,6,6,4,'A fuel-injected hardtop with a softer ride than the GT-R. A clean line through the bend leaves more speed for the exit.'],
  c210:['L20E','RWD',5,6,6,6,5,'A naturally aspirated six powers this long, angular coupé. Use its predictable rear axle to link gentle slides.'],
  glvan:['L16S','RWD',5,5,5,7,6,'The Skyline workhorse has a long cargo roof and compliant suspension. It rides out rough edges well, but needs room to stop.'],
  delivery:['RB20DET','RWD',5,7,4,6,5,'A Nightshift concept with a turbo-six swap in a delivery van. The tail swings wide, so countersteer before the next gate.'],
  dr30:['FJ20E','RWD',5,6,7,6,5,'The 2000 RS puts a twin-cam four up front. Its even response rewards a tidy approach to tight garage gates.'],
  iron:['FJ20ET','RWD',5,7,6,5,4,'The Iron Mask adds turbo power behind its narrow nose. Leave a little extra road for the rear to slide on exit.'],
  r31:['RB20DET','RWD',5,7,7,6,5,'A pillarless coupé with a turbo straight-six. Straighten the front wheels early to put the power down on the next straight.'],
  gtsr:['RB20DET-R','RWD',5,8,8,5,4,'A touring-car homologation special with a larger turbo. Its firm setup rewards decisive braking on clean pavement.'],
  hcr32:['RB20DET','RWD',5,7,7,6,5,'Four doors and a single turbo give this R32 a different character. Rear-wheel drive makes it easy to rotate into a long drift.'],
  r32:['RB26DETT','AWD',5,8,8,7,6,'The R32 brought the GT-R back with twin turbos and all-wheel drive. Brake in a straight line, then use its grip to pull out of the turn.'],
  bnr32:['RB26DETT','AWD',5,8,9,6,5,'A competition-minded R32 with extra stability. Make one clean steering input and let the chassis hold the line.'],
  groupa:['RB26DETT','AWD',5,10,9,4,3,'The blue No. 12 touring car runs a stiff circuit setup. Brake late on smooth tarmac and keep the tires off loose shoulders.'],
  r33:['RB26DETT','AWD',5,8,9,7,6,'A longer wheelbase gives this GT-R a planted feel on fast sweepers. Turn in a little earlier for the tight ones.'],
  '400r':['RB-X GT2','AWD',5,9,9,6,5,'NISMO stretched the straight-six to 2.8 liters. Use the extra pull between bends and brake before the road tightens.'],
  r34:['RB26DETT','AWD',6,9,9,7,6,'The R34 pairs the familiar twin-turbo six with an extra gear. Watch the shift lights on longer drag runs.'],
  ztune:['RB26 Z2','AWD',6,10,10,6,5,'A hand-built 2.8-liter engine sits at the heart of the Z-tune. Strong braking and quick recovery suit back-to-back hairpins.'],
  r35:['VR38DETT','AWD',6,9,10,8,6,'The GT-R moved to a twin-turbo V6 and dual-clutch transmission. Its stable chassis is at home on fast highway runs.'],
  nismo:['VR38DETT','AWD',6,10,10,6,5,'The NISMO sharpens the R35 for paved circuits. Stay on the racing line to get the best from its brakes and firm suspension.'],
  '22b':['EJ22 modified','AWD',5,9,9,10,10,'A wide-body Impreza with a low-mounted boxer engine. Downshift before hairpins and square up for jumps so all four tires land together.']
 };
 return file=>{
  const [engine,drive,gears,braking,stability,shocks,offroad,note]=builds[file];
  return {engine,layout:engines[engine],drive,gears,braking,stability,shocks,offroad,note}
 }
})();
if(typeof module!=='undefined')module.exports=MotorBook;
