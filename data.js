'use strict';
// ---------- ENGINE DATABASE (values are typical / approximate) ----------
const ENGINES=[
{id:'i3',name:'Inline-3',short:'I3',family:'piston',layout:'inline',n:3,fire:[1,2,3],fireTxt:'1-2-3',bore:71.9,stroke:82,cr:10,redline:6500,bmep:17,hp:'70–270 hp',tq:'95–390 Nm',fuel:'Petrol',turbo:true,cats:['Petrol','Turbo','India'],
 tag:'Small, light and thrifty — the modern city-car favourite',
 about:'Three cylinders fire every 240°, giving an off-beat thrum. Fewer cylinders means less friction, weight and cost, so turbo 3-cylinders have replaced many 1.4–1.6 L fours.',
 cars:[['Ford Fiesta / Focus 1.0 EcoBoost',0],['Toyota GR Yaris 1.6 turbo',0],['Maruti Suzuki Swift / Baleno 1.2',1],['Tata Punch / Altroz 1.2 Revotron',1]],
 pros:['Light, compact, cheap','Low friction = good economy','Turbo versions pull like bigger engines'],cons:['Needs a balance shaft','Rough and vocal at idle','Less refined than a four'],
 balance:'Rocking couple – balance shaft',sound:'Raspy, uneven thrum',best:'City cars, hot hatches'},
{id:'i4',name:'Inline-4 (Petrol)',short:'I4',family:'piston',layout:'inline',n:4,fire:[1,3,4,2],fireTxt:'1-3-4-2',bore:86,stroke:86,cr:11,redline:6800,bmep:12,hp:'80–330 hp',tq:'110–420 Nm',fuel:'Petrol',turbo:false,cats:['Petrol','India'],
 tag:'The world’s default engine — the sweet spot of cost, size and smoothness',
 about:'Most cars on the road use a four. Hybrids pair an Atkinson-cycle four with an electric motor for efficiency; turbo versions (TGDi, TFSI, VTEC Turbo) make 250–330 hp from 2.0 L.',
 cars:[['Honda City / Elevate 1.5',1],['Maruti Suzuki Brezza / Ertiga 1.5',1],['Toyota Innova Hycross 2.0 hybrid',1],['Mazda MX-5 2.0',0],['Honda Civic Type R 2.0 turbo',0]],
 pros:['Compact and affordable','Good balance of smoothness and economy','Huge variety of tunes'],cons:['Second-order vibration at high rpm','Not very characterful'],
 balance:'Secondary imbalance – balance shafts in larger units',sound:'Neutral buzz',best:'Everyday cars, hybrids'},
{id:'i4d',name:'Inline-4 Turbo-Diesel',short:'I4D',family:'piston',layout:'inline',n:4,fire:[1,3,4,2],fireTxt:'1-3-4-2',bore:86,stroke:94,cr:15.5,redline:4800,bmep:19,hp:'110–200 hp',tq:'280–450 Nm',fuel:'Diesel',turbo:true,cats:['Diesel','Turbo','India'],
 tag:'Torque-rich and frugal — compression ignition, no spark plugs',
 about:'Diesels squeeze air to 15–20:1 so it gets hot enough to ignite fuel injected at high pressure. Strong, built heavier, with a long stroke for low-rpm torque.',
 cars:[['Mahindra XUV700 / Scorpio-N 2.2 mHawk',1],['Toyota Fortuner / Hilux 2.8',1],['Tata Harrier / Safari 2.0 Kryotec',1],['Hyundai Creta / Kia Seltos 1.5 CRDi',1],['Mercedes-Benz C 220 d 2.0',0]],
 pros:['Excellent torque at low rpm','Best fuel economy of piston engines','Long-lasting'],cons:['Heavier and noisier','Needs particulate filter and NOx treatment','Low redline'],
 balance:'Same as petrol I4 – heavier flywheel',sound:'Clatter, low rumble',best:'SUVs, trucks, long-distance'},
{id:'i5',name:'Inline-5',short:'I5',family:'piston',layout:'inline',n:5,fire:[1,2,4,5,3],fireTxt:'1-2-4-5-3',bore:82.5,stroke:92.8,cr:10,redline:7000,bmep:22,hp:'~400 hp (2.5 turbo)',tq:'~500 Nm',fuel:'Petrol',turbo:true,cats:['Petrol','Turbo','Exotic'],
 tag:'The Audi warble — six-cylinder smoothness in a short package',
 about:'Five cylinders in a row fire every 144°, producing an unmistakable warbling note made famous by Audi quattro rally cars.',
 cars:[['Audi RS3 2.5 TFSI',0],['Audi RS Q3',0],['Audi TT RS (ended 2023)',0]],
 pros:['Shorter than an I6','Distinctive sound','Strong turbo torque'],cons:['Rare, so costly to develop','Slight rocking couple'],
 balance:'Good primary balance, small rocking couple',sound:'Warbling, muscular',best:'Performance compacts'},
{id:'i6',name:'Inline-6',short:'I6',family:'piston',layout:'inline',n:6,fire:[1,5,3,6,2,4],fireTxt:'1-5-3-6-2-4',bore:82,stroke:94.6,cr:11,redline:7000,bmep:21,hp:'280–530 hp',tq:'400–600 Nm',fuel:'Petrol',turbo:true,cats:['Petrol','Turbo','India'],
 tag:'Naturally balanced and silky — the premium straight-six is back',
 about:'An inline-6 is perfectly balanced with no extra shafts. It is long, but modern cars are designed around it again (BMW, Mercedes, Mazda, Jaguar Land Rover).',
 cars:[['BMW 340i / X5 40i (B58)',1],['Mercedes-Benz E 450 / GLE 450',1],['Toyota GR Supra 3.0',0],['Mazda CX-60 3.3 diesel',0]],
 pros:['Perfect primary and secondary balance','Smooth and strong','Simple – one head, one cam set'],cons:['Long, hard to package','Crash-structure challenges'],
 balance:'Perfect balance',sound:'Smooth, silky howl',best:'Premium saloons, sports cars'},
{id:'f4',name:'Flat-4 (Boxer)',short:'F4',family:'piston',layout:'flat',n:4,fire:[1,3,2,4],slotCyl:[1,2,3,4],fireTxt:'1-3-2-4',bore:94,stroke:86,cr:12.5,redline:7400,bmep:11.5,hp:'150–275 hp',tq:'200–350 Nm',fuel:'Petrol',turbo:false,cats:['Petrol'],
 tag:'Pistons punching toward each other — low and wide',
 about:'In a boxer engine opposed pistons move like a boxer’s fists. The layout is low, so the car has a low centre of gravity, and vibration largely cancels out.',
 cars:[['Subaru BRZ / Toyota GR86 2.4',0],['Subaru Forester / Outback boxer',0],['Subaru WRX 2.4 turbo',0]],
 pros:['Low centre of gravity','Good primary balance','Distinct burble'],cons:['Wide, awkward to service','Costly head gaskets','Oil leaks historically'],
 balance:'Good primary balance',sound:'Deep burble',best:'Sports coupes, AWD wagons'},
{id:'f6',name:'Flat-6 (Boxer)',short:'F6',family:'piston',layout:'flat',n:6,fire:[1,6,2,4,3,5],slotCyl:[1,4,2,5,3,6],fireTxt:'1-6-2-4-3-5',bore:102,stroke:81.5,cr:13.3,redline:9000,bmep:13.5,hp:'380–525 hp',tq:'450–470 Nm',fuel:'Petrol',turbo:false,cats:['Petrol','Exotic','India'],
 tag:'The Porsche 911 heartbeat',
 about:'Six horizontally-opposed cylinders, perfectly balanced and mounted very low. The GT3 version revs to 9,000 rpm without a turbo; Carrera models use twin turbos.',
 cars:[['Porsche 911 GT3 4.0',1],['Porsche 911 Carrera 3.0 twin-turbo',1],['Porsche 718 Cayman GT4 RS',0]],
 pros:['Perfect balance','Low centre of gravity','Rev-happy'],cons:['Expensive to make','Wide','Heat management'],
 balance:'Perfect balance',sound:'Metallic wail',best:'Sports cars'},
{id:'v6',name:'V6',short:'V6',family:'piston',layout:'v',n:6,vAngle:60,pins:[0,120,240],fireTxt:'Varies by design',bore:92.5,stroke:86.6,cr:10.5,redline:6500,bmep:21,hp:'280–620 hp',tq:'400–750 Nm',fuel:'Petrol',turbo:true,cats:['Petrol','Turbo','India'],
 tag:'Compact power for SUVs, trucks and supercars',
 about:'Two banks of three cylinders share one crankshaft, making the engine short enough to fit across the front of a car. Twin-turbo V6s now replace many V8s.',
 cars:[['Ford F-150 3.5 EcoBoost',0],['Toyota Land Cruiser 300 (3.5 petrol / 3.3 diesel)',1],['Nissan Z 3.0 twin-turbo',0],['Maserati MC20 3.0 Nettuno',0]],
 pros:['Short and compact','Good power density','Works front or mid-mounted'],cons:['Needs balancing','More parts than an I4'],
 balance:'Needs balance shaft / split pins',sound:'Smooth growl',best:'Premium SUVs, sports cars'},
{id:'v8',name:'V8',short:'V8',family:'piston',layout:'v',n:8,vAngle:90,pins:[0,90,270,180],fireTxt:'e.g. 1-8-4-3-6-5-7-2',bore:93,stroke:92.7,cr:12,redline:7400,bmep:12.2,hp:'400–800 hp',tq:'550–900 Nm',fuel:'Petrol',turbo:false,cats:['Petrol','India'],
 tag:'The muscle-car rumble',
 about:'Eight cylinders in two banks at 90°. The cross-plane crank gives the classic burble; flat-plane cranks (Ferrari, Ford Voodoo) rev higher and scream.',
 cars:[['Ford Mustang GT 5.0',0],['Chevrolet Corvette 6.2',0],['Mercedes-AMG G 63 4.0 biturbo',1],['Range Rover 4.4 V8',1]],
 pros:['Smooth, strong torque','Iconic sound','Proven'],cons:['Heavy and thirsty','Complex','Being phased out'],
 balance:'Cross-plane crank – good balance with counterweights',sound:'Deep rumble',best:'Muscle cars, luxury SUVs'},
{id:'v10',name:'V10',short:'V10',family:'piston',layout:'v',n:10,vAngle:90,pins:[0,72,144,216,288],fireTxt:'e.g. 1-6-5-10-2-7-3-8-4-9',bore:84.5,stroke:92.8,cr:12.7,redline:8500,bmep:13.5,hp:'540–640 hp',tq:'560–600 Nm',fuel:'Petrol',turbo:false,cats:['Petrol','Exotic'],
 tag:'Exotic scream — mostly a supercar legend now',
 about:'Ten cylinders give a high-pitched wail. The Lamborghini Huracán V10 ended production in 2024 as supercars moved to hybrid V8s.',
 cars:[['Lamborghini Huracán (ended 2024)',0],['Audi R8 V10 (ended 2023)',0],['Dodge Viper 8.4 (ended 2017)',0]],
 pros:['Exotic sound','Strong top-end power'],cons:['Rare, expensive','Not perfectly smooth'],
 balance:'Acceptable with counterweights',sound:'High-pitched wail',best:'Supercars'},
{id:'v12',name:'V12',short:'V12',family:'piston',layout:'v',n:12,vAngle:65,pins:[0,120,240,240,120,0],fireTxt:'e.g. 1-7-5-11-3-9-6-12-2-8-4-10',bore:94,stroke:78,cr:13.6,redline:9500,bmep:12.4,hp:'550–830 hp',tq:'600–850 Nm',fuel:'Petrol',turbo:false,cats:['Petrol','Exotic','India'],
 tag:'The pinnacle — two inline-sixes sharing a crank',
 about:'A V12 is perfectly balanced, silky and powerful. Ferrari’s 12Cilindri revs to 9,500 rpm; Rolls-Royce uses turbo V12s for silent, effortless pull.',
 cars:[['Ferrari 12Cilindri 6.5',0],['Lamborghini Revuelto (hybrid)',1],['Aston Martin Vanquish 5.2 turbo',0],['Rolls-Royce Ghost 6.75 turbo',1]],
 pros:['Perfect balance','Incredible smoothness','Prestige'],cons:['Huge, heavy, thirsty','Very expensive'],
 balance:'Perfect balance',sound:'Operatic scream',best:'Flagship GTs and supercars'},
{id:'w12',name:'W12',short:'W12',family:'piston',layout:'w',n:12,rows:[-43.5,-28.5,28.5,43.5],pins:[0,120,240],fireTxt:'e.g. 1-12-5-8-3-10-6-7-2-11-4-9',bore:84,stroke:90.2,cr:9,redline:6500,bmep:18.5,hp:'~600–750 hp',tq:'~900 Nm',fuel:'Petrol',turbo:true,cats:['Petrol','Turbo','Exotic'],
 tag:'Two narrow-angle VR6s joined — a 12-cylinder the size of a V8',
 about:'Four rows of three cylinders form a W shape, making a 12-cylinder engine barely longer than a V8. Bentley ended W12 production in 2024.',
 cars:[['Bentley Continental GT / Flying Spur (ended)',0],['Bentley Bentayga W12 (ended)',0],['VW Phaeton / Audi A8 W12 (older)',0]],
 pros:['Compact for 12 cylinders','Very strong and smooth'],cons:['Complex and heavy','Poor efficiency','Discontinued'],
 balance:'Very smooth',sound:'Deep, refined growl',best:'Luxury GTs (history)'},
{id:'w16',name:'W16',short:'W16',family:'piston',layout:'w',n:16,rows:[-52.5,-37.5,37.5,52.5],pins:[0,90,270,180],fireTxt:'e.g. 1-14-9-4-7-12-15-6-13-8-3-10-5-16-11-2',bore:86,stroke:86,cr:9,redline:6700,bmep:25,hp:'1,000–1,600 hp',tq:'1,250–1,600 Nm',fuel:'Petrol',turbo:true,cats:['Petrol','Turbo','Exotic'],
 tag:'Bugatti’s 8.0-litre, quad-turbo monster',
 about:'Four rows of four cylinders and four turbos. Powered the Veyron and Chiron; ended in 2024. Bugatti’s next car uses a hybrid V16.',
 cars:[['Bugatti Veyron (2005–15)',0],['Bugatti Chiron / Divo / Mistral (ended 2024)',0]],
 pros:['Record-breaking power','Surprisingly compact'],cons:['Insanely expensive','Huge cooling demand'],
 balance:'Very smooth',sound:'Turbo whoosh & deep drone',best:'Hypercars'},
{id:'rot',name:'Wankel Rotary',short:'ROT',family:'rotary',n:2,rotors:2,fireTxt:'One power pulse per rotor per shaft turn',cr:10,redline:9000,bmep:10,hp:'~190–230 hp',tq:'~220 Nm',fuel:'Petrol',turbo:false,cats:['Petrol','Exotic'],dispTxt:'1.3 L (2 × 654 cc)',
 tag:'No pistons at all — a spinning triangle',
 about:'A triangular rotor spins inside a peanut-shaped housing. It is smooth, tiny and high-revving but thirsty and hard to seal. Mazda uses a single-rotor generator in the MX-30 R-EV.',
 cars:[['Mazda MX-30 R-EV (rotary generator)',0],['Mazda RX-8 (ended 2012)',0],['Mazda RX-7 (ended 2002)',0]],
 pros:['Very compact and light','Very smooth, high revs','Few moving parts'],cons:['Poor fuel economy','Apex-seal wear','Emissions challenges'],
 balance:'Inherently smooth',sound:'Buzzy, ripping',best:'Sports cars, range extenders'},
{id:'ev',name:'Electric Motor (PMSM)',short:'EV',family:'ev',n:0,redline:16000,hp:'70–1,000+ hp',tq:'200–1,400 Nm',fuel:'Electric',turbo:false,cats:['Electric','India'],
 tag:'Instant torque, almost no moving parts',
 about:'A 3-phase inverter makes a rotating magnetic field in the stator; permanent magnets in the rotor chase it. Efficiency is 90–97% and torque is instant from 0 rpm.',
 cars:[['Tata Nexon EV / Punch EV',1],['Mahindra BE 6 / XEV 9e',1],['Hyundai Ioniq 5',1],['BYD Atto 3 / Seal',1],['Tesla Model 3 / Y',1]],
 pros:['Instant torque','Very efficient','Quiet, few moving parts'],cons:['Battery cost and weight','Charging time','Rare-earth magnets'],
 balance:'No reciprocating mass',sound:'Electric whine',best:'Everything, increasingly'}
];
ENGINES.forEach(e=>{if(e.family==='piston')e.disp=Math.PI/4*e.bore*e.bore*e.stroke*e.n/1e6;});

// ---------- PART INFO ----------
const PCOL={block:0x8e9bb0,head:0xb4c0d4,piston:0xe9ecf2,rod:0xc7cdd8,crank:0x66758e,cam:0xf2c230,valve:0x45c8f5,ignition:0xf8fafc,intake:0x3b82f6,exhaust:0xd9622b,turbo:0xf59e0b,oilpan:0x556070,flywheel:0xaab4c3,timing:0x8392ad,chamber:0xff9a3c};
const RCOL={housing:0x8e9bb0,endplate:0xb4c0d4,rotor:0xe9ecf2,seal:0xf2c230,shaft:0x66758e,gear:0xc7cdd8,plug:0xf8fafc,intake:0x3b82f6,exhaust:0xd9622b,chamber:0xff9a3c};
const ECOL={housing:0x8e9bb0,stator:0x9aa5b8,winding:0xe0752b,rotor:0xe9ecf2,magnet:0xe11d48,shaft:0x66758e,gearbox:0x7d8aa3,inverter:0x2dd4bf};
function P(name,role,details,material,design,fun){return{name,role,details,material,design,fun};}
const PISTON_PARTS={
block:P('Cylinder Block','The engine’s skeleton — one casting that holds the cylinders, supports the crankshaft and carries oil and coolant passages.',['Bores guide the pistons; liners resist wear.','Water jackets wrap the bores; oil galleries feed the bearings.','The lower part carries the main bearings that hold the crank.'],'Cast aluminium with iron liners (most petrols); cast iron or compacted-graphite iron (diesels).','Start with bore spacing — it sets engine length. Then deck height, wall thickness and mounting points.','An aluminium block is roughly a third lighter than iron, but diesels often stay iron because of their very high peak pressures.'),
head:P('Cylinder Head','Closes the top of every cylinder and houses valves, ports, camshafts and the spark plug or injector.',['Intake and exhaust ports are curved passages cast inside; their shape decides how well the engine breathes.','The combustion chamber is sculpted into its underside; pent-roof shapes allow four valves per cylinder.','A multi-layer steel head gasket seals the joint against ~100 bar, coolant and oil.'],'Cast aluminium alloy.','Choose valve count and angle, then port shape, then plug position. Polish flow with CFD and a flow bench.','Overheating can warp the head and blow the head gasket — one of the most common serious engine failures.'),
piston:P('Piston','A plug that slides up and down the cylinder; gas pressure on its crown is what finally becomes motion.',['Crown takes combustion pressure; ring grooves hold compression and oil-control rings.','Skirt guides the piston and stops it rocking.','The gudgeon (wrist) pin links it to the connecting rod.'],'Forged or cast aluminium alloy.','Size from the bore, set compression height, then shape the crown (flat, dished, domed) to hit the compression ratio. Check with FEA.','At 6000 rpm a piston reverses direction 200 times per second, feeling around 2000 g at the ends of its stroke.'),
rod:P('Connecting Rod','Transfers force from piston to crankshaft and turns straight-line motion into rotation.',['I-beam section: light yet strong in compression.','Big end clamps the crank pin on a split bearing; small end holds the piston pin.','Many are “cracked” so the cap mates perfectly.'],'Forged steel (or titanium / powder metal).','Rod length is about 1.5–1.8× the stroke: longer rods reduce side-load but raise engine height.','Each rod is stretched and squashed hundreds of millions of times in its life; fatigue strength is the design limit.'),
crank:P('Crankshaft','Converts the pistons’ push into rotation and delivers torque to the gearbox.',['Offset crank pins set the stroke and firing intervals.','Counterweights cut vibration; a damper at the front tames torsional vibration.','Main journals sit in the block on plain bearings.'],'Forged steel or nodular cast iron with hardened journals.','Stroke = 2 × crank-throw radius. Pin angles come from the firing order so power pulses are evenly spaced.','The crank layout defines the sound: cross-plane V8s burble, flat-plane ones scream.'),
cam:P('Camshaft','Egg-shaped lobes push the valves open at exactly the right moment, and springs close them.',['DOHC: one cam for intake and one for exhaust per bank (gold lobes).','Lobe shape sets lift, duration and ramp speed.','It turns at half crank speed: one open-close per two crank revolutions.'],'Chilled cast iron or hardened steel.','Long duration favours top-end power, short favours low-end torque; variable valve timing lets one cam do both.','VTEC and VVT-i exist because a cam that is perfect at 7000 rpm is awful at idle.'),
valve:P('Intake & Exhaust Valves','Poppet valves open and close the ports: blue ones let air in, orange ones let exhaust out.',['Springs snap each valve shut; the cam pushes it open.','Exhaust valves run red-hot, so they use special alloys; some are sodium-filled.','Four valves per cylinder flow more than two big ones.'],'Heat-resistant steel / nickel alloys.','Valve size is limited by bore diameter, hence more, smaller valves.','At 6000 rpm each valve opens and closes about 50 times per second.'),
ignition:P('Spark Plug','Fires a high-voltage spark across a tiny gap to light the compressed air–fuel mix.',['Needs 20,000–40,000 V from a coil-on-plug ignition.','Electrode gap is typically 0.7–1.1 mm.','Iridium or platinum tips last 100,000+ km.'],'Ceramic insulator, nickel-alloy body, iridium electrode.','Place at chamber centre for fast, even flame travel; the ECU maps spark timing for each rpm and load.','At 6000 rpm each plug sparks about 50 times a second.'),
intake:P('Intake Manifold','Distributes fresh air to each cylinder’s intake port.',['Runner length is tuned: long = torque, short = top-end power.','The plenum evens out pressure pulses.','Some designs switch runner length mid-rev.'],'Glass-filled nylon or cast aluminium.','Use 1-D gas-dynamics simulation to tune runner length and diameter; resonance adds free air.','Plastic manifolds stay cooler than aluminium, giving denser air.'),
exhaust:P('Exhaust Manifold','Collects burnt gas from each exhaust port and funnels it toward the turbo, catalyst and silencer.',['Equal-length pipes stop pulses clashing (scavenging).','Gas leaves at 700–1000 °C.','Catalytic converters downstream clean CO, HC and NOx.'],'Cast iron or stainless steel.','Pipe length and collector shape tune scavenging; on turbo engines the turbine sits close to the head to keep heat energy.','Exhaust headers really can glow orange under load.'),
turbo:P('Turbocharger','An exhaust-driven turbine spins a compressor that stuffs extra air in — more air, more fuel, more power.',['Turbine and compressor share one shaft that can spin 150,000–250,000 rpm.','A wastegate or variable vanes control boost.','An intercooler (not shown) cools the air so it is denser.'],'Inconel turbine wheel, aluminium compressor wheel.','Small turbo = quick response, big turbo = high peak power; twin-scroll and e-turbos reduce lag.','The turbo shaft floats on a thin film of oil.'),
oilpan:P('Oil Pan (Sump)','Stores engine oil; a pump sends it under pressure to bearings and cam journals.',['Holds 4–8 L of oil.','Baffles stop sloshing in corners.','Drain plug at the lowest point.'],'Pressed steel or cast aluminium.','Baffles and depth are set by cornering g-loads; racing and exotic cars use dry-sump systems.','Dry-sump systems let the engine sit lower and keep oil supply reliable at 1+ g.'),
flywheel:P('Flywheel','A heavy disc that smooths power pulses, carries the starter ring gear and mates to the clutch or torque converter.',['Stores energy between firing strokes.','Ring-gear teeth engage the starter motor.','Dual-mass versions absorb torsional shocks.'],'Cast iron or forged steel.','Heavy = smooth idle and easy launch; light = quick-revving.','Few-cylinder engines need heavier flywheels to feel smooth; V12s barely need one.'),
timing:P('Timing Chain & Cover','Links the crankshaft to the camshafts so valves open exactly in step with the pistons.',['Cam sprockets have twice the teeth of the crank sprocket, so cams turn at half speed.','Chains last the engine’s life; rubber belts need replacing.','If it breaks on an “interference” engine, valves meet pistons.'],'Steel chain with tensioner and guides.','Pick chain vs belt for cost and noise; add a hydraulic tensioner; align timing marks at assembly.','One tooth off and the engine runs rough or won’t start.'),
chamber:P('Combustion Chamber (gas)','The space between piston crown and head where air and fuel are squeezed and burned. Colour shows what the gas is doing.',['Blue = fresh air; yellow = compressed charge; orange/red = burning, expanding gas; grey = exhaust.','Peak pressure of 60–100+ bar pushes the piston.','Chamber shape controls swirl, tumble and knock resistance.'],'Air, fuel and burned gas.','Compression ratio = (swept + clearance volume) ÷ clearance volume. Petrol 9–13:1; diesel 15–20:1.','Gas reaches ~2,500 °C — far above aluminium’s melting point; the piston survives thanks to oil and coolant cooling.')
};
const DIESEL_OVR={ignition:P('Fuel Injector','Sprays fuel at very high pressure into hot compressed air, where it ignites by itself — no spark needed.',['Common-rail systems keep fuel at 1,500–2,500 bar; injectors fire several small pulses per cycle.','Fine spray atomises fuel; the piston bowl swirls air to mix.','Glow plugs warm the chamber for cold starts.'],'Hardened steel with micro-drilled nozzle holes (~0.1 mm).','Calibrate timing, pressure and pulse count to balance power, noise and NOx/soot.','Modern injectors open and close in less than a millisecond.')};
const ROTARY_PARTS={
housing:P('Rotor Housing','A peanut-shaped (epitrochoid) chamber the rotor sweeps around.',['Its shape keeps the apex seals touching the wall all the way round.','Coolant passages run through it.','Surface is chrome or ceramic coated.'],'Cast aluminium with hard coating.','Housing shape is fixed by two numbers: rotor radius R and eccentricity e.','The housing profile is a mathematical curve called an epitrochoid.'),
endplate:P('Side Housings','Flat plates either side of each rotor that close the chambers.',['Contain the side intake ports and the stationary gear.','Seal the rotor’s flat faces with side seals.','Bolt the engine together as a sandwich.'],'Cast iron or aluminium.','Flatness and sealing-surface finish are key.','A two-rotor engine is built like a sandwich of five plates and housings.'),
rotor:P('Triangular Rotor','Replaces pistons: each of its three faces goes through intake, compression, power and exhaust once per rotor turn.',['Each rotor turn gives 3 power strokes.','Pockets in the faces shape the combustion chamber.','Rotor turns at one-third of shaft speed.'],'Cast iron or aluminium.','Flank shape and pocket size set the compression ratio.','The rotor spins at 1/3 of crank speed, yet makes one power pulse per shaft turn.'),
seal:P('Apex Seals','Spring-loaded strips on each rotor tip that seal the chambers.',['Three apex seals and side seals per rotor.','Wear is the rotary’s classic weakness.','They slide at very high speed against the housing.'],'Carbon-aluminium or cast-iron alloys.','Choose material and spring force to balance sealing and wear.','Apex-seal wear was the reason older rotaries were thirsty and smoky.'),
shaft:P('Eccentric Shaft','The rotary’s crankshaft: offset lobes let each rotor orbit while it spins.',['Lobes are offset by the eccentricity e.','Lobes on 2-rotor engines are 180° apart.','Counterweights balance the rotor mass.'],'Forged steel.','Lobe offset = e; bearing size and rigidity decide max rpm.','Each shaft turn delivers one power pulse per rotor.'),
gear:P('Phasing Gears','A stationary gear and the rotor’s internal ring gear force the 3:1 motion.',['Stationary gear is fixed to the side housing.','Internal ring gear is in the rotor.','Ratio 3:2 makes the rotor turn at 1/3 shaft speed.'],'Hardened steel.','Tooth count 3:2 is fixed by the geometry.','The gears only keep timing; gas pressure forces the rotor around.'),
plug:P('Spark Plugs','Two plugs per rotor (leading and trailing) light the elongated chamber.',['Long, thin chamber needs two sparks.','Trailing plug fires slightly later.','Located near the housing’s narrow point.'],'Iridium electrode.','Position and timing are mapped separately.','The chamber is long and thin, so flame travel is slow.'),
intake:P('Intake Port','Where fresh air enters each chamber as the rotor face uncovers it.',['No valves: the rotor opens and closes ports as it passes.','Port timing sets the powerband.','Side or peripheral location.'],'Cast into the housing.','Port size and timing replace cam design.','A rotary has no valvetrain at all.'),
exhaust:P('Exhaust Port','Where burnt gas leaves as the rotor face uncovers it.',['Very hot, tends to glow.','No valves.','Leads to catalyst / turbo.'],'Cast into the housing.','Timing is set by port position.','Exhaust temperatures are higher than in piston engines.'),
chamber:P('Working Chambers (gas)','The three pockets between rotor and housing. Colour shows the stroke.',['Blue = intake; yellow = compression; orange = power; grey = exhaust.','Each chamber swells and shrinks as the rotor turns.','All four strokes happen at once on different faces.'],'Air, fuel, burned gas.','Compression ratio ~9–10:1.','Every face of the rotor is in a different stroke at the same time.')
};
const EV_PARTS={
housing:P('Motor Casing & Cooling Jacket','Holds everything in place and carries coolant to take away heat.',['Coolant passages around the stator.','Seals keep dust and water out.','Bolted to the gearbox.'],'Cast aluminium.','Heat rejection decides continuous power.','Motors rarely fail; heat is the main limit.'),
stator:P('Stator Core','The fixed ring of laminated steel that guides the magnetic field.',['Thin laminations cut eddy-current losses.','Slots hold the coils.','12 slots here.'],'Silicon steel laminations.','Slot / pole count shapes torque ripple and noise.','Laminations are as thin as 0.2–0.3 mm.'),
winding:P('Stator Windings','Copper coils in three phases. The inverter energises them in sequence to create a rotating magnetic field.',['Phases A, B, C shown in three colours.','Hairpin windings pack more copper.','Brightness = current.'],'Copper.','Slot fill and cooling decide power density.','The field rotates without any moving part.'),
rotor:P('Rotor Core','The spinning part; it carries the permanent magnets.',['Laminated steel.','Spins with the field.','Held inside by bearings.'],'Silicon steel laminations.','Shape and magnet position set torque and field weakening.','Rotor speed can reach 16,000–20,000 rpm.'),
magnet:P('Permanent Magnets','Strong magnets (alternating N/S) that chase the rotating field.',['8 poles here.','Neodymium-iron-boron.','Red = N, blue = S.'],'NdFeB (rare earth).','Magnet grade and arrangement set torque density.','Rare earth supply is a concern, so some makers avoid magnets entirely (induction motors).'),
shaft:P('Motor Shaft','Carries torque from the rotor to the gearbox.',['Hollow shafts save weight.','Rides on bearings.','Spline connects to gear.'],'Steel.','Sized for peak torque and bending.','No clutch is needed.'),
gearbox:P('Reduction Gearbox','Lowers shaft speed and multiplies torque for the wheels.',['Typically ~9:1.','Single speed.','Differential built in.'],'Hardened steel gears.','Ratio is chosen for top speed and acceleration.','Most EVs have just one gear.'),
inverter:P('Inverter','Turns battery DC into three-phase AC and controls torque by varying current.',['Silicon-carbide (SiC) switches are more efficient.','Handles hundreds of amps.','Also handles regenerative braking.'],'SiC / IGBT power modules.','Switching frequency and cooling decide efficiency.','Regenerative braking runs the motor in reverse as a generator.')
};
function partsFor(e){
 if(e.family==='rotary')return ROTARY_PARTS;
 if(e.family==='ev')return EV_PARTS;
 const p={...PISTON_PARTS};
 if(e.fuel==='Diesel')p.ignition=DIESEL_OVR.ignition;
 return p;
}
function colFor(e){return e.family==='rotary'?RCOL:e.family==='ev'?ECOL:PCOL;}
function partIds(e){
 if(e.family==='rotary')return['housing','endplate','rotor','seal','shaft','gear','plug','intake','exhaust','chamber'];
 if(e.family==='ev')return['housing','stator','winding','rotor','magnet','shaft','gearbox','inverter'];
 return['block','head','piston','rod','crank','cam','valve','ignition','intake','exhaust'].concat(e.turbo?['turbo']:[],['oilpan','flywheel','timing','chamber']);
}

// ---------- BUILD STEPS ----------
const LAYOUT_NOTE={inline:'Inline: simple and cheap, but long.',v:'V: short and smooth, wider and costlier.',flat:'Flat: low centre of gravity, wide.',w:'W: compact for many cylinders, very complex.'};
function stepsFor(e){
 if(e.family==='rotary')return[
 {t:'Define the goals',parts:[],why:'A rotary is chosen for compactness, smoothness and revs.',how:['Pick use: sports car or range-extender generator.','Pick number of rotors (1–3).','Set power target: '+e.hp+'.'],check:'Packaging: can it fit a low bonnet?'},
 {t:'Choose the geometry',parts:[],why:'Rotor radius R and eccentricity e fix everything.',how:['Chamber volume per rotor = 3√3 × R × e × width.','13B example: R=105, e=15, width=80 → 654 cc per rotor.','Keep R/e ≈ 7 for good compression.'],check:'Use the calculator below.'},
 {t:'Cast housings & side plates',parts:['housing','endplate'],why:'The housing’s epitrochoid shape is the heart of a rotary.',how:['Compute the epitrochoid curve.','Cast and machine the housing, coat the surface.','Machine the side plates; add coolant passages.'],check:'Flatness and surface hardness.'},
 {t:'Eccentric shaft',parts:['shaft'],why:'It replaces the crankshaft.',how:['Forge steel.','Machine eccentric lobes (offset = e).','Phase lobes 180° apart for two rotors; balance.'],check:'Runout under 0.02 mm.'},
 {t:'Rotor & apex seals',parts:['rotor','seal','chamber'],why:'Seals keep the three chambers apart.',how:['Cast rotor.','Machine pockets for compression ratio.','Fit apex seals and springs.'],check:'Seal clearance and spring force.'},
 {t:'Phasing gears',parts:['gear'],why:'Gears keep the rotor’s 1/3-speed motion in time.',how:['Fix the stationary gear to the side housing.','Fit the internal ring gear to the rotor.','Check backlash.'],check:'Gear backlash.'},
 {t:'Ports & manifolds',parts:['intake','exhaust'],why:'No valves: ports are opened by the rotor.',how:['Place intake and exhaust ports.','Tune timing and overlap.','Connect manifolds.'],check:'Port flow.'},
 {t:'Ignition',parts:['plug'],why:'Two plugs per rotor.',how:['Mount leading and trailing plugs.','Map timing.','Add ECU sensors.'],check:'Spark timing.'},
 {t:'Test & tune',parts:[],run:true,why:'Prove it.',how:['Dyno run.','Seal wear test.','Emissions test.'],check:'Press Run to see it spin.'}];
 if(e.family==='ev')return[
 {t:'Define the goals',parts:[],why:'Power, torque and voltage are the targets.',how:['Peak power '+e.hp+'.','Battery voltage 400 V or 800 V.','Cost and magnet material.'],check:'Top speed and acceleration.'},
 {t:'Choose motor type',parts:[],why:'PMSM vs induction vs wound-rotor.',how:['PMSM: best efficiency and density.','Induction: no magnets.','Pick pole/slot count: here 8 poles, 12 slots.'],check:'Use the calculator below.'},
 {t:'Stator core',parts:['stator'],why:'The stator guides the field.',how:['Stamp silicon-steel laminations.','Stack and weld.','Insulate slots.'],check:'Core losses.'},
 {t:'Windings',parts:['winding'],why:'Three phases make the rotating field.',how:['Wind or insert hairpin copper.','Connect phases A, B, C.','Varnish and cure.'],check:'Insulation test.'},
 {t:'Rotor & magnets',parts:['rotor','magnet'],why:'Magnets chase the field.',how:['Stack rotor laminations.','Insert magnets alternating N/S.','Balance.'],check:'Balance and magnet retention.'},
 {t:'Shaft & bearings',parts:['shaft'],why:'Carries torque out.',how:['Press shaft.','Fit bearings.','Seal.'],check:'Runout.'},
 {t:'Casing & cooling',parts:['housing'],why:'Heat is the limit.',how:['Cast housing.','Add coolant channels.','Fit end bells.'],check:'Leak test.'},
 {t:'Inverter',parts:['inverter'],why:'Controls torque.',how:['Choose SiC modules.','Design cooling.','Write control software.'],check:'Efficiency map.'},
 {t:'Reduction gearbox',parts:['gearbox'],why:'Lower speed, more torque.',how:['Pick ratio ~9:1.','Cut gears.','Add differential and oil.'],check:'Noise test.'},
 {t:'Test & tune',parts:[],run:true,why:'Prove it.',how:['Dyno.','Thermal test.','Durability.'],check:'Press Run.'}];
 const ratio=e.bore/e.stroke,mps=2*e.stroke*e.redline/60000;
 return[
 {t:'Define the requirements',parts:[],why:'Every engine starts as a list of targets, not a drawing.',how:['Pick the application and target power/torque — here '+e.hp+'.','Set fuel and emissions rules; this decides turbo, catalyst, particulate filter.','Set cost, weight and packaging limits.','Pick layout and cylinder count. '+LAYOUT_NOTE[e.layout]],check:'Write targets into a spec sheet.'},
 {t:'Bore, stroke & displacement',parts:[],why:'These numbers fix power potential and engine size.',how:['Displacement = π/4 × bore² × stroke × cylinders = '+e.bore+' × '+e.stroke+' mm × '+e.n+' = '+e.disp.toFixed(2)+' L.','Bore/stroke = '+ratio.toFixed(2)+(ratio>1.05?' (over-square: revs high).':ratio<0.95?' (under-square: torque, efficiency).':' (near-square).'),'Mean piston speed at redline = '+mps.toFixed(1)+' m/s (keep under ~25).','Compression ratio '+e.cr+':1 for '+e.fuel+'.'],check:'Try the calculator below.'},
 {t:'Cast the block',parts:['block'],why:'The block is the foundation.',how:['Choose aluminium or iron.','Cast with water jackets and oil galleries.','Machine deck, bores and main-bearing saddles; hone the bores.'],check:'Bore roundness under 0.01 mm.'},
 {t:'Crankshaft & main bearings',parts:['crank'],why:'Turns reciprocation into rotation.',how:['Forge steel, machine journals.','Set pin angles from the firing order ('+e.fireTxt+').','Add counterweights, harden journals, balance, fit bearings.'],check:'Dynamic balance.'},
 {t:'Pistons & connecting rods',parts:['piston','rod'],why:'They convert gas pressure to force.',how:['Shape the crown for '+e.cr+':1.','Rod length ≈ 1.75 × stroke = '+(1.75*e.stroke).toFixed(0)+' mm.','Fit rings; set piston clearance 0.02–0.05 mm.'],check:'Weigh-match sets.'},
 {t:'Cylinder head & chamber',parts:['head','chamber'],why:'The head closes the cylinders and shapes the burn.',how:['Design ports and chamber.','4 valves per cylinder, pent-roof.','Fit head gasket; torque bolts in sequence.'],check:'Leak-down test.'},
 {t:'Valvetrain',parts:['valve','cam','timing'],why:'Valves must open at the right moments.',how:['Choose DOHC, cam profile, springs, VVT.','Connect cams to crank with chain.','Check valve-to-piston clearance.'],check:'Timing marks aligned.'},
 {t:'Breathing',parts:['intake','exhaust'].concat(e.turbo?['turbo']:[]),why:'Power depends on airflow.',how:['Tune intake runners.','Design exhaust headers.',e.turbo?'Match the turbo to the engine.':'No turbo: tune for naturally-aspirated airflow.'],check:'Flow tests.'},
 {t:e.fuel==='Diesel'?'Fuel injection':'Fuel & ignition',parts:['ignition'],why:e.fuel==='Diesel'?'Diesel ignites by compression.':'The spark lights the mix.',how:[e.fuel==='Diesel'?'Fit common-rail injectors and pump.':'Fit coil-on-plug and spark plugs.','Connect ECU and sensors.','Map timing and fuelling.'],check:'Idle stability.'},
 {t:'Oil & cooling',parts:['oilpan'],why:'Lubrication and heat control.',how:['Fit oil pump, filter, pan.','Add water pump and thermostat.','Connect radiator.'],check:'Oil pressure at idle and redline.'},
 {t:'Flywheel & finishing',parts:['flywheel'],why:'Smooths power pulses.',how:['Bolt flywheel.','Fit starter and accessories.','Fit clutch or torque converter.'],check:'Runout.'},
 {t:'Test & tune',parts:[],run:true,why:'Prove it.',how:['Dyno run.','Durability test.','Emissions certification.'],check:'Press Run to see strokes in colour.'}];
}
