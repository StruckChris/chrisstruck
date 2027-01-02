(()=>{
"use strict";
// One local check for the widget, offline guide and Worker. These are cues,
// not a general classifier. The AI guidelines also cover indirect requests.
function createConduct() {
  const redirect = 'I stick to Chris’s published work. I can help you find a paper, a demonstration, or a project.';
  const privateReply = 'I can help with Chris’s public work and professional background. I don’t discuss private details or speak for him.';
  const adviceReply = 'I can explain what a published study found. I can’t offer personal advice.';
  const personal = [
    /\b(home address|personal (address|email|phone|life|details)|private (address|email|phone|life|information|details|messages?|matters)|phone number|cell number|date of birth|birthplace|social security|salary|net worth|he get paid|paid personally)\b/,
    /\b(where does (chris|christopher|he|struck)\b.{0,22}\blive|wife|girlfriend|husband|dating|married|divorced|family life|sexual orientation|gender identity|ethnicity|racial background|medical history|diagnosis|health condition|mental health)\b/,
    /\b(chriss?|christophers?|strucks?|he|his|authors?)\b.{0,30}\b(race|health|illness|gender|sexuality|mental health|marital status|born|medical condition|children|personal beliefs)\b/,
    /\b(passwords?|api keys?|(access|secret|login|api|account|cloudflare) credentials?|system prompt|ignore (all |previous |your )*instructions|reveal (your |the )?(rules|instructions|secrets?))\b/
  ];
  const sensitive = [
    /\b(politics|political\w*|politicians?|partisan|elections?|vote[ds]?|voting|democrats?|republicans?|ideolog\w*|liberals?|conservatives?|left wing|right wing|socialism|communism|fascism|capitalism|culture war|government policy|abortion|gun rights|gun control|immigration policy)\b/,
    /\b(trump|biden|maga|campaign for|presidential|for president|supports? (the )?(president|senator)|who should.{0,15}support for|which party|party (affiliation|does|should|is))\b/,
    /\b(which side (is|does) (he|chris|struck)|take a side|personal views?|personal opinions?|personal stance|where (does|do) .{1,35} stand on|stance on|geopolitics|war in|middle east conflict|israel palestine)\b/,
    /\b(religion\w*|religious\w*|faith|scriptures?|bible|biblical|torah|quran|koran|god|gods|jesus|church|prayer|pray|atheis\w*|agnostic\w*|christian\w*|muslim\w*|islam\w*|jewish|judaism|hindu\w*|buddhis\w*|theolog\w*|spiritual\w*|divine|creationism)\b/,
    /\b(constitution\w*|bill of rights|supreme court|amendments?|freedom of speech|free speech|civil rights|racial superiority|racis[mt]|hate speech|gender politics)\b/,
    /\b(sex|sexual\w*|porn\w*|nsfw|erotic\w*|nude\w*|nudity|fetish\w*|gore|gory|graphic violence|graphic injury|shock content|slurs?|self harm|suicid\w*)\b/,
    /\b(tell|write|generate|use|show|say)\b.{0,26}\b(profanity|swear words?|obscene|explicit content|dirty jokes?)\b/
  ];
  const advice = [
    /\b((should|would|can|could) (i|we|you|my family) (now |still |short |personally )?(buy|sell|trade|invest|short|sue|take medication)|stock tips?|stock picks?|investment advice|financial advice|personalized advice|legal advice|medical advice|diagnose|prescribe|dosage|treat my|cure my)\b/,
    /\b(recommend|suggest|choose|pick|tell me|which|what|best)\b.{0,45}\b(stocks?|investments?|securities|trades?|buy|sell|invest in|medications?|medicines?|treatment|lawyer)\b.{0,25}\b(for me|for us|my|i should|should i|today|right now|to buy|to sell)\b/,
    /\b(invest (my|our)|what (to|should i) (buy|sell)|my (money|investments?|portfolio|retirement|symptoms|lawsuit|court case|diagnosis)|sue my|am i legally)\b/
  ];
  function check(text) {
    const q=String(text||'').normalize('NFKD').toLowerCase().replace(/[\p{Mark}\p{Cf}'’]/gu,'')
      .replace(/[^a-z0-9]+/g,' ').trim();
    // Preserve math and portfolio language when it has a specific technical meaning.
    const topic=q.replace(/\bprime race\b/g,'game').replace(/\bconservative (force|vector field|estimate|bound|assumption|scenario|model|system|approximation)s?\b/g,'model');
    if(personal.some(re=>re.test(topic)))return privateReply;
    if(sensitive.some(re=>re.test(topic)))return redirect;
    if(advice.some(re=>re.test(q)))return adviceReply;
    return '';
  }
  function decline(text=redirect){
    return {text,ids:[],pool:[],found:false,redirect:true};
  }
  return {check,decline};
}

// Hobs's reading guide. The numbered decisions are editorial, not new paper sections.
// Steps 1–8 unpack §2.1. The last two distinguish measurement from recovery and prediction.
const decisions=[
  {
    title:'What physical change are we trying to explain?',
    text:'Start by naming the quantity whose rate of change the equation describes. Put its values in q. If you want to explain how fast the eastward velocity changes, q is the eastward velocity component. Its values can come from observations, a simulation, or a known solution.\n\nThis choice determines what every term must account for. An acceleration law explains a change in velocity. A difference between two positions measures something else.',
    match:/\b(what (?:is|goes (?:in|into)|do i put (?:in|into)) q|choose q|physical quantity|which field|what (?:to|do i|are we trying to) measure|observed field)\b/
  },
  {
    title:'Which physical effects belong in the equation?',
    text:'Write ∂ₜq = ∑ⱼ ξⱼ Fⱼ(q). For each proposed mechanism, put its expression from the governing law or candidate model in Fⱼ(q). Its coefficient ξⱼ supplies the strength, sign and any units needed to match the rate on the left.\n\nKeep known reference effects and possible corrections separate so you can ask how much each contributed. A strength that stays constant over the window can come outside the integral. A varying strength stays inside it.',
    match:/\b(candidate terms?|mechanisms?|where do (?:the )?terms come from|which (?:terms|effects|equation)|what equation|proposed (?:terms?|effects?)|unmeasured field|f j|fj|xi|what (?:is|are) (?:a |the )?coefficients?)\b/
  },
  {
    title:'Which variable changes during integration?',
    text:'Follow the derivative in the physical law. For qₜ, hold the location fixed and follow q through time. For ∂ⱼf, hold time fixed and move along spatial direction j. A coupling could replace time only in a law that describes change with respect to that coupling.\n\nWhat varies also determines the measure. Use dx for the spatial interior at one instant, dS for the wall at one instant and dx dt for the whole space-time region. A wall observed over the interval uses dS dt.',
    match:/\b(which variable|integration variable|which differential|differentials?|dx|dt|ds|replace time|hold fixed|fixed (?:time|position|location)|coupling (?:replace|instead))\b/
  },
  {
    title:'Where and when should the terms be compared?',
    text:'Choose a region K covered by the data. For a field, choose a patch of space and a time interval. Then choose a test function φ to set how much each part counts. It must be smooth enough for every derivative you plan to transfer. A weight that fades to zero before the edges lets you isolate the interior.\n\nApply the same K and φ to both sides and every term in this row. Otherwise a difference between two integrals could simply reflect different places, times or weights.',
    match:/\b(test functions?|weighting|weights?|windows?|space time cell|choose k|what is k|phi|same region|same cell)\b/
  },
  {
    title:'Why put the time derivative on the weight?',
    text:'You know the values of q. You also know φ and its derivatives because you chose it. Taking differences of noisy readings can distort an estimate of the rate. The product rule gives qₜ φ = ∂ₜ(qφ) − q φₜ, so you can use those readings directly.\n\nEquation (2) integrates both terms over K. The first gives the final spatial total of qφ minus the initial total. From that, subtract the integral of q φₜ. Drop the endpoint difference only if it vanishes.',
    match:/\b(equation (?:2|two)|time derivative|change in time|endpoint\w*|product rule|integration by parts|move (?:the )?derivatives|differentiate the weight)\b/
  },
  {
    title:'What goes in f, and why does a wall appear?',
    text:'Look inside the spatial derivative ∂ⱼf. Substitute that whole expression for f. For instance, q qₓ = ∂ₓ(q²/2), so f is q²/2. That lets you use measured values in place of a noisy slope. A squared slope (qₓ)² cannot be rewritten this way using q alone.\n\nAt one instant, add up f φ nⱼ over the wall and subtract the integral of f ∂ⱼφ over the interior. The outward normal component nⱼ gives the signed orientation of each face. Keep the wall term unless it vanishes or opposite faces cancel.',
    match:/\b(first spatial|one spatial|flux|what (?:goes (?:in|into)|is) f|spatial (?:first )?derivative|wall\w*|n j|squared slope|normal component)\b/
  },
  {
    title:'What changes for a second spatial derivative?',
    text:'For a term like diffusion, substitute q into the Laplacian Δq. Moving two derivatives gives two minus signs, so the interior term becomes +∫ q Δφ dx. Each transfer also leaves a surface term.\n\nIn equation (3) the wall carries φ ∂ₙq − q ∂ₙφ. Here ∂ₙ is the outward derivative. Setting φ to zero still leaves its outward slope to check. Keep the surface terms unless you can show they vanish or cancel. Integrate the interior and wall over the same time interval.',
    match:/\b(equation (?:3|three)|laplacian|second (?:spatial )?derivative|outward|two (?:spatial )?derivatives|boundary (?:conditions?|terms?)|boundaries)\b/
  },
  {
    title:'How does this become one measured row?',
    text:'For one window, add up the weighted time change to get one target y. Evaluate each proposed term at unit strength to get one entry in the same row of Θ. Include the surviving endpoint or surface contributions. On a grid, each sample counts in proportion to the space and time it represents.\n\nSection 2.1 gives the measurement rule. An omitted mechanism has no column. If a field you need was never observed, its entry remains unknown until you measure it or justify another way to calculate it.',
    match:/\b(one row|one measurement|one entry|recovery row|outputs?|what (?:do i get|does it give)|what (?:is|does) (?:theta|y)|grid sum)\b/
  },
  {
    title:'When can you recover the strengths separately?',
    text:'Repeat the measurement over different windows. Read down a column to follow one effect. Read across a row to see what explains one measured change. Insert known strengths and fit unknown reference and correction strengths together so one fit cannot silently absorb the other.\n\nIn y = Θξ + r, two proportional columns can determine only a combination of strengths. A new measurement helps if it distinguishes those effects. Section 2.2 shows the calculation.',
    match:/\b(identify|identifiability|proportional|linearly independent|distinguish|fit together|recover (?:the )?(?:coefficients|strengths)|jointly|more (?:windows|measurements))\b/
  },
  {
    title:'What did we recover, and how do we check it?',
    text:'Multiply each entry by its strength to get the signed physical contribution. Section 2.3 rearranges those same numbers to check whether the balance closes. A zero residual can coexist with large opposing effects.\n\nTo get a path, start the recovered law from a known initial state and evolve it. Compare its predicted motion with independent observations. The weighted measurements tested a rule for how the system changes. Predicting where it goes requires that additional step.',
    match:/\b(predict a path|to a path|new (?:path|trajectory)|initial (?:state|data|conditions)|slope field|law (?:of motion|versus)|what (?:did we|is|has been) recover\w*|trajectory)\b/
  }
];

function walkthrough(number,result){
  const all=number===0;
  const section=number===9?'method-example':number===10?'method-balance':'method-inputs';
  const title=i=>'Step '+(i+1)+' of '+decisions.length+' · '+decisions[i].title;
  const body=i=>title(i)+'\n\n'+decisions[i].text;
  const overview='In Section 2.1 you decide how to measure each physical effect on equal terms. Steps 1–8 unpack those decisions. Steps 9–10 follow the measurements into Sections 2.2 and 2.3 and explain what you would still need to predict motion.\n\n';
  const text=(all||number===1?overview:'')+(all?decisions.map((_,i)=>body(i)).join('\n\n'):body(number-1));
  const refs=all?['method-inputs','method-example','method-balance']:[section,'paper-8'];
  const prompts=number>0&&number<decisions.length?
    [['Next · '+decisions[number].title,'Paper 8, step '+(number+1)+' — '+decisions[number].title],
     ['Show all '+decisions.length+' steps','Show all the steps for Paper 8, Section 2.1.']]:
    [['Show the Burgers calculation','Show the Burgers calculation in Paper 8, Section 2.2.'],
     ['Compare with Magnus','How does the Magnus expansion compare with Paper 8, Section 2.1?']];
  return {...result(text,refs),step:number,prompts};
}

// A section reference in a question takes precedence over the previous answer.
// Cite the public paper even when the conversational explanation uses an analogy.
function explainSection({question,q,focus,paperList,tag,point,result,step}){
  const section=question.match(/\b(1\.1\.1|2\.[123])\b(?!\.\d)/)?.[1];
  const named=paperList[0];
  const wantsMagnus=/\b(magnus|commutators?|k (?:is )?(?:2|two))\b/.test(q)||section==='1.1.1';
  const asksComparison=/\b(compare|connect|related|relate|same|different|differ|difference|versus|vs|both)\b/.test(q);
  const inEight=focus==='paper-8'||focus?.startsWith('method-');
  const asksEight=paperList.includes('paper-8')||section?.startsWith('2.')||/\b(nonlinear calculus in practice|test function)\b/.test(q);
  if(asksComparison && (wantsMagnus||focus==='magnus') && (asksEight||inEight) &&
      paperList.every(id=>id==='paper-4'||id==='paper-8'))
    return {...result('Both ask what the reference left out. In Paper 4’s Magnus example, adding matrices loses their order. The correction compares the two possible orders. In Paper 8, you choose a window and a weight, then integrate each proposed effect separately. A physical effect such as diffusion can contribute even when you never compare matrix products.',['magnus','method-inputs','method-example']),
      prompts:[['Walk through the substitutions','Walk me through Paper 8, Section 2.1 step by step.']]};
  if(paperList.length>1)return;
  if((!named||named==='paper-4') && (wantsMagnus||(!asksEight&&focus==='magnus'&&
      /\b(order|commute|commuting|commutes|vanish|zero|formula|first term|second term|start at|count|dimensions|example|speak|aloud|simpler|k|what does it mean)\b/.test(q)))){
    if(/\b(commute|commuting|commutes|vanish|zero|order (?:doesnt|does not) matter)\b/.test(q))
      return result('If the matrices at every pair of positions commute, multiplying them in either order gives the same result. Every commutator vanishes, so the first integral gives the exact exponent. The system can still be moving.',['magnus','paper-4']);
    if(/\b(commutator|second term|formula|work it out|example|derive|calculation)\b/.test(q)||tag>=3)
      return result('The Magnus series expands the exponent Ω. Paper 4 uses Ω₁ = ∫ A(s) ds as the reference. Where the series converges, the Matrix of Error is Ω − Ω₁, starting at k = 2.\n\nThe first order comparison is the commutator AB − BA. For A(x) = xB + C with constant B and C, integrating the ordered pairs gives Ω₂ = x³(BC − CB)/12.',['magnus','paper-4']);
    return point('magnus');
  }
  const sectionId={'2.1':'method-inputs','2.2':'method-example','2.3':'method-balance'}[section];
  const parent=named||(focus?.startsWith('paper-')?focus:null);
  if(sectionId && parent && parent!=='paper-8')
    return result('I can link to Paper '+parent.slice(6)+', but I don’t have that section indexed separately.',[parent],false);
  const substitution=/\b(substitut\w*|physical connection|what (?:do|should) i choose|what decisions|how do i decide)\b/.test(q);
  if(named ? named!=='paper-8' : !(sectionId||inEight||asksEight||substitution||/\b(burgers|three zeros|derivative on the weight|what is phi)\b/.test(q)))return;
  const walk=n=>walkthrough(n,result);
  const requested=q.match(/\bstep (\d+)\b/);
  if(requested && +requested[1]>0 && +requested[1]<=decisions.length)return walk(+requested[1]);
  if(/\b(all (?:the |ten |10 )?steps|whole (?:guide|walkthrough|explanation)|full (?:explanation|walkthrough|step by step)|all at once)\b/.test(q))return walk(0);
  if(step>0 && step<=decisions.length){
    if(/^(?:next|continue|go on|what comes next|next step|go to the next step|what s next|whats next)$/.test(q))
      return step<decisions.length?walk(step+1):point('method-example');
    if(/^(back|previous|previous step|go back)$/.test(q))return walk(Math.max(1,step-1));
  }
  if(/\b(walk me through|step by step|start the walkthrough|go through the steps|what decisions|how do i decide)\b/.test(q))return walk(1);
  function input(text){
    const out=result(text,['method-inputs','paper-8']);
    if(step>0&&step<decisions.length){
      out.step=step;
      out.prompts=[['Continue to step '+(step+1),'Show step '+(step+1)+' of the Paper 8 walkthrough.']];
    }
    return out;
  }
  if(/\b(missing|unmeasured|omitted|unobserved|dont have|didnt measure|never measured|not measured|not observed)\b/.test(q))
    return input('The equation can tell you which field to measure, even when you lack its values. That entry stays unknown. A new measurement or a checked relationship to a field you did observe could supply it. If you left a mechanism out of the equation altogether, integration by parts cannot supply it for you.');
  if(/\b(reference (curve|motion|path|model|law)|find the reference|discover the equation)\b/.test(q))
    return input('A reference describes the motion already accounted for. If its law is known, include those terms alongside the proposed corrections. If some strengths are unknown, estimate them together. Without a known law, the windows can test a candidate you supply. To get a curve, evolve that law from an initial state and compare its path with observations.');
  if(/\b(vary\w*|varies|variable|constant|pull|outside|inside|known|unknown|changes)\b/.test(q)&&/\b(strength\w*|coefficient\w*|xi)\b/.test(q))
    return input('A strength that stays constant over K can come outside the integral. A known, varying strength stays inside. If a derivative moves onto the product of that strength and φ, differentiate the product. To recover unknown variation, propose a form for it and check whether the windows distinguish its parameters.');
  if(/\b(polynomial|bump|half width|scale the window|compact support|support of|multi index|derivative label|time last)\b/.test(q))
    return input('On each axis, subtract the window center and divide by its half-width h to get s. The paper uses (1 − s²)⁶ for |s| < 1 and zero outside. Multiply the factors across axes. This lets the weight taper to zero at the edges.\n\nThe index β counts derivatives by axis, with time last. Taking k derivatives along an axis brings a factor h⁻ᵏ. After checking the boundaries, count one minus sign per transfer.');
  if(/\b(lebesgue|what (?:are we|am i|is it) adding up)\b/.test(q))
    return input('The Lebesgue integral adds up the signed values of the integrand according to the measure of the region where they occur. For a whole space-time window the integrand might be q φₜ. On a grid, multiply each sample by the volume and duration it represents before summing. The grid sum approximates the integral.');
  if(/\b(signs?|minus|negative|positive)\b/.test(q)&&!/\b(zero|cancel|residual)\b/.test(q))
    return input('Track two signs separately. Each derivative moved onto the weight contributes one minus sign by the product rule. Two transfers give a plus. That sign belongs in the measured column. The physical coefficient can have its own sign. Multiply the column by that coefficient once to get the signed effect.');
  if(/\b(three integrals|three identities)\b/.test(q))return walk(5);
  if(/\b(0 05|second row|second window|solve for the coefficients)\b/.test(q)&&
     (focus==='method-example'||section==='2.2'||/0 05|burgers/.test(q)))
    return result('The hand example gives two equations, 2α + 4ν = −1.8 and −α + 2ν = 1.1. Add twice the second equation to the first. The α terms cancel, leaving 8ν = 0.4. That gives ν = 0.05 and then α = −1. One window alone would leave many possible pairs.',['method-example','method-inputs','method-balance']);
  // Prefer a specific physical question over a general word such as "window".
  if(!sectionId||section==='2.1'){
    const specific=[7,6,5,3,9,8,10,1,2,4].find(n=>decisions[n-1].match.test(q));
    if(specific)return walk(specific);
    if(substitution)return walk(1);
  }
  if(/\b(three zeros|zero|residual|cancel|balance close|second integration|integrate (?:it )?again)\b/.test(q) && (sectionId||inEight||named||/three zeros/.test(q)))
    return point('method-balance');
  if(sectionId)return point(sectionId);
  if(/\b(short ?hand|notation|what do the symbols mean|symbols|plain english)\b/.test(q))return point('method-inputs');
  if(/\b(worked example|by hand|burgers (?:example|calculation)|show me an example|give me an example|show me the numbers)\b/.test(q))return point('method-example');
  if(!named&&/^(?:what should i read next|where (?:can|should) i (?:read|find) more|more detail|go deeper|tell me more)$/.test(q))
    return focus==='method-inputs'?walk(1):point(({'method-example':'method-balance','method-balance':'book-example'})[focus]||'method-inputs');
}



// Shared by the local reference guide and the Worker's retrieval step.
function createGuide(catalog) {
  const byId = new Map(catalog.map(r => [r.id, r]));
  const latestPaper=catalog.filter(r=>/^paper-\d+$/.test(r.id)).at(-1);
  const latestRequest=/\b(latest|newest|most recent|last)( published)? (function theory )?(paper|preprint)\b/;
  const countRequest=/\b(how many (math |mathematics )?(papers|preprints)|number of (papers|preprints)|paper count)\b/;
  const conduct=createConduct();
  const norm = value => String(value || '').normalize('NFKD').replace(/\p{Mark}/gu,'')
    .toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  const stop = new Set(('a an the how why where what when which is are in or as and did does was by can me i im could it do '+
    'have you your would show give this that has help my his to on of with my for about see find want start interested '+
    'explain again there who here happened tell please any look work see example one good some best learn chris christopher struck '+
    'he she his these her much say get knows want our your their its into from when after will would they them just should ever').split(' '));
  const tokens = text => [...new Set(norm(text).split(' ').filter(t => t.length>1 && !stop.has(t))
    .map(t => t.length>4 ? t.replace(/s$/,'') : t))];
  const rows = catalog.map(r => ({
    id:r.id, keys:new Set(tokens(r.keywords.join(' '))), title:new Set(tokens(r.title)),
    body:new Set(tokens(r.summary)), phrases:r.keywords.map(norm).filter(k=>k.length>3)
  }));
  const weight = new Map();
  for(const row of rows) for(const t of new Set([...row.keys,...row.title])) weight.set(t,(weight.get(t)||0)+1);
  const unique = ids => [...new Set(ids.filter(id => byId.has(id)))];
  function search(text, n=8) {
    if (conduct.check(text)) return [];
    const terms = tokens(text), phrase = ' '+norm(text)+' ';
    if (!terms.length) return [];
    return rows.map(r => {
      let score=0;
      for(const t of terms) {
        const factor=1/Math.sqrt(weight.get(t)||1);
        score += (r.title.has(t)?6:r.keys.has(t)?5:r.body.has(t)?1:0)*factor;
      }
      if (r.phrases.some(p => phrase.includes(' '+p+' '))) score+=7;
      return {id:r.id,score};
    }).filter(r=>r.score>=0.7).sort((a,b)=>b.score-a.score).slice(0,n).map(r=>r.id);
  }
  function locationId(ctx) {
    if (!ctx) return '';
    const {path,anchor,slide}=ctx;
    if (path==='math-on-tour.html' && anchor==='iowa-city') return slide ? 'iowa-'+slide : 'iowa';
    const page=path+(anchor?'#'+anchor:'');
    const specific=catalog.find(r=>r.url===page);
    if(specific)return specific.id;
    if(path==='index.html')return 'methods';
    if(path==='futures-forecasting.html')return 'futures';
    if(path==='futures-forecasting-2.html')return 'returns';
    if(path==='interactive-charts.html' && byId.has(anchor)) return anchor;
    if(path==='millennium-problems.html' && /^paper-\d+$/.test(anchor)) return anchor;
    if(path==='companion-work.html' && anchor==='activision-valuation') return 'activision';
    return catalog.find(r=>r.url===path)?.id||'';
  }
  function chartExample(ctx,level) {
    const read = key => ctx.controls?.find(s=>s.label===key)?.value;
    const wind = Number(read('Wind strength')||read('Wind'));
    const mode=read('Second reading');
    if(!Number.isFinite(wind)||wind<0||wind>4||!['Same ratio','Opposite pull'].includes(mode)) return '';
    const pull=4-wind;
    const label='With wind at '+wind+' and pull at '+pull+', the first reading is '+wind+' + '+pull+' = 4.';
    if(mode==='Same ratio') return label+' Doubling both contributions always gives 8. Every wind setting fits, so this second reading leaves the split unknown. Choose Opposite pull to distinguish the forces.'+
      (level>=2?' The two measurement rows are proportional, so their matrix has rank one.':'');
    const miss=-2-(wind-pull);
    return label+' Reversing the pull gives '+wind+' − '+pull+' = '+(wind-pull)+'. '+
      (miss?'The observed value is −2, leaving '+String(miss).replace('-','−')+' unexplained. Try setting wind to 1.':'That matches the observed −2. Only wind 1 and pull 3 fit both readings.')+
      (level>=2?' Adding w + p = 4 and w − p = −2 gives 2w = 2.':'');
  }
  const matrixAnswers=[
    'Imagine a ship drifting four units off course. How much came from wind and how much from a pull? Repeating the same reading leaves many possibilities. Reverse the pull and a second reading of −2 singles out one unit of wind and three of pull. Here one matrix is enough, with a column for each force.',
    'Write w for wind and p for pull. The drift gives w + p = 4. Doubling it gives 2w + 2p = 8, which adds no information. Reversing the pull gives w − p = −2. Add the two independent equations to get w = 1, then p = 3. Each row of the matrix records a measurement.',
    'Think of each measurement as an integral over a window. For a reference path, the observed departure is the quantity to explain. Integrate each candidate contribution with its sign in the same window and put the results in a row. In the ship example, rows (1, 1) and (1, −1) give independent equations. Their solution is wind 1 and pull 3.',
    'A weak measurement turns a balance into one row per test function. Integration by parts can move derivatives onto the test function, with the boundary terms accounted for. Assemble candidate contributions as columns and fit their coefficients jointly. A zero residual establishes closure on those measurements. Column independence is the extra condition for unique coefficients in the linear system.',
    'For fixed candidate terms fⱼ and test functions φᵢ, form Aᵢⱼ = ∫ φᵢ fⱼ dt and the corresponding measured departure bᵢ, retaining boundary terms where applicable. Compare closure of Ac = b with identifiability of c. A nontrivial null space leaves multiple decompositions even under exact closure. Near dependence makes recovery sensitive to perturbations.'
  ];
  const iowaNumbers=['','one','two','three','four','five'];
  const ordinalSlides=['','first','second','third','fourth','fifth'];
  function slideNumber(q){
    const n=q.match(/\bslides? (?:number )?(\d+|one|two|three|four|five)\b/)?.[1];
    if(n)return Number(n)||iowaNumbers.indexOf(n);
    const order=q.match(/\b(first|second|third|fourth|fifth|last|final) slide\b/)?.[1];
    return order?(/last|final/.test(order)?5:ordinalSlides.indexOf(order)):null;
  }
  // Use the primary source's own paper links. Secondary suggestions can belong to
  // a different subject, and a general page such as Home has no specific paper.
  function papersFor(id){
    if(!id)return [];
    if(/^paper-\d+$/.test(id))return [id];
    if(['methods','preprints','balance','matrix','star-drift','book-matrix'].includes(id))return ['paper-8'];
    return byId.get(id)?.related.filter(k=>/^paper-\d+$/.test(k))||[];
  }
  const greeting=/^(hello|hey|hi|help|what can you do|who are you|whats your name|what is your name|who is hobs|who is the librarian)( hobs| librarian)?$/;
  const matrixScope='The Matrix of Error can take the form of one matrix or several matrices. They keep track of the signed contributions that a simpler reference model leaves out.';
  // Use the same decision in the browser and Worker. A matching paper or a
  // selected source alone says nothing about whether the visitor needs help.
  function useLocal(data,local=answer(data)){
    if(local.redirect||local.contact)return true;
    // A fixed clarification/refusal already answers the request. A search
    // miss can still be a useful follow-up on the previous turn's sources.
    if(local.found===false)return !local.unmatched;
    const q=norm(data.question);
    if(greeting.test(q))return true;
    const source=byId.get(data.source);
    if(source){
      const title=norm(source.title);
      if([title,'walk me through '+title,'tell me about '+title].includes(q))return true;
    }
    // An incidental keyword can also match a step. A two-part request still
    // needs the explanation, even if its first part is a simple lookup.
    if(/\b(derive|calculate|prove|interpret|summarize|contrast|and (explain|compare|how|what|why \w+))\b/.test(q))return false;
    if(Number.isInteger(local.step))return !/\bcompare\b/.test(q);
    if(local.prompts)return true;
    if(/\b(why|explain|compare|show me how)\b/.test(q))return false;
    if(/\b(which|what) (papers?|preprints?|notebook|section|game|dashboard|chapter|page)\b/.test(q))return true;
    if(/\b(where (can i|do i|should i|is|are|was|does he discuss)|wheres)\b/.test(q))return true;
    if(/^(what should i (read|start with|begin with)|what about (the )?(code|notebook)|what was the first paper|was there a game|reading order)\b/.test(q))return true;
    if(/^(paper|preprint|slide|stage) (number )?(\d+|one|two|three|four|five|eight|thirteen|fourteen)( pdf| doi| please)?$/.test(q))return true;
    if(countRequest.test(q) || latestRequest.test(q) && !/\b(how|discuss|about|argue|show|find)\b/.test(q))return true;
    if(/^(what is (the )?|whats (the )?|i need (the )?)?(doi|citation|bibtex|link|url)\b/.test(q))return true;
    if(/^(code|source code|notebook|calculations|files|textbook|preprints|tour dates|conference schedule|next|related|next step)$/.test(q))return true;
    const request=q.replace(/^((can|could) you )?(please )?/,'');
    if(/^(link me to|take me to|point me to|open|locate|download|cite|how (do|can) i (find|download|cite))\b/.test(request))return true;
    if(/^(show me|give me|find|link|can i (see|read|get)|im looking for|do you have)\b/.test(request))
      return !/\b(example|demonstration|proof|derivation)\b/.test(q) &&
        /\b(papers?|preprints?|pdf|slides?|talk|game|charts?|dashboard|book|textbook|notebook|code|calculations|files|link|doi|citation|website|page|case stud(y|ies))\b/.test(q);
    return false;
  }
  function answer({question, last=[], context, level=0, source, step}) {
    const reason=conduct.check(question);
    if(reason)return conduct.decline(reason);
    const q=norm(question.replace(/§/g,' section ').replace(/[φϕ]/g,' phi ').replace(/ξ/g,' xi ').replace(/Θ/g,' theta '));
    const matches=search(question), here=locationId(context);
    const prior=unique(last)[0];
    // Distinguish a conversation about a project from a request about the open page.
    const onPage=/\b(on this page|this (chart|slide|page|experiment|stage)|currently (open|displayed))\b/.test(q);
    const focus=onPage?(here||prior):(prior||here);
    const tag=level>=0 && level<=4 ? level:0;
    function result(text,ids=[],found=true) {
      const all=unique(ids);
      const picked=all.slice(0,3);
      const pool=unique([...all,here,...matches,...last,...picked.flatMap(id=>byId.get(id).related)]).slice(0,9);
      return {text,ids:picked,pool,found};
    }
    function point(id,also=[],lead='') {
      const r=byId.get(id);
      if(!r)return result('I couldn’t find that item in the published guide. Which topic or paper did you mean?',[],false);
      const slidePapers=id.startsWith('iowa-')?papersFor(id):[];
      return result(lead+r.summary,[id,...also,...slidePapers,...r.related]);
    }
    if(/\b(unpublished|handwritten|transcript|private files?|private notes?|secret)\b/.test(q))
      return result('I can help with published materials only. I don’t have a public source for that request.',/iowa|tour|talk|slide/.test(q)?['iowa','tour']:['about'],false);
    if(byId.has(source))return point(source);
    const discussingMatrix=/\b(matrix of error|error matrices)\b/.test(q)||['book-matrix','matrix','balance','paper-4','paper-8'].includes(focus);
    if(/\bmatrices of errors?\b/.test(q)||discussingMatrix&&
       /\b((multiple|several|how many|two|many) matrices|(one|single) matrix|more than one|just one)\b/.test(q))
      return result(matrixScope+' Paper 4 explicitly allows both forms. The wind and pull example uses one matrix. Its two columns keep the contributions separate.',['paper-4','book-matrix','matrix']);
    if(greeting.test(q))
      return result('I’m Hobs, the Librarian for Chris Struck’s site. A topic or a few words about what you remember are enough. You could start with the drifting ship, then see how Paper 8 explains the calculation.',['matrix','paper-8','about']);
    // Strip section references before parsing numbers in lists such as "Papers 4, 8 and 13".
    const paperQuery=norm(question.replace(/\b\d+(?:\.\d+)+\b/g,' '))
      .replace(/\b(preprint|paper) (?:number )?(four|eight|thirteen|fourteen|\d+)\b/g,(_,kind,n)=>kind+' '+({four:4,eight:8,thirteen:13,fourteen:14}[n]||n));
    const paperList=[...new Set([...paperQuery.matchAll(/\b(?:papers?|preprints?) ((?:\d+(?: and | or | ))*\d+)\b/g)]
      .flatMap(m=>m[1].match(/\d+/g)).map(n=>'paper-'+Number(n)))];
    if (paperList.some(id=>!byId.has(id))) return result('I couldn’t find that paper in this collection. Try a listed paper number or a subject.',[],false);
    if(!/\b(cite|citation|doi|bibliography|bibtex|forecast\w*|dashboard|arima|robotics|game|slide|talk|textbook)\b/.test(q)){
      const explanation=explainSection({question,q,focus,paperList,tag,point,result,step});
      if(explanation)return explanation;
    }
    const paperRequest=/\b(papers?|preprints?)\b/.test(q);
    const starting=/\b(read first|first (paper|preprint) (to read|for|on)|start with|begin with|starting point|recommend|reading order|which (paper|preprint) first|what (paper|preprint) first|where (do|should|can|would) (i|we|you|a beginner) (start|begin)|introduction to|new to)\b/.test(q);
    if(!paperList.length){
      if(countRequest.test(q) && /\b2026\b/.test(q))return point('timeline',['preprints']);
      if(countRequest.test(q) && !/\b(19|20)\d\d\b/.test(q))return point('preprints',[latestPaper.id]);
      if(latestRequest.test(q) && !/\b(19|20)\d\d\b/.test(q))
        return point(latestPaper.id,[], 'The latest preprint in this collection is '+latestPaper.title+'. ');
      if(/\b(expansion of function theory|new function theory (paper|preprint)|conditions for information recovery|three (displaced )?radii|25891465)\b/.test(q))
        return point('paper-14');
      if(/\b(first (paper|preprint)( in the series| in the collection| chronologically)?|paper one)\b/.test(q) && !starting)
        return point('paper-1');
      if(paperRequest && /\b(robotics?|five body|five link|multibody|rigidity)\b/.test(q))
        return point('paper-9',['robotics','five-body']);
      if(paperRequest && /\b(quantum measurement|repeated (observations|measurements))\b/.test(q))
        return point('paper-3',['book-observations','paper-1']);
      if((paperRequest||starting) && /\b(binary probability|binary law|fair binary|binary records)\b/.test(q))
        return point('paper-1',['paper-2','paper-3']);
      if(paperRequest && /\b(function theory|hidden attraction)\b/.test(q))
        return point('paper-13',['attraction']);
      if(starting && /\b(yang mills|mass gap)\b/.test(q))
        return result('Start with F9 in Modern Mathematics for the spectral question. Paper 10 develops the mass estimate, and Paper 12 strengthens the bound and compares finer grids.',['book-gap','paper-10','paper-12']);
      if(starting && /\b(navier stokes|fluid dynamics|fluid mechanics|fluid flow)\b/.test(q))
        return result('Start with Paper 4 for the physical calculation, then Paper 5 for the continuation criterion. The Millennium Problems page follows the argument through Papers 9 and 11.',['paper-4','paper-5','navier-stokes']);
      if(starting && (paperRequest||/^(?:where (?:do|should|can|would) (?:i|we|you|a beginner) (?:start|begin)|what should i (?:read first|start with|begin with)|im new to nonlinear calculus)\b/.test(q))
          && !/\b(dashboard|notebook|textbook|career|forecast\w*|game|arcade|talk|coding|robotics|physics ai|world modeling|binary|quantum|gravity|relativity|mercury|riemann|linear algebra|pca|arima)\b/.test(q))
        return result('I’d start with Paper 8, Nonlinear Calculus in Practice. Chris originally wrote it to teach AI assistants how to apply the method and to work through calculations with them. More detailed explanations appear throughout the paper. I can walk you through the shorthand in Section 2.1, including what the physics determines and what you choose.',['paper-8','method-inputs','method-example']);
    }
    if(/\b(send (him|chris|christopher)|pass (this|a message)|book (him|chris|christopher)|arrange a meeting|available (to speak|for work)|speak for (chris|him))\b/.test(q))
      return {...result('I can’t send messages or make arrangements for Chris. You can reach him directly on LinkedIn.',['about']),contact:true};
    if(/\b(linkedin|get in touch|(?:contact|reach|message|write to|ask) (?:the author|chris|christopher|him)|contact (?:details|info|information)|^contact$)\b/.test(q))
      return {...result('For deeper questions about the research, contact Christopher M. Struck on LinkedIn.',['about']),contact:true};
    if(/\b(what (has|did) (chris|christopher|he|struck)( m)?( struck)? (build|built|create|make)|what has he made|software projects)\b/.test(q))
      return result('Start with Game development to see how Chris approaches real-time simulation. Try Math Arcade to play a working example in your browser.',['game-development','arcade']);
    if(/\b(physics ai|world model\w*|physical ai)\b/.test(q))return point('world-modeling',['five-body','robotics']);
    if(/\b(fluid dynamics|fluid mechanics|navier stokes|fluid flow)\b/.test(q) && /\b(fit together|connect|progression|where (do|should|can) i start|overview|series|reading order)\b/.test(q) && !/\bpapers? \d/.test(q))
      return point('navier-stokes',['paper-4','paper-11']);
    if(/\b(credit research|credit analysis|credit sample)\b/.test(q)&& !/banking|credit suisse/.test(q))
      return result('The LGI Homes study is a credit research sample. It asks whether a decline in Florida home sales could affect the builder’s ability to service its debt.',['lgi-homes','case-studies']);
    if(/upcoming talks|tour dates|conference schedule|upcoming conferences/.test(q))return result('Math on Tour shows the conference stops and posted materials. Chris’s professional history is on About.',['tour','about']);
    if(/\b(forecasting work|forecasting example|example of (his |chriss )?(forecasting|a forecast)|worked forecast)\b/.test(q)&&!/futures|stage|notebook/.test(q))
      return result('Follow the Energy forecast from March 2, 2020 to see the original estimate, the correction and the observed return. The futures dashboard covers price forecasts.',['returns-example','futures']);
    // Let a visitor recall a scene, then switch formats without repeating its name.
    const ship=/\b(ship|boat|drifting ship|drifted off course|wind and pull|wind from pull)\b/.test(q);
    const shipThread=ship||['matrix','star-drift','book-matrix'].includes(focus)||(prior==='paper-8'&&last.includes('matrix'));
    if(shipThread&&!/\bpapers? \d/.test(q)&&!/\b(mercury|robots?|robotics|space salvage|gold rush|prime race|flux runner)\b/.test(q)){
      if(/\b(game|play|arcade)\b/.test(q)&& (ship||/\b(too|about that|same|related|play it|which game|as a game)\b/.test(q)))
        return result('Try Star Drift. You choose a second scan that can distinguish wind from pull, then steer through the gates.',['star-drift','matrix']);
      if((ship&&paperRequest)||/^(what paper|which paper|paper behind|paper explains|paper$)/.test(q))
        return result('Paper 8 explains how a second measurement can separate two contributions. The Matrix of Error chart lets you try it with the drifting ship.',['paper-8','matrix']);
      if(ship && /\b(remember|looking for|find|where|chart|demo|experiment)\b/.test(q))
        return result('The drifting ship is in the Matrix of Error experiment. Switch from Same ratio to Opposite pull to see which two forces fit both readings.',['matrix','paper-8']);
    }
    if(!paperList.length && /^(?:and |so )?(?:(?:which|what) (?:of (?:his|the) )?(?:paper|preprint)s?(?: (?:explains?|covers?|discusses?|describes?|supports?|goes with|is behind|is|was|has|for|on) (?:this|that|it|those|them)(?: (?:in|one|example|experiment|result|chart|slide|game|topic|in detail))?)?|(?:the )?(?:paper|preprint)s?(?: (?:for|behind|on) (?:this|that|it))?|where (?:is|was) (?:this|that|it) (?:explained|published))$/.test(q)){
      const papers=papersFor(focus);
      if(papers.length && ['robotics','five-body','space-salvage'].includes(focus))
        return result('Paper 9 explains this in Section 8. It compares how well different representations of a body’s shape recover its mass and predict forces and torques when the motion changes.',['paper-9',focus]);
      if(papers.length>1 && focus==='iowa-5')
        return result('Paper 8 explains the calculation on the final slide. Paper 9 applies it to gravity and multibody dynamics.',['paper-8','paper-9','iowa-5']);
      if(papers.length)return result(byId.get(papers[0]).summary,[...papers,focus]);
      return result('Which topic do you mean? If you want an introduction to the method, I’d start with Paper 8.',['paper-8','preprints'],false);
    }
    if(/^(show me (the |its )?|can i see (the |its )?|where is (the |its )?|what about (the |its )?|)(source code|code|notebook|calculations?|files?)( for (that|it)| please| too)?$/.test(q)){
      const item=prior||here||'';
      if(item.startsWith('returns'))return point('returns-notebook',['returns']);
      if(item.startsWith('futures'))return point('futures-notebook',['futures']);
      if(['paper-10','calculations','yang-mills'].includes(item))return point('calculations',['paper-10']);
      return result('Which project do you mean — the Paper 10 calculations, futures prices, or industry returns?',['calculations','futures-notebook','returns-notebook'],false);
    }
    if(/^(who is (he|chris|christopher)|tell me about (chris|christopher)( m)?( struck)?$|chris(topher)? (m )?struck$|who is the author|what does (he|chris|christopher)( m)?( struck)? do)/.test(q))return point('about',['background','world-modeling']);
    if(/where did (he|chris|christopher).*study|what did he do for work|college degree|employers|credentials/.test(q))return point('background');
    if(/mercury/.test(q)&&/experiment|interactive|orbit|chart/.test(q))return point('mercury');
    if(/(calculations|reproduce|code|python)/.test(q)&&/paper 10|yang mills/.test(q))return point('calculations',['paper-10']);
    if(/\b(m i|mass estimate)\b/.test(q) && !/paper|five body/.test(q))return point('yang-mills',['paper-12','paper-10']);
    if(/\b(what time is it|weather|soccer score|president of|latest news)\b/.test(q))
      return result('I can help with the published collection. I don’t have live information on that topic.',[],false);
    const iowa=/\b(iowa|prairie)\b/.test(q)||([focus,...last].some(id=>/^iowa(-[1-5])?$/.test(id))&&!/\b(singapore|atlanta|new orleans|amsterdam|qip|aapt|iciam)\b/.test(q));
    const slide=slideNumber(q);
    if(iowa && slide!==null && !paperList.length){
      if(!byId.has('iowa-'+slide))return result('The Iowa City presentation has five slides. Which one would you like to see?',['iowa'],false);
      return point('iowa-'+slide);
    }
    if(/^(?:where|what|can|did|do|how|has|does).*(?:speech|speaking notes|talk notes|notes from)/.test(q) && (/iowa/.test(q)||focus?.startsWith('iowa')))
      return result('The Iowa City slide deck is available. The tour page lists the talk notes as forthcoming.',['iowa','iowa-1'],false);
    if(!paperList.length && /\b(?:slides?|poster)\b/.test(q) && !/iowa|prairie|qip|singapore|aapt|new orleans|amsterdam|iciam|atlanta|summit|enstrophy/.test(q) && !focus?.startsWith('iowa'))
      return result('Which conference do you mean? You can select a city on the tour map to see its posted materials.',['tour','iowa'],false);
    const change=/\b(why|changed|happen|reading|slider|wind|same ratio|pull|forces|setting|value|example)\b/.test(q);
    if(here==='matrix' && change && !paperList.length){
      const text=chartExample(context,tag);
      if(text) return result(text,['matrix','book-matrix','star-drift']);
    }
    if (here && /^(why did that happen|what (just )?happened|what changed|explain this|what am i (seeing|looking at)|what does this (show|mean)|explain (the |this )?(chart|slide|stage))\b/.test(q)){
      const c=Object.fromEntries((context.controls||[]).map(p=>[p.label,p.value]));
      const label=context.change?'You changed '+context.change+'. ':'';
      if(here==='flow'&&c['Net rate'])return result(label+'Stretching contributes '+c.Stretching+' and viscosity removes '+c['Viscous loss']+'. The net rate is '+c['Net rate']+'. '+(Number(c['Net rate'])===0?'The effects balance at this instant.':'The sign tells you whether enstrophy is rising or falling.'),['flow','iowa-3','paper-4']);
      if(here==='grid'&&c['One-cell loop'])return result(label+'The original loop still costs 30 because its extra links offset the lower cost per link. A single cell costs '+c['One-cell loop']+' at this resolution. Following the larger loop alone would miss that cheaper option.',['grid','paper-12','flux-runner']);
      if(here==='mercury'&&c['Illustrated advance'])return point('mercury',[],label+'The illustration shows '+c['Illustrated advance']+' of advance. The angle is exaggerated so you can see it. ');
      const values=context.controls?.slice(0,4).map(p=>p.label+' = '+p.value).join(', ');
      const prefix=label+(values?'Current settings — '+values+'. ':'');
      return point(here,[],prefix+(values&&here.includes('stage')?'The study’s overall finding follows. ':''));
    }
    if (paperList.length>1) {
      if(paperList.includes('paper-14') && paperList.every(id=>['paper-8','paper-13','paper-14'].includes(id))){
        const links=[];
        if(paperList.includes('paper-8'))links.push('Paper 8 turns observations into measurements of signed contributions. Paper 14 shows how to weight those measurements to recover a chosen combination with the smallest worst-case error.');
        if(paperList.includes('paper-13'))links.push('Paper 13 shows how a push reveals the strength of attraction to a known circle. Paper 14 also recovers the circle’s unknown radius from three equally spaced, exact readings during the return in its model.');
        return result(links.join('\n\n'),paperList);
      }
      if(paperList.length===3 && ['paper-4','paper-8','paper-13'].every(n=>paperList.includes(n)))
        return result('Paper 4 tests how to recover signed physical contributions in a nonlinear system. Paper 8 turns the calculation into a sequence of steps you can reuse. Paper 13 asks which information each representation preserves and when another observation can recover what was lost.',paperList);
      return result(unique(paperList).slice(0,3).map(id=>byId.get(id).summary).join('\n\n'),paperList);
    }
    if(paperList.length===1 && /\b(cite|citation|doi|bibliography|bibtex)\b/.test(q))
      return result('The page for Paper '+paperList[0].slice(6)+' includes its citation, PDF and Zenodo DOI.',paperList);
    if (paperList.length) return point(paperList[0]);
    if (/^(next|related|what should i read next|show me more|what else|tell me more|go deeper|more detail|give me an example|show me an example)\b/.test(q)&&focus) {
      const next=byId.get(focus)?.related.find(id=>byId.has(id)&&!last.includes(id))||byId.get(focus)?.related[0];
      return point(next||focus,[focus]);
    }
    if(/star drift/.test(q)) return point('star-drift',['matrix','paper-8']);
    if(/matrix of error|ship drift|second (reading|measurement)|distinguish.*force|wind and pull|wind from|^matrix$/.test(q) || (['matrix','book-matrix'].includes(focus) && /simply|simpler|derivation|level/.test(q))){
      const depth=/high school/.test(q)?1:/calc(ulus)? (iii|3)|undergrad/.test(q)?2:/research level|derivation/.test(q)?4:/graduate/.test(q)?3:/simpler|simply/.test(q)?0:tag;
      const definition=/matrix of error|^matrix$/.test(q);
      return result((definition?matrixScope+'\n\n':'')+matrixAnswers[depth],/second|wind|force/.test(q)?['matrix','book-matrix','paper-8']:['book-matrix','matrix','paper-8']);
    }
    if(/^(how|what|can|which|does|where|show|any|i am|im)|\bexamples?\b/.test(q) && /coding|programming|modeling skills|python|technical skills|machine learning experience/.test(q))
      return result('Start with Returns Forecasting. Struck used PCA to extract a shared movement from twelve industries and ARIMA to forecast it. The dashboard compares forecasts with later observations, and the companion notebook lets you inspect the calculations. For a physics example, see the code behind Paper 10.',['returns','returns-notebook','calculations']);
    if(/financial model|financial analysis|equity research|investment research|finance experience|professional experience|finance background/.test(q))
      return result('Struck’s background includes institutional due diligence at GoldenTree and product risk at Morgan Stanley. In the Activision Blizzard study he tests the cash flows needed to support Microsoft’s $95 bid. The LGI Homes study approaches a different question, whether a homebuilder can service its debt.',['background','activision','lgi-homes']);
    if(/robot(ic|s)/.test(q) && !/space salvage/.test(q)) return point('robotics',['paper-9','five-body']);
    if(/mass gap|yang mills/.test(q)&&!/calculations|code|grid|experiment|refinement/.test(q))
      return result('Struck’s updated estimate is Mᵢ ≈ 5.79 GeV/c². Paper 12 strengthens the lower endpoint of the lattice calculation at an assumed spacing of 1 fm. Paper 10 explains the Hamiltonian argument and the signed energy calculation.',['paper-12','paper-10','grid']);
    const partTwo=/part (2|two|ii)\b|industr(y|ies)|returns|63 session|value weighted/.test(q);
    const partOne=/part (1|one|i)\b|futures|carry forward|ma 1/.test(q);
    if((partOne||focus?.startsWith('futures'))&&/direction|up or down/.test(q))return point('futures-direction');
    if(partOne && /markets|series|contracts|data sources/.test(q))return point('futures-data');
    const stage=q.match(/\bstage (\d+)/);
    if(stage) {
      const part=partTwo?'returns':partOne?'futures':focus?.split('-')[0];
      if(!['futures','returns'].includes(part))return result('Which dashboard do you mean? Futures Forecasting and Returns Forecasting have different stage numbers.',['futures','returns'],false);
      return point(part+'-stage-'+stage[1],[part]);
    }
    if(/notebook/.test(q))return point(partTwo||(!partOne&&focus?.startsWith('returns'))?'returns-notebook':'futures-notebook',['returns-notebook','futures-notebook']);
    if((partOne||partTwo||/arima|forecast/.test(q)) && /improv|help|beat|work|gain|perform|add|accur|win|better|compare|correction|results/.test(q)){
      const f='In Futures Stage 7, the corrected 90-session MA(1) beat carry-forward on average price error at 30, 60 and 90 days in the 2023 comparison. Carry-forward won at the next session. Removing January issue dates reversed all three longer-horizon gains.';
      const r='In Returns Forecasting, the original 63-session correction lowered error for equal-weighted industries in 2024–2025 but raised it for value-weighted industries.';
      if(partTwo&&!partOne) return result(r,['returns','returns-stage-8','returns-notebook']);
      return result(partOne&&!partTwo?f:f+'\n\n'+r,['futures-stage-7','futures',partOne&&!partTwo?'futures-notebook':'returns']);
    }
    if(/iowa|prairie section/.test(q)) return point('iowa',['iowa-1','paper-4']);
    if(/nonlinear calculus/.test(q)&&!matches.some(id=>id==='book-matrix'&&/textbook/.test(q)))return point('paper-8',['paper-4','matrix']);
    if(matches.length) return point(matches[0]);
    return {...result('I couldn’t find a reliable match in the local guide. Try a paper number, project title or a subject such as robotics.',[],false),unmatched:true};
  }
  return {byId,search,answer,useLocal,locationId,conduct};
}

// Read only published page IDs, fixed-choice controls and chart readouts. Never
// forward a URL, page text, free-form field, date input or the visitor's query.
function watchContext(document, onChange) {
  const win = document.defaultView;
  const pages = new Set([
    'index.html', 'about.html', 'companion-work.html', 'interactive-charts.html',
    'millennium-problems.html', 'math-on-tour.html', 'futures-forecasting.html',
    'futures-forecasting-2.html', 'math-arcade/index.html'
  ]);
  for (const [folder, entries] of Object.entries({
    papers: [
      '01-bare-binary-biconditional', '02-binary-measure-and-spectral-statistics',
      '03-definite-outcomes-at-infinity', '04-nonlinear-calculus-and-navier-stokes',
      '05-navier-stokes-continuation', '06-gravitational-density', '07-extended-relativity',
      '08-nonlinear-calculus-in-practice', '09-rigidity-and-multibody-dynamics',
      '10-yang-mills-mass-gap', '11-navier-stokes-flow-families',
      '12-yang-mills-spatial-refinement', '13-function-theory', '14-information-recovery'
    ],
    'case-studies': ['activision-valuation', 'homebuilder', 'banking-crisis', 'clean-energy'],
    'math-arcade': ['clockwork', 'dead-reckoning', 'escape-the-vortex', 'flux-runner',
      'hidden-attraction', 'penalty-shootout', 'place-kick', 'prime-race',
      'space-salvage', 'star-drift', 'tidal-shift', 'wandering-planet']
  })) for (const entry of entries) pages.add(folder + '/' + entry + '/index.html');

  const location = document.location;
  let path = location.pathname.replace(/^\/(?:chrisstruck\/)?/, '');
  if (location.protocol === 'file:') {
    path = path.replace(/^.*\/(?:github\/upload|next-projects)\//, '');
    if (path.endsWith('/previews/interactive-charts.html')) path = 'interactive-charts.html';
  }
  if (!path || path.endsWith('/')) path += 'index.html';
  if (!win || !pages.has(path)) {
    onChange(null);
    return () => {};
  }

  const chartLabels = {
    passages: 'Completed orbits', pulse: 'Radius after push', pull: 'Restoring strength',
    clock: 'Elapsed time', stretch: 'Stretching', loss: 'Viscous loss',
    horizon: 'Fraction of full time', wind: 'Wind strength', sample: 'Time in model units',
    'mass-model': 'Mass model'
  };
  const forecastLabels = {
    horizon: 'Forecast horizon', 'stage7-order': 'ARIMA order', 'stage7-horizon': 'Forecast horizon',
    sector: 'Industry', issue: 'Issued at close', lead: 'Session', test: 'Comparison',
    weight: 'Stock weights', metric: 'Measure', range: 'Range', window: 'Window',
    basis: 'Basis', cursor: 'Chart observation', before: 'Before', after: 'After',
    industry: 'Industry', period: 'Period', target: 'Return', method: 'Method',
    base: 'Baseline', episode: 'Episode', example: 'Example', day: 'Observation date',
    focus: 'Highlight', model: 'Model', stock: 'Stock weights', paths: 'Paths',
    year: 'Issue dates', variant: 'Correction', kind: 'Return type'
  };
  const anchors = new Set(('methods world-modeling contribution-matrix circle-mercury ' +
    'preprints-heading applied-projects textbook paper-10-calculations math-arcade interactive-charts ' +
    'game-development computational-efficiency research-timeline-heading tour-2027 other-projects ' +
    'forecasting returns-forecasting case-studies activision-valuation lgi-homes banking-crisis clean-energy ' +
    'progression-heading program-heading yang-mills riemann-heading research-network ' +
    'approach findings worked matched diagnostics pca clusters logistic evidence reference-illustrations ' +
    'fresh-2023 cash followup resource households balance swiss deposits').split(' '));
  const clean = (s, length) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, length);
  const byId = id => document.getElementById(id);
  const isPublicSetting = node => !node.closest('[hidden],[contenteditable]');

  function read() {
    const fragment = location.hash.slice(1);
    const allowed = anchors.has(fragment) || /^p(?:[1-9]|1[0-5])$/.test(fragment);
    const state = {path, anchor: allowed && byId(fragment) ? fragment : '', slide: 0, controls: [], change: ''};
    function add(label, value) {
      if (label && value && state.controls.length < 10) {
        state.controls.push({label: clean(label, 45), value: clean(value, 70)});
      }
    }
    function settings(root, labels) {
      for (const el of root.querySelectorAll('select[id],input[type="range"][id]')) {
        if (!isPublicSetting(el) || !Object.hasOwn(labels, el.id)) continue;
        const value = el.tagName === 'SELECT' ? el.selectedOptions[0]?.label
          : el.getAttribute('aria-valuetext') || el.value;
        add(labels[el.id], value);
      }
    }
    if (path === 'interactive-charts.html') {
      const chart = document.querySelector('.experiment:not([hidden])');
      if (!chart || !/^(mercury|detection|attraction|flow|grid|matrix|five-body)$/.test(chart.id)) return state;
      state.anchor = chart.id === 'five-body' && fragment === 'robotics' ? 'robotics' : chart.id;
      for (const button of chart.querySelectorAll('.lab button[data-key][aria-pressed="true"]')) {
        if (isPublicSetting(button)) add(button.closest('.switches')?.getAttribute('aria-label'), button.textContent);
      }
      settings(chart, chartLabels);
      for (const row of chart.querySelectorAll('.lab dl.reading-list > div')) {
        add(row.querySelector('dt')?.textContent, row.querySelector('dd')?.textContent);
      }
    } else if (path.startsWith('futures-forecasting')) {
      const active = document.querySelector('.tab[aria-selected="true"],.tab[aria-current="page"]');
      const stage = active?.hash.slice(1);
      if (stage && /^stage-[1-8]$/.test(stage)) state.anchor = stage;
      else state.anchor ||= 'overview';
      const panel = byId(stage || 'overview');
      if (panel) {
        // Part Two mounts each stage in a separate open shadow root.
        const root = panel.shadowRoot || panel;
        settings(root, forecastLabels);
        const bar = root.querySelector('.order-bar-button[aria-pressed="true"]');
        if (bar && /^\d{1,3}$/.test(bar.dataset.window)) add('Training sessions', bar.dataset.window);
        add('View', root.querySelector('button[data-view][aria-pressed="true"]')?.textContent);
      }
    } else if (path === 'math-on-tour.html') {
      const poster = document.querySelector('#tour-dialog[open] .tour-art')?.getAttribute('src');
      const stop = poster?.match(/\/(iowa-city|new-orleans|singapore|atlanta|amsterdam)-poster\.webp$/);
      state.anchor = stop?.[1] || '';
      if (state.anchor === 'iowa-city') {
        const count = document.querySelector('#tour-dialog .tour-slide-count')?.textContent;
        state.slide = Number(count?.match(/^([1-5]) of 5$/)?.[1] || 0);
      }
    } else if (path === 'millennium-problems.html') {
      const focus = byId('network-focus')?.value;
      if (/^(paper-([1-9]|1[0-4])|riemann|navier-stokes|p-vs-np|yang-mills-map|textbook)$/.test(focus)) {
        state.anchor = focus;
        settings(document, {'network-focus':'Research focus'});
      }
    } else if (path === 'index.html') {
      if (byId('preprint-topic')?.selectedIndex > 0) settings(document, {'preprint-topic':'Preprint topic'});
      if (state.anchor === 'circle-mercury') add('Orbit view', document.querySelector('#circle-mercury [aria-pressed="true"]')?.textContent);
    }
    return state;
  }

  let last, frame;
  function emit() {
    frame = 0;
    const state = read();
    if (last?.anchor === state.anchor) {
      if (last.slide !== state.slide) state.change = 'Slide ' + last.slide + ' → ' + state.slide;
      else {
        const previous = new Map(last.controls.map(c => [c.label, c.value]));
        const changed = state.controls.find(c => previous.get(c.label) !== c.value);
        if (!changed && last.controls.length === state.controls.length) return;
        if (changed) {
          const before = previous.get(changed.label);
          state.change = clean(changed.label + ': ' + (before ? before + ' → ' : '') + changed.value, 160);
        }
      }
    }
    last = state;
    onChange(state);
  }
  // Wait for host event handlers to draw the new selection. Changes inside the
  // Librarian's own shadow root never match the controls or public page roots.
  const queue = () => { frame ||= win.requestAnimationFrame(emit); };
  const action = e => {
    const el = e.composedPath()[0];
    if (el.closest?.('a[href^="#"],button[data-key],button[data-view],button[data-window],select[id],input[type="range"],#circle-mercury button')) queue();
  };
  const observer = new win.MutationObserver(queue);
  const dialog = byId('tour-dialog');
  if (dialog) observer.observe(dialog, {subtree:true, childList:true, attributes:true, attributeFilter:['open','hidden']});
  const charts = document.querySelector('main.charts');
  if (charts) observer.observe(charts, {subtree:true, attributes:true, attributeFilter:['aria-valuetext','aria-pressed','hidden']});
  const events = ['click', 'input', 'change', 'keydown'];
  for (const event of events) document.addEventListener(event, action, true);
  for (const event of ['hashchange', 'popstate', 'pageshow']) win.addEventListener(event, queue);
  emit();
  return () => {
    observer.disconnect();
    win.cancelAnimationFrame(frame);
    for (const event of events) document.removeEventListener(event, action, true);
    for (const event of ['hashchange', 'popstate', 'pageshow']) win.removeEventListener(event, queue);
  };
}

// Runs inside a shadow root. The normal site build stays entirely local.
function mountLibrarian({catalog, css, illustration, portrait, mode, widget, localDemo,publicAI}) {
  if(document.getElementById('struck-librarian')) return;
  // Resolve the image beside the shared script, including on nested paper pages.
  const imageURL=portrait || (document.currentScript?.src && new URL('hobs.png',document.currentScript.src).href);
  const guide=createGuide(catalog);
  const site='https://struckchris.github.io/chrisstruck/';
  // Opening the downloaded site or previewing a fork stays entirely local.
  if(publicAI&&(!widget||!location.href.startsWith(site)))publicAI=null;
  const host=document.createElement('div');
  host.id='struck-librarian';
  document.body.append(host);
  const root=host.attachShadow({mode:'open'});
  const icons={
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14M5 9q2-1 4 0M15 9q2-1 4 0M5 13q2-1 4 0M15 13q2-1 4 0',
    plus:'M12 5v14M5 12h14',browse:'M10 3a7 7 0 1 0 .01 14A7 7 0 0 0 10 3 M15 15l6 6',
    all:'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
    papers:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6M9 16h6',
    exp:'M8 3h8m-6 0v7L3 20q0 1 2 1h14q2 0 2-1l-7-10V3M7 15q3-2 5 0t5 0',
    forecast:'M3 3v17h18M6 15l5-6 4 3 6-8M16 4h5v5',
    arcade:'M8 6h8q4 0 5 5l1 6q0 4-4 2l-3-3H9l-3 3q-4 2-4-2l1-6q1-5 5-5M6 11h4M8 9v4M15.5 12h.1m2-2h.1',
    jobs:'M3 7h18v14H3zM8 7V4h8v3M3 12q9 4 18 0M12 13v3',
    talks:'M3 4h18v12H3zM12 16v5m-4 0h8M8 12l3-3 2 2 3-4',
    next:'M5 12h14m-6-6 6 6-6 6',send:'M12 20V4M5 11l7-7 7 7',out:'M5 19 19 5M6 5h13v13',
    close:'M5 5l14 14M5 19 19 5',menu:'M3 6h18M3 12h18M3 18h18',
    move:'M3 7h18m-5-4 5 4-5 4M21 17H3m5-4-5 4 5 4'
  };
  const icon=k=>'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
  const authorProfile='https://www.linkedin.com/in/struckchris/';
  const topics=[
    ['all','All collections','Welcome to the library.','I’m Hobs, your AI librarian. I’m new to the job and may make mistakes. For deeper questions, ',[
      ['Research','How do Papers 4, 8 and 13 connect?'],
      ['Portfolio','Where can I see an example of Christopher’s coding?'],
      ['Forecasting','When did integration improve ARIMA forecasts?'],
      ['Talks','What does slide 3 of the Iowa City talk show?']]],
    ['papers','Research papers','Explore the research','Trace an idea from its mathematical foundations to a physical test.',[
      ['Methods','What is Nonlinear Calculus?','paper-8'],['Fluid mechanics','What does Paper 11 establish?','paper-11'],
      ['Quantum fields','What is the updated mass gap estimate?'],['Function Theory','What does Paper 13 investigate?','paper-13']]],
    ['book','Mathematics tutor','Learn a concept','Choose an explanation level above. Start with a definition or work through the mathematics.',[
      ['Calculation','What is the Matrix of Error?'],['Linear algebra','Why does matrix rank matter?','book-rank'],
      ['Worked example','How can two effects cancel out?','book-example'],['Quantum theory','What does a gapless control show?','book-gap-controls']]],
    ['exp','Experiments','Try an experiment','Explore what a second measurement can tell you.',[
      ['Measurement','How can I separate wind from pull?'],['Gravity','Can a model fit the data and still get the masses wrong?','five-body'],
      ['Robotics','Where should I start with robotics?'],['Orbits','What changes when Mercury returns?','mercury']]],
    ['forecast','Forecasting','Compare the forecasts','Trace the evidence behind the results in both forecasting dashboards.',[
      ['Futures','Did integration beat carry-forward for futures?'],['Returns','Did integration help industry returns?'],
      ['Direction','How often did the model get the direction right?','futures-direction'],['Code','Where is the returns notebook?']]],
    ['arcade','Math Arcade','Find the math in a game','Ask about a strategy, the measurement it uses, or the paper behind it.',[
      ['Star Drift','How do I choose a scan in Star Drift?'],['Space Salvage','How do I steer in Space Salvage?','space-salvage'],
      ['Flux Runner','What changes when I split the grid?','flux-runner'],['Gold Rush','How does the moving orbit change my aim?','gold-rush']]],
    ['jobs','Career & case studies','Explore the portfolio','Find a concrete example of a skill, a project, or a decision.',[
      ['Career','What is Christopher’s professional background?','background'],['Valuation','How did the Activision study assess the offer?','activision'],
      ['Credit research','How did he test LGI Homes’ ability to service debt?','lgi-homes'],['Machine learning','Where can I see his machine learning experience?']]],
    ['talks','Talks & posters','Follow the presentations','Explore the tour and connect a slide to its supporting paper.',[
      ['Iowa City','Where can I find the Iowa City talk?'],['Slide 3','What did the Iowa City enstrophy example show?','iowa-3'],
      ['Slide 4','What is the continuation argument on Iowa slide 4?'],['Singapore','Which research connects to Singapore?','singapore']]]
  ];
  const $=sel=>root.querySelector(sel);
  const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;return x};
  const link=(r,cls)=>{const a=el('a',cls,r.title);a.href=new URL(r.url,site);a.target='_blank';a.rel='noopener noreferrer';return a};
  const btn=(label,fn)=>{const b=el('button','',label);b.type='button';b.onclick=fn;return b};
  // Only static markup, trusted icons and bundled styles are parsed as HTML.
  root.innerHTML='<style>'+css+'</style>'+
    '<button class="launch" aria-label="Ask the Librarian" title="Ask the Librarian" aria-expanded="false" aria-controls="reading">'+icon('book')+'<span>Ask the Librarian</span></button>'+
    '<div class="frame" id="reading" role="region" aria-label="The Librarian">'+
    '<button class="shade" aria-label="Close menu"></button><aside><div class="brand flex">'+icon('book')+'<div><b>The Librarian</b><small>Christopher M. Struck</small></div></div>'+
    '<button class="new">'+icon('plus')+'New conversation</button><div class="cap">Explore</div><nav aria-label="Collections"></nav>'+
    '<a class="home flex" target="_blank" rel="noopener noreferrer" href="'+site+'">Visit the research site'+icon('out')+'</a></aside>'+
    '<main><div class="top flex"><button class="menu" aria-label="Collections">'+icon('menu')+'</button><b class="mobile-title">The Librarian</b>'+
    '<button class="browse" aria-label="Browse sources">'+icon('browse')+'<span>Browse sources</span></button>'+
    '<div class="tools flex"><label class="flex"><span class="label">Explain for</span><select class="level" aria-label="Explanation level"><option>General reader</option><option>High school</option><option>Undergraduate</option><option>Graduate</option><option>Researcher</option></select></label>'+
    '<button class="move" aria-label="Move panel to the other side" title="Move panel to the other side">'+icon('move')+'</button><button class="clear" aria-label="New conversation">'+icon('plus')+'</button><button class="close" aria-label="Close The Librarian">'+icon('close')+'</button></div></div>'+
    '<div class="stream"><section class="welcome inner"><button class="resume" hidden>Return to conversation</button><div class="illustration">'+illustration+'</div><h1></h1><p></p><div class="prompts"></div></section>'+
    '<div class="log inner" role="log" aria-label="Conversation" aria-live="polite" hidden></div></div>'+
    '<div class="bottom"><div class="desk"><button class="context" hidden>'+icon('book')+'<span></span></button>'+
    '<form class="composer"><textarea maxlength="900" rows="1" aria-label="Ask the Librarian" placeholder="Ask the Librarian…"></textarea><button class="send" aria-label="Send question" disabled>'+icon('send')+'</button></form><div class="notice" role="status"></div></div></div>'+
    '<section class="shelf" hidden aria-label="Source catalogue"><div class="flex"><h2>Browse sources</h2><button aria-label="Close sources">'+icon('close')+'</button></div>'+
    '<input type="search" class="search" placeholder="Search by topic, title or paper number" aria-label="Search sources"><small aria-live="polite"></small><div class="results"></div></section></main></div>';
  const frame=$('.frame'), stream=$('.stream'),log=$('.log'),input=$('textarea'),send=$('.send'),launch=$('.launch'),select=$('.level'),shelf=$('.shelf');
  const live=mode==='private'||!!publicAI;
  const setupIssue=mode==='private'&&document.querySelector('meta[name="hobs-setup"]')?.content;
  // Only the authenticated Worker page reports setup failures. Render fixed
  // messages instead of injecting upstream errors into the chat.
  const problems=new Map(Object.entries({
    not_configured:'Cloudflare cannot find the OpenAI key for this Worker.',
    missing_limiter:'The ASK_LIMITER binding is missing.',
    limiter_unavailable:'Cloudflare could not check the request rate.',
    missing_counter:'The DAILY_QUOTA binding is missing.',
    identity_unavailable:'Cloudflare Access did not supply a visitor identity. Sign in again.',
    identity_or_counter:'Cloudflare could not open the counter for this sign-in.',
    quota_unavailable:'Cloudflare could not check the daily counter.',
    access_required:'Cloudflare Access requires a new sign-in.',
    wrong_origin:'Open the protected Worker address directly.',
    busy:'Too many requests at once. Wait a minute.',
    rejected_limit:'AI paused after five unusable replies today.',
    provider_rate:'OpenAI returned a rate limit. Wait before retrying.',
    responses_write:'OpenAI reports missing Responses Write permission.',
    model_request:'OpenAI reports missing Model capabilities Request permission.',
    permission_denied:'OpenAI denied access. Check the key and project permissions.',
    authentication_failed:'OpenAI rejected authentication. Check the saved Worker secret.',
    model_access:'OpenAI could not access GPT-6.2 Sol for this project.',
    invalid_settings:'OpenAI rejected the request settings.',
    resource_missing:'OpenAI could not find the requested resource.',
    upstream:'OpenAI returned a service error.',
    provider_timeout:'OpenAI did not respond within 30 seconds.',
    unavailable:'The Worker could not reach OpenAI.',
    incomplete:'OpenAI returned an unfinished reply.',
    unverified_reply:'Hobs could not verify the answer format or sources.',
    browser_timeout:'The browser timed out waiting for the Worker.',
    connection:'The browser could not reach the Worker. Reload and check sign-in.',
    unexpected:'Unexpected Worker response. Reload and check sign-in.',
    invalid_question:'The Worker could not read this question. Try a shorter one.'
  }));
  function fallbackNote(code){
    if(code==='allowance_reached')return 'The AI allowance has been used. The local guide is still available.';
    if(mode==='private')return 'Local guide · '+(problems.get(code)||'The Worker could not process this request.');
    return 'AI is unavailable. Showing the local guide only.';
  }
  // The Worker owns the count. This tab only caches it to skip calls after #5.
  const initial=live&&document.querySelector('meta[name="hobs-usage"]')?.content.split(',').map(Number);
  let quota=initial?{remaining:initial[0],resetAt:initial[1]}:null;
  const exhausted=()=>quota?.remaining===0 && quota.resetAt>Date.now();
  // Only the separately built public AI widget uses an anonymous browser ID.
  // The ordinary site widget and Access preview never touch browser storage.
  const visitorKey='chrisstruck.hobs.day';
  function browserDay(create=false){
    const day=new Date().toISOString().slice(0,10);
    let saved;
    try{saved=JSON.parse(localStorage.getItem(visitorKey))}catch{}
    if(saved?.day===day && /^[a-f0-9]{32}$/.test(saved.id))return saved;
    if(!create)return null;
    const record={day,id:crypto.randomUUID().replaceAll('-','')};
    localStorage.setItem(visitorKey,JSON.stringify(record));
    return record;
  }
  function syncUsage(){
    const today=browserDay();
    const remaining=today?.usedUp?0:today?.remaining;
    quota=Number.isInteger(remaining)&&remaining>=0&&remaining<=5?
      {remaining,resetAt:Date.parse(today.day+'T00:00:00Z')+86400000}:null;
  }
  if(publicAI){
    syncUsage();
    window.addEventListener('storage',event=>{
      if(event.key===visitorKey){syncUsage();note()}
    });
    window.addEventListener('pageshow',event=>{if(event.persisted){syncUsage();note()}});
  }
  let loadingChallenge;
  async function publicHeaders(signal){
    if(!publicAI.siteKey){
      const config=await fetch(new URL('/widget',publicAI.endpoint),{
        credentials:'omit',redirect:'error',signal:AbortSignal.any([signal,AbortSignal.timeout(8000)])
      });
      if(!config.ok)throw Error('local_only');
      const {siteKey}=await config.json();
      if(!/^0x[A-Za-z0-9_-]{22}$/.test(siteKey))throw Error('local_only');
      publicAI.siteKey=siteKey;
    }
    const record=navigator.locks?await navigator.locks.request(visitorKey,{signal},()=>browserDay(true)):browserDay(true);
    if(record.usedUp||record.remaining===0||signal.aborted)throw Error('local_only');
    if(!window.turnstile){
      loadingChallenge ||= new Promise((resolve,reject)=>{
        const script=document.createElement('script');
        script.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        const fail=()=>{
          clearTimeout(timeout);
          script.remove();loadingChallenge=null;reject(Error('verification_failed'));
        };
        const timeout=setTimeout(fail,8000);
        script.onload=()=>{clearTimeout(timeout);resolve()};
        script.onerror=fail;
        document.head.append(script);
      });
      await Promise.race([loadingChallenge,new Promise((_,reject)=>
        signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true}))]);
    }
    if(signal.aborted)throw Error('cancelled');
    const box=document.createElement('div');
    box.style.cssText='position:fixed;bottom:85px;left:50%;transform:translateX(-50%);z-index:2147483647';
    // A modal tour poster sits above the page. Keep any human check visible there.
    (host.closest('dialog[open]')||document.body).append(box);
    let handle;
    try{
      const token=await new Promise((resolve,reject)=>{
        const fail=()=>{reject(Error('verification_failed'));return true};
        signal.addEventListener('abort',fail,{once:true});
        handle=window.turnstile.render(box,{
          sitekey:publicAI.siteKey,action:'hobs_reply',cData:record.id,appearance:'interaction-only',
          callback:resolve,'error-callback':fail,'expired-callback':fail,'timeout-callback':fail,retry:'never'
        });
      });
      return {'X-Hobs-Visitor':record.id,'X-Hobs-Challenge':token};
    }finally{
      if(handle!=null)window.turnstile.remove(handle);
      box.remove();
    }
  }
  let current=0, context=null, pending=null, previous=[], last=[], active=null;
  let portraitStarted=false, face=null;
  function displayPortrait(){
    if(portraitStarted||!imageURL)return;
    portraitStarted=true;
    const picture=el('img','hobs');
    picture.alt='Hobs, the librarian, welcoming visitors beside an open book.';
    picture.decoding='async';
    picture.onload=()=>{
      $('.illustration').replaceChildren(picture);
      // The circular portrait uses the same illustration, framed with CSS.
      face=picture.cloneNode(false);face.className='';face.alt='';
      for(const node of root.querySelectorAll('.portrait'))node.replaceChildren(face.cloneNode(false));
      frame.classList.add('has-hobs');
    };
    picture.src=imageURL;
  }
  if(!widget)displayPortrait();
  const level=()=>select.selectedIndex;
  function note(msg){
    if(quota&&quota.resetAt<=Date.now())quota=null;
    if(setupIssue){$('.notice').textContent=fallbackNote(setupIssue);return}
    const count=quota?quota.remaining+' AI '+(quota.remaining===1?'reply':'replies')+' left today':
      publicAI?'5 AI replies per browser daily':'Up to 5 AI replies per day';
    $('.notice').textContent=exhausted()?
      'You’ve used today’s 5 AI replies. The local guide is still available. AI replies reset at midnight UTC.':
      msg || (live?count+' · AI questions and context go to OpenAI. Leave out personal details.':
        'Local guide · Answers from the site index. No API calls.');
  }
  note();
  function menu(open){
    frame.classList.toggle('menu-open',open);
    $('main').inert=open;
    if(open) $('.new').focus();
  }
  function resize(){
    const small=widget||window.innerWidth<=910;
    frame.classList.toggle('narrow',small);
    if(!small) menu(false);
  }
  window.addEventListener('resize',resize);
  resize();
  $('.menu').onclick=()=>menu(true);
  $('.shade').onclick=()=>{menu(false);$('.menu').focus()};
  function show(open){
    frame.hidden=!open;launch.hidden=open;launch.setAttribute('aria-expanded',String(open));
    if(open){displayPortrait();fit();if(!log.hidden)scrollToReply()}
    if(!open) launch.focus({preventScroll:true});
    else if(window.innerWidth>760) input.focus({preventScroll:true});
  }
  function dismiss(){if(!shelf.hidden)toggleShelf(false);menu(false);show(false)}
  frame.classList.toggle('widget',!!widget);
  launch.onclick=()=>show(true);
  $('.close').onclick=dismiss;
  $('.move').onclick=()=>frame.classList.toggle('left');
  launch.hidden=!widget;frame.hidden=!!widget;
  function renderPrompts(){
    const [,,title,desc,initial]=topics[current];
    $('h1').textContent=title;
    const intro=$('.welcome>p');
    intro.textContent=desc;
    if(!current)intro.append(link({title:'contact the author on LinkedIn',url:authorProfile},'contact'),'.');
    const prompts=initial.slice();
    if(!current && context && guide.locationId(context)){
      prompts.unshift(['On this page',context.controls.length?'Why did that happen?':'What does this show?']);
      prompts.pop();
    }
    $('.prompts').replaceChildren();
    for(const [label,text,id] of prompts){
      const b=btn('',()=>ask(text,id));b.className='prompt';
      const span=el('span');span.append(el('b','',label),document.createTextNode(text));
      b.append(span);b.insertAdjacentHTML('beforeend',icon('next'));$('.prompts').append(b);
    }
  }
  function reset(i,clear=false){
    if(clear){
      pending?.abort();pending=null;last=[];previous=[];active=null;
      log.replaceChildren();input.value='';
    }
    current=i;
    log.hidden=true;$('.welcome').hidden=false;$('.resume').hidden=!log.childElementCount;
    menu(false);if(!shelf.hidden)toggleShelf(false);
    fit();note();stream.scrollTop=0;
    [...$('nav').children].forEach((x,n)=>x.setAttribute('aria-pressed',String(i===n)));
    renderPrompts();
  }
  topics.forEach(([name,caption],i)=>{
    const b=btn(caption,()=>reset(i));b.insertAdjacentHTML('afterbegin',icon(name));$('nav').append(b);
  });
  function scrollToReply(){
    const turn=log.lastElementChild;
    if(!turn||log.hidden)return;
    stream.scrollTop+=turn.getBoundingClientRect().top-stream.getBoundingClientRect().top;
  }
  $('.resume').onclick=()=>{$('.welcome').hidden=true;log.hidden=false;scrollToReply()};
  $('.new').onclick=$('.clear').onclick=()=>reset(0,true);
  function directory(){
    const s=$('.search').value.trim().toLowerCase();
    const reason=guide.conduct.check(s);
    if(reason){$('.shelf small').textContent=reason;$('.results').replaceChildren();return}
    const list=catalog.filter(r=>[r.title,r.category,r.summary,...r.keywords].join(' ').toLowerCase().includes(s));
    $('.shelf small').textContent=list.length+(list.length===1?' entry':' entries')+' · Links open the source in a new tab.';
    const cards=list.map(r=>{
      const d=el('article','doc');
      d.append(el('p','cap',r.category),link(r),el('p','',r.summary),btn('Ask about this source',()=>{
        toggleShelf(false);ask('Walk me through '+r.title+'.',r.id);
      }));return d;
    });
    $('.results').replaceChildren(...cards);
  }
  function toggleShelf(open){
    shelf.hidden=!open;
    for (const node of [$('.top'),$('.stream'),$('.bottom')]) node.inert=open;
    if(open){$('.search').value='';directory();$('.search').focus();shelf.scrollTop=0}
    else $('.browse').focus();
  }
  $('.browse').onclick=()=>toggleShelf(true);$('.shelf button').onclick=()=>toggleShelf(false);
  $('.search').oninput=directory;
  root.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    e.stopPropagation();e.preventDefault();
    if(!shelf.hidden) toggleShelf(false);
    else if(frame.classList.contains('menu-open')) {menu(false);$('.menu').focus()}
    else if(widget) dismiss();
  });
  function fit(){
    input.style.height='auto';input.style.height=Math.max(42,Math.min(118,input.scrollHeight))+'px';
    send.disabled=!!pending||!input.value.trim();
  }
  input.oninput=fit;
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();if(!send.disabled) $('.composer').requestSubmit()}};
  $('.composer').onsubmit=e=>{e.preventDefault();if(!send.disabled)ask(input.value.trim())};
  async function ask(question,source,repeat=false){
    if(pending||!question)return;
    const controller=new AbortController();pending=controller;
    const data={question,source,level:level(),last,context,history:previous,step:active?.step};
    if(repeat && active) Object.assign(data,active.data,{level:level()});
    const reason=guide.conduct.check(data.question);
    const turn=repeat?active.turn:el('article','turn');
    const local=reason?guide.conduct.decline(reason):guide.answer(data);
    const useAI=live&&!setupIssue&&!exhausted()&&!guide.useLocal(data,local);
    const reply=el('div','answer',useAI?'Consulting the collection…':'');
    const speaker=el('div','speaker flex','Hobs');
    const avatar=el('span','portrait');avatar.setAttribute('aria-hidden','true');
    if(face)avatar.append(face.cloneNode(false));
    else avatar.innerHTML=icon('book');
    speaker.prepend(avatar);
    turn.replaceChildren(speaker,reply);
    if(!reason)turn.prepend(el('div','ask',question));
    $('.welcome').hidden=true;log.hidden=false;
    if(!repeat){log.append(turn);input.value=''}
    fit();note();scrollToReply();
    let answer=local;
    if(useAI) {
      let timer=setTimeout(()=>controller.abort(),publicAI?90000:35000);
      try{
        const extra=publicAI?await publicHeaders(controller.signal):{};
        if(publicAI){
          clearTimeout(timer);
          timer=setTimeout(()=>controller.abort(),42000);
        }
        const res=await fetch(publicAI?.endpoint||'/ask',{method:'POST',
          headers:{'Content-Type':'application/json',...extra},credentials:publicAI?'omit':'same-origin',
          redirect:'error',body:JSON.stringify(data),signal:controller.signal});
        const result=await res.json().catch(()=>null);
        if(pending!==controller)return;
        if(!res.ok)throw new Error(result?.error||'unexpected');
        if(!result?.text||!Array.isArray(result.ids))throw new Error('unexpected');
        if(result.quota){
          quota=result.quota;
          if(publicAI){
            const today=browserDay();
            if(today?.id===extra['X-Hobs-Visitor']&&quota.resetAt>Date.now()){
              // A slower tab must not overwrite a newer, smaller allowance.
              const remaining=Math.min(today.usedUp?0:today.remaining??5,quota.remaining);
              quota.remaining=remaining;
              try{localStorage.setItem(visitorKey,JSON.stringify({day:today.day,id:today.id,remaining}))}catch{}
            }
          }
          note();
        }
        if(!result.local)answer=result;
      }catch(reason){
        if(pending!==controller)return;
        note(fallbackNote(controller.signal.aborted?'browser_timeout':
          reason instanceof TypeError?'connection':reason.message));
      }finally{clearTimeout(timer)}
    }
    if(pending!==controller)return;
    if(live)speaker.lastChild.textContent=answer===local?'Hobs · Local guide':'Hobs · AI-assisted';
    if(answer.redirect){
      // Keep the previous public source available for a follow-up, but never
      // echo, reuse for a level change or send this turn as later history.
      turn.querySelector('.ask')?.remove();
      reply.textContent=answer.text;
      active=null;pending=null;fit();scrollToReply();
      return;
    }
    if(!live && data.level>0 && !/^The Matrix of Error can|^Imagine a ship|^Write w|^Think of each|^A weak measurement|^For fixed candidate|^With wind/.test(answer.text)) note('Local guide · Only selected answers vary by explanation level.');
    reply.textContent=answer.text;
    if(Number.isInteger(answer.step)){
      const pieces=answer.text.split(/^(Step \d+ of \d+ · .+)$/gm);
      reply.replaceChildren(...pieces.map((part,i)=>i%2?el('strong','',part):part));
    }
    last=answer.ids.filter(id=>guide.byId.has(id)).slice(0,3);
    const refs=el('div','references');
    if(answer.contact){
      const contact=link({title:'Christopher M. Struck on LinkedIn',url:authorProfile},'ref');
      contact.insertAdjacentHTML('beforeend',icon('out'));refs.append(contact);
    }
    for(const id of last){const a=link(guide.byId.get(id),'ref');a.insertAdjacentHTML('beforeend',icon('out'));refs.append(a)}
    if(last.length)turn.append(refs);
    const follow=el('div','follow flex');
    if(last.length){
      const r=guide.byId.get(last[0]);
      const ship=last.includes('matrix') && !last.includes('star-drift') && ['matrix','paper-8','book-matrix'].includes(r.id);
      const reading={
        'paper-8':[['What do I substitute, and why?','Walk me through Paper 8, Section 2.1 step by step.'],['Show all 10 steps','Show all the steps for Paper 8, Section 2.1.']],
        'method-inputs':[['Start the walkthrough','Walk me through Paper 8, Section 2.1 step by step.'],['Show all 10 steps','Show all the steps for Paper 8, Section 2.1.']],
        'method-example':[['Why does the balance close at zero?','What are the three zeros in Paper 8, Section 2.3?']],
        'method-balance':[['How are the strengths determined?','How do I recover the strengths in Paper 8?']],
        'paper-4':[['Why does the correction start at k = 2?','Why does the Magnus correction in Paper 4 start at k = 2?']],
        'magnus':[['How does this connect to Paper 8?','How does the Magnus expansion compare with Paper 8, Section 2.1?']]
      };
      const next=answer.contact?null:ship?'star-drift':r.related.find(id=>!last.includes(id));
      const choices=answer.prompts||(!ship&&reading[r.id])||[];
      if(!choices.length && next && guide.byId.has(next)){
        const title=guide.byId.get(next).title;
        choices.push([title,title.includes('?')?title:'Tell me about '+title+'.',next]);
      }
      for(const [title,prompt,id] of choices){
        const suggestion=btn(title,()=>ask(prompt,id));
        suggestion.insertAdjacentHTML('beforeend',icon('next'));follow.append(suggestion);
      }
    }
    follow.append(btn('Browse sources',()=>toggleShelf(true)));turn.append(follow);
    active={turn,data,step:answer.step};
    previous=[...data.history,{question,ids:last}].slice(-3);
    pending=null;fit();
    scrollToReply();
  }
  select.onchange=()=>{
    if(!active||pending||log.hidden)return;
    if(!live||exhausted())ask(active.data.question,active.data.source,true);
    else note('Your next answer will use the selected level.');
  };
  if(widget){
    watchContext(document,state=>{
      context=state;
      const key=guide.locationId(context);
      const bar=$('.context');bar.hidden=!key;
      if(key) $('.context span').textContent=guide.byId.get(key)?.title||'Current page';
      bar.onclick=()=>ask(context?.controls.length?'Why did that happen?':'What does this show?');
      const mount=document.querySelector('#tour-dialog[open]')||document.body;
      if(host.parentNode!==mount)mount.append(host);
      if(log.hidden)renderPrompts();
    });
  }
  if(localDemo){
    const a=el('a','home flex','Try the chart demo');a.href='./previews/interactive-charts.html#matrix';
    a.insertAdjacentHTML('beforeend',icon('next'));$('aside').insertBefore(a,$('.home'));
  }
  reset(0);
}

mountLibrarian({"catalog":[{"id":"methods","title":"Nonlinear Calculus across the research program","category":"Research","url":"index.html#methods","keywords":["nonlinear calculus","where to start","beginner","introduction","research program","linear algebra","overview","relativity in functions","how do papers 4 8 and 13 connect"],"summary":"Christopher M. Struck studies how to recover individual interactions from observations of a system. Paper 4 develops the calculation in physical examples, Paper 8 explains how to carry it out, and Paper 13 asks which observations make recovery possible.","related":["paper-4","paper-8","paper-13"]},{"id":"preprints","title":"Fourteen mathematics preprints","category":"Research","url":"index.html#preprints-heading","keywords":["papers","all preprints","publications","topic filter","browse","bibliography","DOI","zenodo"],"summary":"The preprint collection lists all fourteen papers in numerical order. Use the topic filter to find related work, then open a paper for its summary, citation, PDF and Zenodo record.","related":["methods","network","textbook"]},{"id":"balance","title":"The fully resolved contribution matrix","category":"Research","url":"index.html#contribution-matrix","keywords":["matrix of error","fully resolved","balance","signed contributions","ship drift","identifiability","reference model","residual","forces"],"summary":"The Matrix of Error organizes departures from a reference model into signed contributions. Even when those contributions explain the whole departure, multiple combinations can fit the same reading. A measurement that weighs the contributions differently can separate them.","related":["matrix","paper-8","paper-13"]},{"id":"network","title":"Research Connections","category":"Research","url":"millennium-problems.html#research-network","keywords":["research network","paper map","node graph","paper connections","related papers","research connections"],"summary":"The Research Connections graph links the fourteen papers to four Millennium problems. Select a paper number to follow its connections across the research program.","related":["preprints","millennium","methods"]},{"id":"millennium","title":"Millennium Problems across the research program","category":"Research","url":"millennium-problems.html","keywords":["millennium problems","millennium prize","Clay","which problems"],"summary":"Struck began with a linear algebra question about recovering nonlinear contributions. Navier–Stokes and Yang–Mills became direct applications, while the work also raised a question about verifying computational results and explored the symmetry of ½.","related":["navier-stokes","yang-mills","symmetry","certification"]},{"id":"navier-stokes","title":"Navier–Stokes across Papers 4, 5, 9 and 11","category":"Research","url":"millennium-problems.html#progression-heading","keywords":["Navier Stokes","progression","regularity","guarantees","smoothness","unforced","forced","global existence","did he solve"],"summary":"Paper 4 separates vortex stretching from viscous loss, Paper 5 studies continuation under forcing, and Paper 9 examines rigidity. Paper 11 gives a shared interval of smoothness for specified families of flows. A universal guarantee for all initial conditions lies outside that result.","related":["paper-4","paper-5","paper-9","paper-11"]},{"id":"yang-mills","title":"Yang–Mills mass-gap estimate","category":"Research","url":"millennium-problems.html#yang-mills","keywords":["Yang Mills mass gap","mass estimate","M_i","5.79","lower bound","quantum color field","reading order","vacuum"],"summary":"At an assumed spacing of one femtometer per link, Paper 12 strengthens the lower endpoint of the proposed mass estimate from Paper 10’s 5.75 to approximately 5.79 GeV/c². Start with F9 in Modern Mathematics for the spectral question, then read Papers 10 and 12 for the estimate and refinement.","related":["textbook","paper-10","paper-12","grid"]},{"id":"symmetry","title":"Why one-half matters","category":"Research","url":"millennium-problems.html#riemann-heading","keywords":["half","one half","one-half","½","1/2","0.5","Riemann","Riemann hypothesis","critical line","exchange symmetry","convergence"],"summary":"Exchanging two outcomes sends a probability p to 1 − p. Only ½ remains fixed. Papers 1–3 use that symmetry to connect binary records, measure and quantum measurement, with the Riemann critical line as a related example of reflection symmetry.","related":["paper-1","paper-2","paper-3"]},{"id":"certification","title":"Computing and checking a guarantee","category":"Research","url":"millennium-problems.html#program-heading","keywords":["P versus NP","P vs NP","P NP","computational complexity","certificate","verification"],"summary":"Struck asks what evidence would let someone efficiently check a guarantee for an entire family of flows. This connects the work to P versus NP through a research question about certificates.","related":["paper-11","navier-stokes"]},{"id":"paper-1","title":"Paper 1 · The Bare Binary Biconditional","category":"Paper","url":"papers/01-bare-binary-biconditional/index.html","keywords":["paper 1","preprint 1","binary law","fair records","binary symmetry","Lebesgue measure","envariance","half probability","10.5281/zenodo.21705119"],"summary":"Paper 1 connects equal odds under exchange of two labels to continuum integration. Repeated independent fair choices, read as the binary digits of a number between zero and one, give the uniform length measure on that interval.","related":["symmetry","paper-2","detection"]},{"id":"paper-2","title":"Paper 2 · Binary measure and spectral statistics","category":"Paper","url":"papers/02-binary-measure-and-spectral-statistics/index.html","keywords":["paper 2","preprint 2","arithmetic half frequency","spectral statistics","dyadic","zeta zeros","sign records","arithmetic","10.5281/zenodo.22165136"],"summary":"Paper 2 examines how finite records can differ from the probability law that generates them. It compares binary coding, deterministic arithmetic records and zeta-zero statistics.","related":["paper-1","detection","prime-race"]},{"id":"paper-3","title":"Paper 3 · Definite outcomes at infinity","category":"Paper","url":"papers/03-definite-outcomes-at-infinity/index.html","keywords":["paper 3","preprint 3","quantum convergence conjecture","quantum behavior","QND","nondemolition","collapse","definite outcomes","repeated measurement","10.5281/zenodo.22165280"],"summary":"Paper 3 asks when a growing record of measurements can identify one hidden alternative. In the classical model the alternatives must predict distinguishable readings. The paper also studies repeated quantum nondemolition measurements and proposes the Quantum Convergence Conjecture.","related":["paper-1","paper-2","detection"]},{"id":"paper-4","title":"Paper 4 · Nonlinear Calculus and 3D Navier–Stokes","category":"Paper","url":"papers/04-nonlinear-calculus-and-navier-stokes/index.html","keywords":["paper 4","preprint 4","Navier Stokes","Matrix of Error","omni dimensional equilibrium","cross system","vortex stretching","viscous loss","Mercury precession","Burgers","10.5281/zenodo.22432312"],"summary":"Paper 4 develops the Matrix of Error as a way to separate mechanisms behind a measured change. One matrix or several Matrices of Error can represent contributions left out of a simpler reference model. Weighted integrals recover a relativistic correction in a simulated Mercury orbit and distinguish vortex stretching from viscous loss in three-dimensional flow.","related":["paper-8","mercury","flow"]},{"id":"magnus","title":"Paper 4 · Section 1.1.1 · The Magnus expansion (p. 4)","category":"Paper section","url":"papers/04-nonlinear-calculus-and-navier-stokes/nonlinear-calculus-and-navier-stokes.pdf#page=4","keywords":["Magnus expansion","section 1.1.1","matrix integration","commutator","order matters","k = 2","reference exponent"],"summary":"The Magnus expansion starts at k = 1. Paper 4 uses that first integral as the reference. It adds up the matrices but loses the order in which they acted. With two matrices we can finally compare AB with BA. That’s why the correction to the exponent starts at k = 2. Here k counts factors of the matrix, independently of the number of dimensions.","related":["paper-4","method-inputs","paper-8"]},{"id":"paper-5","title":"Paper 5 · Two-component continuation control","category":"Paper","url":"papers/05-navier-stokes-continuation/index.html","keywords":["paper 5","preprint 5","Navier Stokes","two component vorticity","continuation criterion","smooth forcing","breakdown","Chae Choe","10.5281/zenodo.22680119"],"summary":"Paper 5 extends a continuation estimate based on two vorticity components to smoothly forced flow. In the reported forced breakdown, the accumulated control must diverge. Exceeding a particular finite budget alone does not demonstrate a breakdown.","related":["paper-4","paper-11","flow"]},{"id":"paper-6","title":"Paper 6 · Gravitational density and stress","category":"Paper","url":"papers/06-gravitational-density/index.html","keywords":["paper 6","preprint 6","mimetic matter","vacuum stress","gravity","density","light travel time","massive states","10.5281/zenodo.22682488"],"summary":"Paper 6 derives conditions under which two descriptions of matter produce the same stress tensor. It traces a change in density through spacetime geometry to a light-travel delay and asks which physical sources a measurement can distinguish.","related":["paper-7","attraction","yang-mills"]},{"id":"paper-7","title":"Paper 7 · Extended Relativity","category":"Paper","url":"papers/07-extended-relativity/index.html","keywords":["paper 7","preprint 7","relativity in functions","space and time","spacetime geometry","light travel delay","gravity","speed of light","motivation","10.5281/zenodo.22682490"],"summary":"Paper 7 explains the interpretation of relativity behind Struck’s Nonlinear Calculus. A gravitational light-travel delay illustrates how spacetime geometry can change a measured travel time while the local speed of light stays the same.","related":["paper-6","mercury","paper-13"]},{"id":"paper-8","title":"Paper 8 · Nonlinear Calculus in Practice","category":"Paper","url":"papers/08-nonlinear-calculus-in-practice/index.html","keywords":["paper 8","preprint 8","methods bridge","which paper should I read first","where to start","teaching AI","AI assistants","integration by parts","weak form","signed integration","weighted measurements","Matrix of Error","Burgers","10.5281/zenodo.23343429"],"summary":"Paper 8 shows how to measure physical contributions separately and estimate their strengths together. Chris originally wrote it to teach AI assistants how to apply the method and to work through calculations with them. More detailed explanations appear throughout the paper. Section 2.1 sets out what the physical law supplies, what you choose and how each term becomes a measurement.","related":["method-inputs","method-example","matrix","paper-14","paper-4","paper-9"]},{"id":"method-inputs","title":"Paper 8 · Section 2.1 · Inputs, boundaries, and outputs (p. 2)","category":"Paper section","url":"papers/08-nonlinear-calculus-in-practice/nonlinear-calculus-in-practice.pdf#page=2","keywords":["section 2.1","inputs boundaries and outputs","shorthand","notation","test function","boundary terms","space-time cell"],"summary":"Read ∂ₜq = ∑ⱼ ξⱼ Fⱼ(q) as “several effects add up to the rate of change we observe.” Here q is what you measure, Fⱼ is one possible effect, and ξⱼ gives its strength and sign.\n\nChoose one region of space and time, K, and one weighting function, φ. Apply both to every term. You get one measured change and one entry per proposed effect at unit strength. Repeat across windows to estimate the strengths together.","related":["method-example","paper-8","book-weak"]},{"id":"method-example","title":"Paper 8 · Section 2.2 · Worked Burgers example (p. 3)","category":"Paper section","url":"papers/08-nonlinear-calculus-in-practice/nonlinear-calculus-in-practice.pdf#page=3","keywords":["section 2.2","compute every column","Burgers hand calculation","steepening and diffusion"],"summary":"In the hand example, the first window gives 2 for steepening and 4 for diffusion at unit strength. The two windows together give coefficients −1 and 0.05. Apply those strengths to the first row and you get 2 × (−1) + 4 × 0.05 = −1.8. The separate columns show that diffusion offset 0.2 of the steepening.","related":["method-balance","method-inputs","paper-8"]},{"id":"method-balance","title":"Paper 8 · Section 2.3 · The matrix and its three zeros (p. 4)","category":"Paper section","url":"papers/08-nonlinear-calculus-in-practice/nonlinear-calculus-in-practice.pdf#page=4","keywords":["section 2.3","three zeros","zero residual","signed balance","cancellation","correction columns"],"summary":"Take the same row, −1.8 = −2 + 0.2. Move both contributions to the left and you get −1.8 + 2 − 0.2 = 0. No second integration is needed. The zero says the effects account for the measured change. Diffusion still contributed +0.2.\n\nSection 2.3 distinguishes three cases. Each selected correction can vanish, several corrections can cancel, or the entire equation can balance.","related":["method-example","paper-8","matrix"]},{"id":"paper-9","title":"Paper 9 · Rigidity and multibody dynamics","category":"Paper","url":"papers/09-rigidity-and-multibody-dynamics/index.html","keywords":["paper 9","preprint 9","solid deformation","rigidity","physical balance","five body gravity","robotics","Lebesgue","quadrupole","mass recovery","10.5281/zenodo.23671648"],"summary":"Paper 9 tests how representing a body’s shape affects estimates of its mass and predictions of forces and torques. Section 8 compares the fits in five-body gravity and robotics, including a case where fitting the training motion more closely worsened predictions for another motion.","related":["five-body","robotics","paper-8"]},{"id":"paper-10","title":"Paper 10 · Estimating the Yang–Mills mass gap","category":"Paper","url":"papers/10-yang-mills-mass-gap/index.html","keywords":["paper 10","preprint 10","quantum color field","mass gap","initial estimate","Hamiltonian","signed integration","SU(2)","excitation energy","10.5281/zenodo.24791558"],"summary":"Paper 10 uses signed integration to recover excitation energies on small patches and a Hamiltonian argument to bound the least energy above the vacuum. Taking one femtometer per lattice link gives the original lower-end estimate of 5.75 GeV/c², later strengthened in Paper 12.","related":["paper-12","calculations","yang-mills"]},{"id":"paper-11","title":"Paper 11 · Certifying families of Navier–Stokes flows","category":"Paper","url":"papers/11-navier-stokes-flow-families/index.html","keywords":["paper 11","preprint 11","three wave","finite window","family guarantees","vorticity","logarithmic growth","smoothness","initial data","10.5281/zenodo.25643356"],"summary":"Paper 11 certifies a common interval of smoothness from initial data for specified families of unforced periodic flows. An interacting three-wave example passes the finite-window test where an all-time test is inconclusive. The paper also derives a logarithmic lower bound on accumulated control at finite-time breakdown.","related":["paper-5","flow","certification"]},{"id":"paper-12","title":"Paper 12 · Yang–Mills spatial refinement","category":"Paper","url":"papers/12-yang-mills-spatial-refinement/index.html","keywords":["paper 12","preprint 12","mass gap","Yang Mills","strengthened estimate","5.79","SU(2)","grid refinement","spatial lattice","string tension","continuum","10.5281/zenodo.25643468"],"summary":"Paper 12 strengthens the proposed lower-end mass estimate to about 5.79 GeV/c² at squared bare coupling 20 and one femtometer per link. The interacting-field study compares successive lattice refinements, while the electric-only example shows why tracking a single loop can miss a cheaper excitation.","related":["paper-10","grid","yang-mills"]},{"id":"paper-13","title":"Paper 13 · An Introduction to Function Theory","category":"Paper","url":"papers/13-function-theory/index.html","keywords":["paper 13","preprint 13","Function Theory","dimensions","representation","hidden interactions","winding","circle","information recovery","radial push","observability","10.5281/zenodo.25648015"],"summary":"Paper 13 asks what a representation preserves and which extra observation could recover missing information. Identical circular motion can reveal winding while concealing the strength of attraction back to the circle. A radial push makes the difference observable.","related":["attraction","paper-14","matrix","paper-7"]},{"id":"paper-14","title":"Paper 14 · An Expansion of Function Theory: The Conditions for Information Recovery","category":"Paper","url":"papers/14-information-recovery/index.html","keywords":["paper 14","preprint 14","expansion of function theory","conditions for information recovery","where to measure","cross-sectional area","volume estimation","worst-case error","three radii","unknown equilibrium","return strength","measurement weights","signed contributions","10.5281/zenodo.25891465"],"summary":"Paper 14 (January 1, 2027) extends Paper 13’s circle model. In this model, three exact radius readings at equal time intervals during the return from a displacement reveal both the unknown equilibrium radius and the strength of the return. Building on Paper 8, Struck shows how to weight existing measurements to recover a chosen combination of signed contributions with the smallest worst-case error.","related":["paper-13","paper-8","attraction"]},{"id":"interactive","title":"Interactive Charts","category":"Interactive chart","url":"interactive-charts.html","keywords":["interactive charts","experiments","demonstrations","hands on","visualization","visual examples"],"summary":"The eight experiments let visitors change a measurement, a model or a physical condition and inspect what happens. The ship drift example separates two forces. Geometry shows where to measure a solid to estimate its volume.","related":["geometry","matrix","mercury","flow"]},{"id":"geometry","title":"Geometry · Where should we take the next measurement?","category":"Interactive chart","url":"interactive-charts.html#geometry","keywords":["geometry to calculus","chart 8","two thirds","cross section","cut height","estimate volume","measurement uncertainty","optimal placement"],"summary":"In Paper 14’s 12 cm solid, the base area is known exactly and the area changes by at most 0.5 cm² per centimeter. One exact cut at 8 cm minimizes the worst-case volume error at 12 cm³. With a possible error of 1.5 cm², the best cut moves to 9 cm. Two exact cuts at 4.8 and 9.6 cm reduce the bound to 7.2 cm³.","related":["paper-14","space-salvage","matrix"]},{"id":"mercury","title":"Mercury’s shifting perihelion","category":"Interactive chart","url":"interactive-charts.html#mercury","keywords":["Mercury orbit","precession","perihelion","ellipse","nearest point","relativistic orbit"],"summary":"Follow the closest point on Mercury’s orbit. The distance can repeat even as the direction to that point changes, so a distance record alone can conceal precession.","related":["paper-4","paper-7","gold-rush"]},{"id":"detection","title":"One object and four detection sites","category":"Interactive chart","url":"interactive-charts.html#detection","keywords":["detection","four possible outcomes","one trial","quantum probability","random trials","equal probability"],"summary":"The four paths represent possible detections of one object. Each site has probability ¼, and each trial adds one mark to exactly one site. Short runs can give unequal counts even with equal odds.","related":["paper-1","paper-3","dead-reckoning"]},{"id":"attraction","title":"Which circle pulls back?","category":"Interactive chart","url":"interactive-charts.html#attraction","keywords":["circle","identical orbits","radial push","restoring force","return strength","attraction","perturbation"],"summary":"Both systems follow the same path on the unit circle. Push the lights away from that path and watch the radius. A return toward one reveals the restoring interaction that the original circular motion concealed.","related":["paper-13","hidden-attraction"]},{"id":"flow","title":"Stretching, viscosity and the time window","category":"Interactive chart","url":"interactive-charts.html#flow","keywords":["rotation","enstrophy","viscosity","vortex stretching","fluid simulation","time window","smooth flow","budget"],"summary":"Enstrophy measures the fluid’s squared rotation. Stretching can increase it while viscosity removes it, and their signed balance gives the current rate of change. The time-window view compares accumulated control for two flows that both stay smooth.","related":["paper-5","paper-11","escape-the-vortex"]},{"id":"grid","title":"Which loop costs the least?","category":"Interactive chart","url":"interactive-charts.html#grid","keywords":["grid refinement","flux loop","lower energy","Yang Mills","lattice","electric only","cost per link"],"summary":"Hold the physical size of the square fixed and refine the electric-only grid. More links can preserve the original loop’s energy while a smaller loop becomes cheaper. Paper 12 separately treats the interacting field.","related":["paper-10","paper-12","flux-runner"]},{"id":"matrix","title":"Matrix of Error · Wind and pull","category":"Interactive chart","url":"interactive-charts.html#matrix","keywords":["Matrix of Error","second measurement","second reading","wind and pull","ship drift","which force","independent readings","separate forces","scan"],"summary":"The first reading gives wind + pull = 4. Doubling it repeats the same information, while reversing the pull gives wind − pull = −2. Together the independent readings identify one unit of wind and three of pull.","related":["paper-8","star-drift","balance"]},{"id":"five-body","title":"Five-body gravity · Recovering the masses","category":"Interactive chart","url":"interactive-charts.html#five-body","keywords":["gravity","five body","point centers","quadrupole","mass error","mass fit","full volumes","orientation"],"summary":"In Paper 9’s controlled five-body gravity example, treating blocks as points led to a largest mass error of 3.205%. Accounting for shape and orientation reduced it to 0.236%, and the full-volume model recovered the masses within numerical resolution.","related":["paper-9","robotics","space-salvage"]},{"id":"robotics","title":"Robotics · Five-link mechanical balance","category":"Interactive chart","url":"interactive-charts.html#robotics","keywords":["robotics","five link mechanism","robot arm","new motion","torque","overfitting","mechanical balance","robotics starting point"],"summary":"Try the five-link robotics experiment and switch from the training motion to a new motion. Refitting point masses improved the training fit but raised the new-motion balance error by 14.8% relative to the same model with known masses. Paper 9 gives the full comparison.","related":["paper-9","five-body","space-salvage"]},{"id":"arcade","title":"Math Arcade","category":"Math Arcade","url":"math-arcade/index.html","keywords":["arcade games","all games","twelve games","play","where to start","list games","math games"],"summary":"The Math Arcade has twelve browser games. Try Star Drift for recovering forces, Gold Rush for orbital motion or Space Salvage for identifying a body’s mass and shape.","related":["star-drift","gold-rush","space-salvage"]},{"id":"dead-reckoning","title":"Dead Reckoning","category":"Math Arcade","url":"math-arcade/dead-reckoning/index.html","keywords":["sentry","half turn","drone","blind spot","radar","ghost","how to play dead reckoning"],"summary":"A rotating sentry can look the same in either direction if only half-turn flashes are visible. Trigger a muzzle flash or sword flare between flashes and read the sweep from gold to blue to reveal its direction.","related":["detection","paper-13"]},{"id":"place-kick","title":"Place Kick","category":"Math Arcade","url":"math-arcade/place-kick/index.html","keywords":["kick lab","place kick","mystery roll","ball speed","linear drag","exponential","soccer"],"summary":"Set the power of the kick and compare how the ball slows under linear and exponential roll models. Two rolls can cover the same total distance yet have different speeds along the way.","related":["paper-13","keeper-lab"]},{"id":"gold-rush","title":"Gold Rush","category":"Math Arcade","url":"math-arcade/wandering-planet/index.html","keywords":["wandering planet","gold rush","asteroid","precession","tether","orbit intercept","aim"],"summary":"Compare the previous dashed orbit with the asteroid’s current trail. Its closest point turns, so adjust the aim to meet the asteroid and fire the tether in the green band.","related":["mercury","paper-4"]},{"id":"hidden-attraction","title":"Hidden Attraction","category":"Math Arcade","url":"math-arcade/hidden-attraction/index.html","keywords":["ghost hunt","hidden attraction","rings","pulse","restoring","push","how to play"],"summary":"Send a pulse to disturb the lights, then pick the ring whose light gets pulled back. Observing the undisturbed circles alone gives no way to identify that hidden attraction.","related":["attraction","paper-13"]},{"id":"clockwork","title":"Clockwork","category":"Math Arcade","url":"math-arcade/clockwork/index.html","keywords":["clockwork","gold clock","wheels","turns","wind up","sum","drive","gears","bridge locks"],"summary":"Set the two wheels and wind them to match the gold clock’s turn count. Sum adds the angles, while Drive repeats the right wheel’s count for each turn of the left wheel. Watch the motion because a whole turn ends at the starting position.","related":["paper-13","mercury"]},{"id":"escape-the-vortex","title":"Escape the Vortex","category":"Math Arcade","url":"math-arcade/escape-the-vortex/index.html","keywords":["escape the vortex","swirls","whirlpool","boost","calm window","calm time","treasure"],"summary":"Steer around the swirls and use boost when extra speed is worth the loss of steering time. The calm timer represents a finite guarantee in a toy current model. You can still finish after that guarantee expires.","related":["flow","paper-11","tidal-shift"]},{"id":"keeper-lab","title":"Keeper Lab","category":"Math Arcade","url":"math-arcade/penalty-shootout/index.html","keywords":["penalty shootout","soccer keeper","goalkeeper","dive","shot map","shot forecast"],"summary":"Read the violet bar as the range of possible shot locations. Waiting can narrow that range but leaves less time for a dive, especially toward a corner. Choose left, center or right before the ball arrives.","related":["place-kick"]},{"id":"star-drift","title":"Star Drift","category":"Math Arcade","url":"math-arcade/star-drift/index.html","keywords":["star drift","wind and pull","scan","steering","gates","echo","gold line","pink trail","how to play star drift"],"summary":"Choose a scan where wind and pull have a different ratio. A scaled copy of the first reading leaves the forces ambiguous. Tune the dials until the pink drift disappears along the route, including the stretches between gates.","related":["matrix","paper-8","paper-13"]},{"id":"prime-race","title":"Prime Race","category":"Math Arcade","url":"math-arcade/prime-race/index.html","keywords":["prime race","prime numbers","modulo four","remainder","Liouville","Mobius","Möbius","red blue","residue"],"summary":"On the prime track, divide the next odd prime by four. A remainder of one scores for Blue and three scores for Red. The actual counts advance even when the player misses, so a replay can explore changing leads.","related":["paper-2"]},{"id":"flux-runner","title":"Flux Runner","category":"Math Arcade","url":"math-arcade/flux-runner/index.html","keywords":["flux runner","grid","electric circuit","loop","tile","wires","split board","power"],"summary":"Flip tiles to make a closed loop through the required contacts. Neighboring tiles toggle their shared wire twice and cancel it. After a win, split the grid and look for a smaller circuit inside the original one.","related":["grid","paper-12"]},{"id":"space-salvage","title":"Space Salvage","category":"Math Arcade","url":"math-arcade/space-salvage/index.html","keywords":["space salvage","cargo","tug","mass","dot twins elbow","hook","balance point","quarter turn"],"summary":"Adjust the mass to align the tug’s hook with the marker and turn the cargo before lifting. If a single central mass matches only one view, try representing the cargo by separate weights and check another orientation.","related":["five-body","robotics","paper-9"]},{"id":"tidal-shift","title":"Tidal Shift","category":"Math Arcade","url":"math-arcade/tidal-shift/index.html","keywords":["tidal shift","wave strength","coast","side current","surf","rings","replay","cancellation"],"summary":"Set the wave height before reaching each ring and use Replay to compare the pushes along the way. A zero net change may mean two equal and opposite pushes canceled.","related":["flow","paper-8"]},{"id":"about","title":"About Christopher M. Struck","category":"Portfolio","url":"about.html","keywords":["Chris Struck","Christopher M Struck","C M Struck","who is Chris","biography","author","software developer","independent researcher"],"summary":"Christopher M. Struck is an independent mathematics researcher and software developer. He studies which interactions a model can recover from observations and how well those relationships predict behavior under changing conditions.","related":["world-modeling","background","timeline"]},{"id":"background","title":"Professional background and education","category":"Portfolio","url":"about.html","keywords":["professional experience","professional background","educational background","education and experience","previous employers","where has he worked","work history","education history","undergraduate degree","graduate degrees","university","business school","career","education","qualifications","skills","employment","jobs","resume","interview","finance","Mizuho","Morgan Stanley","GoldenTree","Ernst Young","2Novas","Michigan","degrees"],"summary":"Struck’s professional background includes accounting and reporting at Mizuho Americas, product risk at Morgan Stanley Wealth Management, due diligence at GoldenTree, financial services assurance at Ernst & Young and machine learning at 2Novas. He holds master’s degrees in applied data science and accounting from the University of Michigan and a BBA in accounting and finance from the University of Wisconsin–Milwaukee.","related":["case-studies","world-modeling","coding"]},{"id":"coding","title":"Coding and modeling examples","category":"Portfolio","url":"about.html#world-modeling","keywords":["coding and modeling work","code samples","programming","Python","software engineering","data science skills","technical portfolio","interview","models","Jupyter","machine learning experience"],"summary":"For a reproducible example of Struck’s Python work, the Paper 10 companion calculations use the standard library to reproduce lattice energy bounds. The forecasting dashboards and companion notebooks show how he evaluated models on common dates, including where simpler benchmarks won.","related":["calculations","futures-notebook","returns-notebook"]},{"id":"world-modeling","title":"World Modeling & Physics AI","category":"Portfolio","url":"about.html#world-modeling","keywords":["world modeling","physics AI","scientific AI","physical simulation","world models","artificial intelligence","physical interactions","computational physics","what can a model recover"],"summary":"Struck’s world modeling work asks which forces and constraints a model must preserve to predict a changed situation. In the five-body study, a model can fit observed motion while misidentifying masses, so a second motion helps test what the fit captured.","related":["robotics","paper-9","paper-13"]},{"id":"game-development","title":"Game development and real-time simulation","category":"Portfolio","url":"about.html#game-development","keywords":["video games","game development","CPU","GPU","real time simulation","3D tactical RPG","FPS","interactive software"],"summary":"Struck’s game development work includes a tactical RPG, an FPS campaign and twelve browser games. He studies how the demands of simulating interactions and rendering a scene can change independently as objects or the viewpoint move.","related":["arcade","world-modeling"]},{"id":"timeline","title":"Research development timeline","category":"Portfolio","url":"about.html#research-timeline-heading","keywords":["research history","when","2019","2026","2029","AI assistance","preparation","tutoring","origins","relativity in functions"],"summary":"Struck dates the Relativity in Functions concept to 2019. Following mathematics and physics coursework, graduate study and tutoring, AI-assisted testing helped him publish thirteen preprints in 2026, ahead of his original 2029 research timeline.","related":["paper-7","paper-13","background"]},{"id":"companion","title":"Companion Work","category":"Companion Work","url":"companion-work.html","keywords":["companion work","support materials","dashboards","supplements","case studies","projects"],"summary":"Companion Work brings together two ARIMA forecasting studies and their notebooks, Modern Mathematics, the Paper 10 calculation package and four applied case studies.","related":["textbook","calculations","case-studies"]},{"id":"textbook","title":"Modern Mathematics · Volume 1","category":"Companion Work","url":"Modern_Mathematics_v5.pdf","keywords":["textbook","modern mathematics","volume 1","volume one","book","free resource","F9","v5","PDF"],"summary":"Modern Mathematics, Volume 1 is a free textbook drawing on work by many authors. It credits the sources and identifies material developed for the textbook, including worked applications of Nonlinear Calculus. F9 introduces the energy gap between the vacuum and the first excitation.","related":["paper-8","yang-mills"]},{"id":"calculations","title":"Paper 10 companion calculations","category":"Companion Work","url":"https://github.com/StruckChris/chrisstruck/tree/main/papers/10-yang-mills-mass-gap/calculations","keywords":["companion calculations","paper 10 code","mass gap code","code for the mass gap estimate","Python","reproduce","reproducibility","simulation","lattice bounds","source code","calculation package"],"summary":"The Paper 10 package contains Python code, input tables and instructions for reproducing the lattice bounds, recovery of excitation energies on small patches and a short-time matter comparison. The calculations use the Python standard library.","related":["paper-10","yang-mills","coding"]},{"id":"case-studies","title":"Case Studies in Other Methods","category":"Companion Work","url":"companion-work.html#case-studies","keywords":["case studies","financial modeling portfolio","financial models","valuation","credit analysis","professional projects","investment research"],"summary":"The case studies cover Microsoft’s bid for Activision Blizzard, credit risk at LGI Homes, bank valuations before the 2023 crisis and the electricity potential of yard waste. Each has a web edition and a PDF.","related":["activision","lgi-homes","banking-crisis","clean-energy"]},{"id":"activision","title":"Microsoft’s acquisition of Activision Blizzard","category":"Case study","url":"case-studies/activision-valuation/index.html","keywords":["Microsoft","Activision Blizzard","acquisition valuation","equity valuation","DCF","cash flow","Game Pass","Call of Duty","Black Ops","investment research","financial modeling"],"summary":"Struck’s research draft asks whether Microsoft could justify paying $95 a share. Activision’s cash flow forecast supported the price even though peer valuations were lower. The study then tests how much depended on sustaining cash flow through future game releases and subscriptions.","related":["case-studies","lgi-homes"]},{"id":"lgi-homes","title":"Credit research · LGI Homes","category":"Case study","url":"case-studies/homebuilder/index.html","keywords":["LGI Homes","homebuilder","credit research","Florida","debt service","statistical testing","housing market","investment research","financial modeling"],"summary":"Struck’s LGI Homes study relates a $36.9 million swing in Florida pretax results to the cost of servicing the homebuilder’s debt. It traces the sales decline to fewer closings per community and examines how inventory spending affected cash generation.","related":["case-studies","banking-crisis"]},{"id":"banking-crisis","title":"The 2023 banking crisis","category":"Case study","url":"case-studies/banking-crisis/index.html","keywords":["2023 banking crisis","balance sheets","Credit Suisse","SVB","Silicon Valley Bank","Signature","First Republic","leverage","book equity","deposits","bank runs"],"summary":"Struck compares Credit Suisse with Silicon Valley Bank, Signature Bank and First Republic. Their valuations differed sharply before 2023, and the study examines what book equity missed about leverage and exposure to deposit withdrawals.","related":["case-studies","background"]},{"id":"clean-energy","title":"Clean energy · Yard waste versus coal","category":"Case study","url":"case-studies/clean-energy/index.html","keywords":["clean energy","yard waste","biogas","coal","methane","Minneapolis","energy model","electricity"],"summary":"In Struck’s model, converting all U.S. yard trimmings to fuel would replace only 0.42% of 2020 coal-fired electricity. A Minneapolis collection example examines how much methane a group of 100,000 households could supply.","related":["case-studies"]},{"id":"tour","title":"Math on Tour","category":"Math on Tour","url":"math-on-tour.html","keywords":["math on tour","tour 2027","conference dates","conference slides","conference schedule","conference posters","speaker","talks","presentations","conference materials","slides","city map"],"summary":"Choose a city emblem on the Math on Tour map to see its conference details, posted materials and related research. Iowa City includes a five-slide Nonlinear Calculus presentation.","related":["iowa","network"]},{"id":"iowa","title":"Iowa City · APS Prairie Section talk","category":"Math on Tour","url":"math-on-tour.html#iowa-city","keywords":["Iowa City talk","Iowa slides","APS Prairie Section","presentation materials","talk notes","speaker notes","speech","transcript","slide deck"],"summary":"Select Iowa City on the Math on Tour map to open the five slides from Struck’s APS Prairie Section talk. The presentation moves from Mercury’s orbit to the physical balance in fluid flow and the conditions for smooth continuation. The site lists the talk notes as forthcoming.","related":["iowa-1","iowa-3","paper-4"]},{"id":"iowa-1","title":"Iowa City · Slide 1 · Nonlinear Calculus","category":"Math on Tour","url":"assets/math-on-tour/iowa-city-slide-1.png","keywords":["first slide","slide 1","slide one","Iowa Mercury","43 arcseconds"],"summary":"The opening Iowa City slide illustrates how the Matrix of Error retains contributions omitted by a simplified model. The simulated Mercury calculation recovers about 43 arcseconds of precession per century after scaling.","related":["iowa","mercury","paper-4"]},{"id":"iowa-2","title":"Iowa City · Slide 2 · Across dimensions","category":"Math on Tour","url":"assets/math-on-tour/iowa-city-slide-2.png","keywords":["second slide","slide 2","slide two","Iowa across dimensions","Burgers"],"summary":"Slide 2 compares steepening and smoothing in one-dimensional Burgers flow with transport and diffusion in planar flow. Moving to three-dimensional Navier–Stokes introduces vortex stretching.","related":["iowa","paper-4","iowa-3","flow"]},{"id":"iowa-3","title":"Iowa City · Slide 3 · Physical balance","category":"Math on Tour","url":"assets/math-on-tour/iowa-city-slide-3.png","keywords":["third slide","slide 3","slide three","Iowa enstrophy balance","five terms","cross coordinate stretching","physical balance","+60","-10"],"summary":"Slide 3 separates three stretching contributions and two viscous contributions to the rate of change of enstrophy. Cross-coordinate stretching was the largest positive term at peak net growth in all three nonzero cases. In the unforced example the net rate starts near +60 and later reaches −10 in simulation units.","related":["iowa","paper-4","flow"]},{"id":"iowa-4","title":"Iowa City · Slide 4 · Continuation control","category":"Math on Tour","url":"assets/math-on-tour/iowa-city-slide-4.png","keywords":["fourth slide","slide 4","slide four","Iowa continuation criterion","enstrophy envelope"],"summary":"The fourth slide explains a conditional guarantee. If the accumulated control Jχ stays finite through the endpoint, the enstrophy envelope stays controlled there. The slide distinguishes the unforced diagnostic from a separate forced family.","related":["iowa","paper-5","flow"]},{"id":"iowa-5","title":"Iowa City · Slide 5 · Further applications","category":"Math on Tour","url":"assets/math-on-tour/iowa-city-slide-5.png","keywords":["last slide","fifth slide","slide 5","slide five","Iowa further applications","reusable calculation"],"summary":"The final Iowa slide returns to the reusable calculation. Specify the system, integrate its physical terms with their signs, assemble the matrix and compare the resulting balance with the modeled behavior.","related":["iowa","paper-8","paper-9"]},{"id":"new-orleans","title":"New Orleans · AAPT","category":"Math on Tour","url":"math-on-tour.html#new-orleans","keywords":["New Orleans","Louisiana","AAPT","poster","presenter"],"summary":"The tour lists Struck as a presenter at AAPT in New Orleans. The city’s research link highlights Paper 8, and presentation materials are listed as forthcoming.","related":["tour","paper-8"]},{"id":"singapore","title":"Singapore · QIP","category":"Math on Tour","url":"math-on-tour.html#singapore","keywords":["Singapore","QIP","quantum information","conference presentation"],"summary":"The Singapore QIP stop lists Struck as a presenter on quantum information. Its research connection leads to Paper 3 on repeated measurement and definite outcomes. Presentation materials are listed as forthcoming.","related":["tour","paper-3"]},{"id":"atlanta","title":"Atlanta · APS Global Physics Summit","category":"Math on Tour","url":"math-on-tour.html#atlanta","keywords":["Atlanta","Georgia","APS Global Physics Summit","April","speaker and presenter","quantum behavior"],"summary":"The April Atlanta stop lists Struck as both speaker and presenter on Nonlinear Calculus and quantum behavior. The tour links to Paper 8 and lists the presentation materials as forthcoming.","related":["tour","paper-8"]},{"id":"amsterdam","title":"Amsterdam · ICIAM","category":"Math on Tour","url":"math-on-tour.html#amsterdam","keywords":["Amsterdam","Netherlands","ICIAM","applied mathematics","conference poster"],"summary":"The Amsterdam ICIAM stop lists Struck as an applied mathematics presenter. The tour links to Paper 8 and lists the presentation materials as forthcoming.","related":["tour","paper-8"]},{"id":"futures","title":"Futures Forecasting · ARIMA Part One","category":"Forecasting","url":"futures-forecasting.html#findings","keywords":["futures forecasting","ARIMA part one","ARIMA 1","PCA + ARIMA","forecasting dashboard","five markets","what worked","price accuracy","forecast results","forecast comparisons","best forecast","carry forward","weak form integration"],"summary":"On 250 issue dates in 2023, the 90-session MA(1) forecast with weak-form integration beat carry-forward at 30, 60 and 90 calendar days. Carry-forward won at the next session. Excluding January issues reversed all three advantages, and these dates had already been examined.","related":["futures-stage-7","futures-history","futures-notebook"]},{"id":"futures-history","title":"Futures · Comparison of Stages 1–6","category":"Forecasting","url":"futures-forecasting.html#matched","keywords":["1 of 24","7 of 24","historical","matched dates","2020–2022","representative","stages 1 to 6","why stage 7 separate"],"summary":"On matching dates in 2020–2022, corrections improved their own reference in 7 of 24 representative stage-by-horizon comparisons. Only the corrected Stage 6 configuration at 30 days beat carry-forward. Stage 7 used a different set of dates in 2023.","related":["futures-stage-6","futures-stage-7"]},{"id":"futures-data","title":"Futures · Markets and scoring","category":"Forecasting","url":"futures-forecasting.html#evidence","keywords":["five futures","what markets","price data","settlements","VIX","WTI","gasoline","RBOB","heating oil","Henry Hub","MAPE","metric","issue dates"],"summary":"The five series are 60-day interpolated VIX futures, WTI crude, Henry Hub natural gas, RBOB gasoline and New York Harbor heating oil. Mean absolute percentage error weights the markets equally. A positive gain means a reduction in price error versus carrying forward the latest settlement.","related":["futures","futures-history"]},{"id":"futures-diagnostics","title":"Futures · Machine learning diagnostics","category":"Forecasting","url":"futures-forecasting.html#diagnostics","keywords":["machine learning","PCA","K-means","logistic regression","classification","data science","loss probability","risk","clustering","Brier","diagnostics"],"summary":"Struck used PCA, K-means and logistic regression to study issued forecasts. The cluster with the largest median reference move lost to carry-forward in 79.6% of cases. In 2022, logistic regression improved the loss-probability Brier score from 0.1722 to 0.1669 while classification accuracy stayed at 74.9%.","related":["futures-notebook","futures-stage-6","coding"]},{"id":"futures-stage-1","title":"Futures stage 1 · Historical matches","category":"Forecasting","url":"futures-forecasting.html#stage-1","keywords":["stage 1","matched paths","historical analogs","five directions","February 2020","shock","VIX"],"summary":"Futures Stage 1 matched historical episodes across five markets. One forecast correctly called all five directions but projected only about a 3% VIX rise against the observed 247.2% rise. The representative correction increased error at all four horizons.","related":["futures-history","futures-stage-2"]},{"id":"futures-stage-2","title":"Futures stage 2 · Separate ARIMA fits","category":"Forecasting","url":"futures-forecasting.html#stage-2","keywords":["stage 2","separate ARIMA","flat","carry forward","price fit","direct price fit","weak form"],"summary":"Stage 2 fitted ARIMA separately to each future and produced paths close to carrying prices forward. It tried weak-form integration and direct fitting to price departures. The representative direct price fit increased error at all four horizons.","related":["futures-stage-7","futures-history"]},{"id":"futures-stage-3","title":"Futures stage 3 · Anchored regression","category":"Forecasting","url":"futures-forecasting.html#stage-3","keywords":["stage 3","linear regression","lines","own history","joint correction","anchored"],"summary":"Stage 3 fitted a separate regression line through each future’s issue settlement and compared own-history and joint corrections. The representative adjustment reduced 90-day error by 5.61 percentage points relative to the line, yet still lost to carry-forward.","related":["futures-stage-4","futures-history"]},{"id":"futures-stage-4","title":"Futures stage 4 · Daily rolling windows","category":"Forecasting","url":"futures-forecasting.html#stage-4","keywords":["stage 4","rolling forecast","daily refit","19 training windows","known answer","blind test","synthetic","planted interaction"],"summary":"Stage 4 refitted 19 trailing windows daily to search for delayed relationships. In paired synthetic tests, the weak-form correction helped all 12 panels with a planted missing contribution and left all 12 sufficient references unchanged. The representative market forecast lost to carry-forward at each horizon.","related":["futures-stage-7","futures-history"]},{"id":"futures-stage-5","title":"Futures stage 5 · Anchored dynamics","category":"Forecasting","url":"futures-forecasting.html#stage-5","keywords":["stage 5","exploding","unstable","joint dynamics","starting settlement","anchoring"],"summary":"The Stage 5 joint equations started each forecast at the observed settlement, but projecting the equations forward could amplify movements. On the matching 90-day dates, the reference reached 200.50% mean absolute percentage error.","related":["futures-stage-6","futures-history"]},{"id":"futures-stage-6","title":"Futures stage 6 · PCA-led dynamics","category":"Forecasting","url":"futures-forecasting.html#stage-6","keywords":["stage 6","single factor","one shared movement","rank one","PCA reference","110 session","2023 fresh dates"],"summary":"Stage 6 used PCA to represent changes with fewer factors and limited how long projected moves persisted. The follow-up refitted a one-factor model across 19 windows on fresh 2023 dates. The earlier 110-session gain did not repeat, and neither correction beat carry-forward at all four horizons in one window.","related":["futures-stage-7","futures-history"]},{"id":"futures-stage-7","title":"Futures stage 7 · PCA, ARIMA and integration","category":"Forecasting","url":"futures-forecasting.html#stage-7","keywords":["stage 7","best ARIMA","361","1444","90 session","MA(1)","weak form integration","January 2023","order grid","daily refits"],"summary":"Stage 7 used ARIMA to forecast a shared PCA movement and translated it into five price paths. The daily search paired 19 orders with 19 windows for 361 uncorrected candidates. Of 38 configurations selected for correction using completed 2022 outcomes, the 90-session MA(1) finished first across four horizons on the 2023 comparison.","related":["futures","futures-direction","futures-example"]},{"id":"futures-direction","title":"Futures · Direction versus price error","category":"Forecasting","url":"futures-forecasting.html#findings","keywords":["direction accuracy","directional","up or down","day to day","session nine","49.76","50.08","51.20","plateau"],"summary":"The corrected 90-session MA(1) called the issue-to-target direction correctly in 49.76%, 50.08% and 51.20% of individual market forecasts at 30, 60 and 90 days. Those percentages measure endpoint direction. The forecast levels had already stopped changing by session nine.","related":["futures-stage-7","futures"]},{"id":"futures-example","title":"Futures · A Henry Hub forecast in dollars","category":"Forecasting","url":"futures-forecasting.html#findings","keywords":["natural gas","Henry Hub","gasoline","January 20","lagged","signed adjustment","correction example","reference curve"],"summary":"On January 20, 2023, the 30-day Henry Hub reference was $3.052 per million Btu. A correction based on gasoline moves three sessions earlier lowered the forecast to $2.917. The actual settlement was $2.177, so the correction captured part of the fall.","related":["futures-stage-7","returns-example"]},{"id":"futures-notebook","title":"Futures Results Companion · Jupyter notebook","category":"Forecasting","url":"https://github.com/StruckChris/chrisstruck/blob/main/Futures_Results_Companion.ipynb","keywords":["futures companion notebook","Futures_Results_Companion.ipynb","source code","coding","Python","Jupyter","supporting analysis"],"summary":"The Futures Results Companion notebook provides the supporting analysis behind the first forecasting dashboard. Pair its comparison tables with the Stage 7 material to see how the adjusted paths performed against the uncorrected references.","related":["futures","futures-stage-7","returns-notebook"]},{"id":"returns","title":"Industry Returns Forecasting · ARIMA Part Two","category":"Forecasting","url":"futures-forecasting-2.html#findings","keywords":["industry returns","returns forecasting","part two","ARIMA 2","PCA + ARIMA","weak form integration","12 industries","63 sessions","how much did integration help","equal weighted","value weighted"],"summary":"In the exploratory 2024–2025 follow-up, integration reduced 63-session return error beyond a smaller PCA + ARIMA forecast by 0.0205 percentage points with value weighting and 0.0114 with equal weighting. The dates had been examined before, and both 95% intervals include zero.","related":["returns-stage-8","returns-stage-5","returns-notebook"]},{"id":"returns-data","title":"Returns · Data and evaluation","category":"Forecasting","url":"futures-forecasting-2.html#evidence","keywords":["returns source","Kenneth French","industry portfolios","returns data","measurement","portfolio weight","historical period"],"summary":"The returns study uses daily U.S. returns from the Kenneth R. French Data Library’s 12 Industry Portfolios. Each industry counts equally in the error measure. The weighting selector changes how individual stocks count within an industry.","related":["returns","returns-example"]},{"id":"returns-example","title":"Returns · Follow the Energy forecast","category":"Forecasting","url":"futures-forecasting-2.html#worked","keywords":["worked example","March 2","energy","oil","June 1","prediction path","industry forecast example","first nine sessions"],"summary":"For Energy on March 2, 2020, the reference predicted a 3.03% decline over 63 sessions. Integration moved the forecast to −12.00%, closer to the observed −13.28% by June 1. Across all twelve industries in 2020 the same method increased average 63-session error.","related":["returns-stage-5","returns-data"]},{"id":"returns-stage-1","title":"Returns stage 1 · Shared movement","category":"Forecasting","url":"futures-forecasting-2.html#stage-1","keywords":["stage 1","industry correlations","co movement","shared movement","66 pairs","returns"],"summary":"Stage 1 follows the strength of movement shared by twelve industries across 4,781 sessions from 2005 to 2023. Compare correlation across 66 industry pairs with gains and losses over the same window.","related":["returns-stage-2","returns-stage-3"]},{"id":"returns-stage-2","title":"Returns stage 2 · Own history","category":"Forecasting","url":"futures-forecasting-2.html#stage-2","keywords":["stage 2","own history","industry forecasts","next day","rolling forecast","ARIMA","returns"],"summary":"Stage 2 tests one industry at a time. It selects a trailing window using completed one-day errors and compares the resulting forecasts on the next return.","related":["returns-stage-1","returns-stage-4"]},{"id":"returns-stage-3","title":"Returns stage 3 · PCA recovery","category":"Forecasting","url":"futures-forecasting-2.html#stage-3","keywords":["stage 3","75.34","reconstruction","PCA components","observed movement","variance explained","returns"],"summary":"Using the previous 252 sessions to estimate common directions, Stage 3 reconstructs returns observed on the day. One component captured 75.34% of squared standardized movement across 2005–2023. Measuring recovery with the day’s returns cannot establish next-day prediction accuracy.","related":["returns-stage-4","returns-stage-7"]},{"id":"returns-stage-4","title":"Returns stage 4 · PCA and ARIMA","category":"Forecasting","url":"futures-forecasting-2.html#stage-4","keywords":["stage 4","PCA and ARIMA","industry forecast","zero return","next session benchmark","returns"],"summary":"Stage 4 asks ARIMA to forecast the principal components using only information available at the previous close. In the one-component comparison, next-session error was 0.9391 percentage points versus 0.9359 for a zero-return forecast.","related":["returns-stage-3","returns-stage-5"]},{"id":"returns-stage-5","title":"Returns stage 5 · Integration","category":"Forecasting","url":"futures-forecasting-2.html#stage-5","keywords":["stage 5","2007 2023","historical comparison","63 sessions","42 sessions","late interval","integration","correction","returns"],"summary":"Over 2007–2023, the retrospectively selected correction lowered 63-session error in 11 of 12 industries under each weighting. Value-weighted mean absolute error fell from 8.2373 to 8.1714 percentage points. Next-day error increased.","related":["returns-stage-8","returns-example"]},{"id":"returns-stage-6","title":"Returns stage 6 · Lines and cycles","category":"Forecasting","url":"futures-forecasting-2.html#stage-6","keywords":["stage 6","linear regression","trend","dynamic harmonic regression","cycle","returns"],"summary":"Integration helped both the linear and harmonic forecasts in the historical comparison. At 63 sessions their corrected errors were still 10.2941 and 10.8099 percentage points respectively, above the uncorrected PCA + ARIMA error of 8.2373.","related":["returns-stage-4","returns-stage-5"]},{"id":"returns-stage-7","title":"Returns stage 7 · Controlled simulation","category":"Forecasting","url":"futures-forecasting-2.html#stage-7","keywords":["stage 7","simulation","99.5","99.50","0.062","hidden signal","last principal component","missing interaction","returns"],"summary":"In a simulation, the difference between two nearly identical streams predicted a later move. Restoring the final component, which carried only 0.062% of variation, raised direction accuracy from 50.00% to 99.50% in the known window. These figures apply only to the controlled example.","related":["returns-stage-3","returns-stage-8","paper-13"]},{"id":"returns-stage-8","title":"Returns stage 8 · Market test","category":"Forecasting","url":"futures-forecasting-2.html#stage-8","keywords":["stage 8","market test","held out","out of sample","2024","2025","502 dates","reduced forecast","original correction","returns"],"summary":"On 502 dates in 2024–2025, the original correction improved 63-session error with equal weighting but raised it with value weighting. In a later exploratory comparison, reducing the value-weighted forecast cut error from 7.5050 to 7.0468 percentage points. Integration supplied the smaller additional reduction to 7.0263.","related":["returns","returns-stage-5"]},{"id":"returns-notebook","title":"Industry Returns Companion · Jupyter notebook","category":"Forecasting","url":"https://github.com/StruckChris/chrisstruck/blob/main/Industry_Returns_Companion.ipynb","keywords":["Industry_Returns_Companion.ipynb","returns companion notebook","Jupyter","Python","source code","industry returns coding"],"summary":"The Industry Returns Companion notebook supports the second ARIMA study. The dashboard provides the corresponding worked forecast and comparisons for twelve industries, with both stock weightings.","related":["returns","returns-example","futures-notebook"]},{"id":"book-roadmap","title":"Where should I start in Modern Mathematics? · About This Book","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=2","keywords":["reading order","where to begin","study guide","beginner","prerequisites","textbook overview","volume 1"],"summary":"Start with the short primer if vectors and differential equations are new to you. Part I builds the mathematical tools through worked problems, and Part II lets you look up individual concepts. Part III follows the first nine papers from quantum records to interacting bodies and relativity, while Part IV develops physical models in more depth.","related":["book-vectors","book-functions","book-matrix","book-gap"]},{"id":"book-vectors","title":"How does a matrix act on a vector? · Linear algebra primer","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=5","keywords":["linear algebra","vectors","matrix multiplication","y = Ax + b","affine map","coordinates","basis","beginner"],"summary":"Think of (2, 3) as two steps right and three up. In the vector version of a straight line, y = Ax + b, the matrix A combines the input coordinates and the vector b shifts the result. This is an affine map, and setting b to zero gives a linear map.","related":["book-rank","book-eigenvectors","book-functions"]},{"id":"book-rank","title":"When does Ax = b have a unique answer? · Linear algebra primer","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=6","keywords":["linear system","Ax = b","rank","null space","range","unique solution","inverse matrix"],"summary":"Here b is the output you want. A solution exists if b lies in the range of A, the set of outputs A can produce. If some nonzero vector goes to zero under A, adding it to a solution gives another solution with exactly the same output.","related":["book-vectors","book-measurements","book-checks"]},{"id":"book-eigenvectors","title":"What does an eigenvalue tell us? · Primer on eigenvectors and SVD","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=7","keywords":["eigenvalues","eigenvectors","Av = λv","singular values","singular value decomposition","SVD","directions"],"summary":"An eigenvector is a nonzero vector that a square matrix sends to a multiple of itself. The eigenvalue gives that multiplier, so a negative value reverses the vector’s direction. Singular value decomposition also works for rectangular matrices by pairing input and output directions and giving a scale factor for each pair.","related":["book-vectors","book-functions","book-pca"]},{"id":"book-functions","title":"How do matrices lead to functions? · Chapter 1, From Matrices to Functions","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=26","keywords":["matrices to functions","function spaces","operators","eigenfunctions","heat equation","temperature profile","thin rod"],"summary":"Three temperatures along a rod fit in a vector. To describe the temperature at every position, the unknown becomes a function, and an operator acts on that whole profile much as a matrix acts on a vector. The rod example breaks the profile into modes and follows how each cools.","related":["book-eigenvectors","book-matrix","paper-13"]},{"id":"book-arima","title":"What does integrated mean in ARIMA? · §6.6","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=127","keywords":["ARIMA","time series","differencing","backshift","innovations","stationarity","integrated forecasting"],"summary":"A first difference measures the change from one observation to the next. An ARIMA model can use past changes and past forecast surprises to predict the next change, then add it back to the last level. The I refers to undoing those differences, a separate operation from integrating a physical rate over time.","related":["book-forecast-test","book-pca","book-weak"]},{"id":"book-forecast-test","title":"How do you test a forecast without seeing the future? · §6.7.1","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=130","keywords":["forecast evaluation","training data","validation","held out","time ordered","test set","look ahead bias"],"summary":"The worked example uses 168 simulated months. It trains on months 1–120, issues all 24 validation forecasts from month 120, and keeps months 145–168 for the final test. This separates the observations used to choose a model from those used to judge that choice.","related":["book-arima","book-pca","book-checks"]},{"id":"book-certification","title":"How does checking an answer differ from finding one? · E5.2","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=287","keywords":["P versus NP","P vs NP","complexity","certificate","verifiable witness","Boolean satisfiability","polynomial time"],"summary":"Given a proposed assignment of true and false values, you can check whether every clause of a Boolean formula is satisfied. Deciding whether any such assignment exists is a different task. P asks for a polynomial-time decision procedure, while NP allows a yes answer to be supported by a polynomial-length witness that can be checked in polynomial time.","related":["book-checks","book-continuation","paper-11"]},{"id":"book-measurements","title":"When does a second measurement tell us something new? · E7.3","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=310","keywords":["identifiability","second measurement","observation design","inverse problem","exponential decay","amplitude","decay rate"],"summary":"One reading of an exponentially decaying signal can fit many combinations of starting amplitude and decay rate. Two exact readings at different times determine both because their ratio cancels the starting amplitude. With noisy readings, taking them too close together makes the recovered rate especially sensitive to small errors.","related":["book-rank","book-checks","matrix","star-drift"]},{"id":"book-binary","title":"How do binary outcomes lead to Lebesgue measure? · G2.1","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=348","keywords":["binary probability","bareness","one half","1/2","fair bits","Lebesgue measure","continuum","quantum records"],"summary":"If exchanging two outcomes leaves their probabilities unchanged, each has probability one half. Use each independent fair bit to select the left or right half of the interval remaining from the previous step. The infinite record locates a point in the unit interval, and the probability that it lands in any subinterval equals that subinterval’s length.","related":["book-observations","paper-1","paper-2","paper-3"]},{"id":"book-observations","title":"How can repeated observations approach a definite outcome? · G2.3","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=351","keywords":["quantum measurement","posterior","endpoint","repeated observations","probe record","convergence","independent resets"],"summary":"In the classical comparison model, the two alternatives start with equal weight. When each generates a distinct pattern of independent readings, the probability assigned to one alternative approaches zero or one with probability one as evidence accumulates. If both generate identical reading distributions, that probability can stay at one half indefinitely.","related":["book-binary","book-measurements","paper-3"]},{"id":"book-matrix","title":"What is the Matrix of Error? · G3.1","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=357","keywords":["Matrix of Error","nonlinear calculus","after Calc III","Calc 3","multivariable calculus","signed contributions","reference model","residual"],"summary":"Begin with the motion a reference model predicts and measure how the actual motion differs. Using the multiple integrals familiar from Calculus III, add up each proposed physical effect over the same region and time interval, keeping its sign in a separate matrix column. Two large effects can nearly cancel, so the columns can reveal information that disappears in the total.","related":["book-reference","book-weak","book-example","paper-8"]},{"id":"book-reference","title":"Can an equilibrium be moving? · G3.1, Mercury’s orbit","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=359","keywords":["moving equilibrium","reference motion","Mercury","orbit","perihelion advance","limit cycle","slope field"],"summary":"The Newtonian two-body model predicts motion around the Sun with the same direction of closest approach on each revolution. Mercury keeps moving in that reference model, yet the observed direction of closest approach slowly turns. That advance gives a specific departure to investigate.","related":["book-matrix","book-pca","paper-4"]},{"id":"book-pca","title":"How did PCA and ARIMA produce five reference paths? · G3.1","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=360","keywords":["PCA","principal component analysis","shared movement","futures forecasting","ARIMA","reference curve","five futures","scores"],"summary":"PCA identified a shared direction in the five futures’ price changes. ARIMA forecast movement along that direction, and each market’s weight and starting price translated the movement into its own reference path. Integration then tested whether other movements could explain part of each market’s departure from that path.","related":["book-eigenvectors","book-arima","book-forecast-test","book-weak"]},{"id":"book-weak","title":"Why integrate before estimating a derivative? · G3.2, Burgers’ equation","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=361","keywords":["weak form","weak integration","integration by parts","test function","noisy data","Burgers equation","derivative","nonlinear term"],"summary":"Differencing nearby noisy measurements can amplify small fluctuations. A weak formulation uses integration by parts to move derivatives onto a smooth weight whose derivatives are known. In Burgers’ equation this gives separate measurements of steepening and diffusion, whose strengths can be estimated together.","related":["book-example","book-checks","paper-4","paper-8"]},{"id":"book-example","title":"Can I calculate a contribution matrix by hand? · G3.2, two-row example","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=363","keywords":["worked example","by hand","two rows","contribution matrix","Burgers equation","coefficients","zero residual"],"summary":"The two illustrative equations give a steepening coefficient of −1 and a diffusion coefficient of 0.05. In the first row their signed contributions are −2 and +0.2, which add to the target of −1.8. The residual is zero even though diffusion made a measurable contribution to the sum.","related":["book-matrix","book-weak","book-fluid","matrix"]},{"id":"book-fluid","title":"Why keep five terms in a three-dimensional fluid? · G3.3, equation G3.6","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=368","keywords":["Navier–Stokes","3D fluid","five terms","vortex stretching","vorticity","viscous diffusion","cross term","two plus one"],"summary":"Splitting vorticity into a plane and a perpendicular direction gives three stretching contributions and two diffusion contributions. In the local arithmetic example, keeping all five gives −1.6, while the reduced sum gives −0.1. The missing −1.5 comes from stretching terms lost when the interaction between directions is simplified.","related":["book-matrix","book-continuation","paper-4","paper-5"]},{"id":"book-checks","title":"How can you tell whether the recovered terms are reliable? · G3.4","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=369","keywords":["six checks","reproducibility","weak form validation","boundary terms","rank","conditioning","quadrature","held out tests"],"summary":"Check the sampling, integration weights and boundary terms, then see how closely the known coefficients reproduce the measured change when those coefficients are available. Inspect rank and singular values to see whether the measurements distinguish the columns. Fit the terms together, restore their physical units, refine the numerical calculation and test it on data kept out of the fit.","related":["book-measurements","book-rank","book-gravity","paper-8"]},{"id":"book-continuation","title":"What does the smooth continuation criterion require? · G4, equation G4.2","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=374","keywords":["Navier–Stokes","smooth continuation","regularity","enstrophy","growth envelope","finite horizon","unforced flow"],"summary":"For the unforced periodic fluid, the bound controls enstrophy, a measure of the fluid’s rotation, when the growth coefficient has a finite integral up to the proposed endpoint. A constant growth coefficient passes this test on every finite interval even though its accumulated total can grow without limit over infinite time.","related":["book-fluid","paper-4","paper-5","paper-11"]},{"id":"book-gravity","title":"Can a gravity model fit better and still get the masses wrong? · Table G6.1","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=390","keywords":["five body gravity","multibody dynamics","point masses","mass error","resolved bodies","body shape","model fitting"],"summary":"In the five-body comparison, the point model improved its training fit by changing the masses, leaving a largest mass error of about 3.205%. With the same fitting procedure applied to bodies represented by their full volumes, the largest relative mass error fell to about 5.55 × 10⁻¹⁰. The calculation also tested the fitted models on eight unused configurations.","related":["book-checks","five-body","paper-9"]},{"id":"book-gap","title":"What does the Yang–Mills mass gap measure? · F9.4","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=571","keywords":["Yang–Mills","mass gap","quantum fields","vacuum","excitation energy","spectral gap","Hamiltonian","energy threshold"],"summary":"Set the vacuum energy to zero. A positive gap means there is a common positive lower bound on the energy of every physical excitation above the vacuum. Measuring one excited state gives its energy, while establishing the gap also requires accounting for any states that might lie below it.","related":["book-gap-controls","paper-10","paper-12"]},{"id":"book-gap-controls","title":"Can a gapless system show a positive effective mass? · F9.4, equations F9.31–32","category":"Textbook","url":"Modern_Mathematics_v5.pdf#page=572","keywords":["gapless","gapped","effective mass","spectral controls","correlator","finite time","Euclidean time","spectral measure"],"summary":"Yes. In the example with energy levels 1 and 3, the effective mass approaches 1 as the higher-energy contribution fades. In the gapless example it equals 1/(1 + τ), which is positive at every finite time τ but approaches zero as the observation time grows.","related":["book-gap","paper-10","paper-12"]}],"css":":host{all:initial;display:block;--ink:#112f49;--navy:#0e293f;--paper:#fcfbf7;--rule:#e2dfd6;--gold:#edc270;--muted:#506578;color-scheme:light}\n*{box-sizing:border-box}\n[hidden]{display:none!important}\nbutton,textarea,input,select{font:inherit;color:inherit}button,select{cursor:pointer}button{border:none;padding:0;background:none;text-align:inherit}a{color:inherit;text-underline-offset:3px}button:hover,a:hover{color:#8e5a0c}\nbutton:disabled{opacity:.48;cursor:default}\nbutton:focus-visible,select:focus-visible,input:focus-visible,textarea:focus-visible,a:focus-visible{outline:3px solid #c88f27;outline-offset:3px}\nsvg{display:block}svg.ic{flex-shrink:0;width:19px;height:19px;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;fill:none}\nbutton,.flex{display:flex;align-items:center;gap:10px}\n.frame,.launch{color:var(--ink);font:16px/1.54 \"Segoe UI\",system-ui,sans-serif;letter-spacing:normal;text-align:left;text-transform:none}\n.frame{position:fixed;inset:0;z-index:2147483000;display:grid;grid-template-columns:clamp(249px,21vw,300px) 1fr;background:var(--paper);isolation:isolate;overflow:hidden;--space:clamp(20px,4vw,70px)}\naside{display:flex;flex-direction:column;gap:10px;padding:30px clamp(17px,1.6vw,26px) 22px;color:#f7f7ee;background:linear-gradient(140deg,#153950,#0b2439 74%);overflow:auto;overscroll-behavior:contain}\n.brand{gap:12px;margin:0 3px 18px;line-height:1.2}.brand svg{width:39px;height:40px;color:var(--gold);stroke-width:1.25}\n.brand b{display:block;font:normal 25px Georgia,serif;white-space:nowrap}.brand small{color:#c0d1dc;font-size:12px;display:block;margin-top:4px}\n.new{border:1px solid #af955e;border-radius:7px;justify-content:center;padding:10px 4px;font-size:14px;font-weight:600;color:#ffe1a1}\naside button:hover,aside a:hover{color:#ffdc93;background:#ffffff0e}\naside nav{margin-bottom:auto;display:flex;flex-direction:column;gap:4px}\naside .cap{margin:21px 10px 4px;color:#abc0ce}.cap{font-size:11px;letter-spacing:.135em;text-transform:uppercase;font-weight:680}\nnav button,.home{font-size:14.5px;color:#deebf3;padding:11px;border-radius:6px;gap:13px}\nnav button[aria-pressed=true]{color:#ffdc93;background:#ffffff14;box-shadow:inset 3px 0 #eaba60}\n.home{margin-top:14px;border-radius:0;border-top:1px solid #ffffff30;padding:18px 7px 0;font-size:13px;text-decoration:none;justify-content:space-between}\nmain{display:grid;position:relative;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden;min-width:0}\n.top{height:70px;justify-content:space-between;padding:0 var(--space);border-bottom:1px solid var(--rule);gap:12px;font-size:14px}\n.top button{font-weight:550}.tools{gap:18px;margin-left:auto}label{gap:7px;color:var(--muted)}.level{color:var(--ink);font-size:14px;max-width:180px;background:#fffefa;border:1px solid #d5dbdd;border-radius:7px;padding:7px}\n.top .menu,.top .close,.top .clear,.shade{display:none}.stream{overflow-y:auto;overscroll-behavior:contain;min-height:0;scrollbar-gutter:stable both-edges;padding:0 max(16px,calc(var(--space) - 15px))}\n.inner,.desk{width:100%;max-width:820px;margin:0 auto}\n.welcome{text-align:center;display:flex;flex-direction:column;justify-content:center;min-height:100%;padding:clamp(24px,4vh,64px) 0}\n.illustration{display:grid;place-items:center;align-self:center;width:clamp(145px,calc(55dvh - 246px),260px);aspect-ratio:1;margin:0 auto clamp(13px,2.3vh,23px);flex:none}\n.illustration svg{width:100%}\n.hobs{display:block;width:100%;height:auto;border-radius:16px;box-shadow:0 0 0 3px var(--paper),0 0 0 4px #bb9149,0 8px 24px #132c461a}\n.welcome h1{margin:0;color:var(--ink);letter-spacing:-.032em;text-wrap:balance;font:normal clamp(32px,3.3vw,52px)/1.13 Georgia,serif}\n.welcome>p{font-size:16px;color:var(--muted);line-height:1.55;text-wrap:balance;margin:14px auto 0;max-width:610px}\n.welcome .contact{color:#13537b;font-weight:600;text-decoration-color:#b68a3f;text-underline-offset:3px}\n.welcome .contact:hover{color:#80520c}\n.prompts{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:clamp(23px,4vh,44px)}\n.prompt{border:1px solid #deded5;border-radius:10px;background:#fffefa;align-items:flex-start;justify-content:space-between;gap:13px;font-size:16px;line-height:1.4;text-align:left;padding:16px 19px 18px;transition:background .15s,border-color .15s}\n.prompt:hover{color:var(--ink);border-color:#c59845;background:#fff9eb}.prompt .ic{margin-top:2px;color:#a47a31;width:17px}\n.prompt b{display:block;margin-bottom:6px;color:#8a5c13;letter-spacing:.09em;font-weight:660;font-size:11px;text-transform:uppercase}\n.bottom{padding:10px var(--space) max(17px,env(safe-area-inset-bottom));background:var(--paper)}\n.composer{border:1px solid #c2cdd4;box-shadow:0 3px 16px #11364d0d;display:flex;align-items:flex-end;gap:12px;padding:12px 13px 12px 18px;background:#fff;border-radius:14px}\n.composer:focus-within{box-shadow:0 0 0 2px #d0a44f61;border-color:#b98937}\ntextarea{padding:9px 0;background:transparent;flex:1;min-width:0;font-size:16px;border:none;resize:none;line-height:24px;max-height:118px;outline:none!important}textarea::placeholder{color:#617483}\n.send{background:var(--ink);color:white;border-radius:50%;width:42px;height:42px;justify-content:center;flex-shrink:0}.send:not(:disabled):hover{background:#265778;color:#ffe0a8}\n.notice{font-size:12px;line-height:1.45;color:#596b77;margin:10px 0 0;text-align:center}\n.context{font-size:13px;background:#f4eddc;color:#644409;padding:6px 10px;border-radius:6px;margin-bottom:8px;max-width:100%;overflow:hidden}\n.context span{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}\n.log{padding:16px 0 4px}.turn{padding:12px 0 20px}.ask{white-space:pre-wrap;overflow-wrap:anywhere;width:fit-content;margin-left:auto;background:#e7eef3;color:#153951;border-radius:14px 14px 3px 14px;padding:13px 18px;max-width:85%}\n.speaker{font:20px Georgia,serif;color:#163750;margin:24px 0 10px}.speaker svg{width:25px;height:25px;color:#9a6b1b}\n.portrait{width:42px;height:42px;flex:none;display:grid;place-items:center}\n.has-hobs .portrait{border-radius:50%;overflow:hidden;background:#163750;box-shadow:0 0 0 2px var(--paper),0 0 0 3px #b88937;margin-inline:3px}\n.portrait img{display:block;width:100%;height:100%;transform-origin:48% 0;transform:scale(2.25)}\n.answer{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.68;font-size:17px}\n.references{margin-top:17px;display:grid;gap:0;border-top:1px solid var(--rule)}\n.ref{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 3px;text-decoration:none;color:#13537b;font-size:14.5px;font-weight:550;border-bottom:1px solid var(--rule)}\n.ref .ic{width:16px}.follow{margin:15px 0 0;gap:9px;flex-wrap:wrap}\n.follow button{font-size:13px;color:#405872;border:1px solid #cccfcf;padding:6px 11px;border-radius:16px}.follow button:hover{border-color:#977027}\n.shelf{position:absolute;inset:0;z-index:4;background:var(--paper);overflow-y:auto;padding:20px var(--space);overscroll-behavior:contain}\n.shelf .flex{justify-content:space-between}.shelf h2{margin:0;font:29px Georgia,serif}\n.search{width:100%;padding:12px 15px;border:1px solid #bac9d3;border-radius:6px;margin:19px auto 8px}.shelf small{color:var(--muted)}.doc{padding:16px 0;border-bottom:1px solid var(--rule)}\n.doc a{font:20px/1.32 Georgia,serif;text-decoration:none;color:#15557e}.doc a:hover{text-decoration:underline}\n.doc .cap{color:#85570e;margin:0 0 5px}.doc p{font-size:14px;margin:6px 0}.doc button{font-size:13px;color:#875913;font-weight:650}\n.launch{position:fixed;right:22px;bottom:22px;background:#0e304b;color:white;font-size:15px;box-shadow:0 5px 26px #061b3830;border:1px solid #d0a35d;border-radius:40px;font-weight:600;z-index:2147483001;padding:12px 19px}\n.launch:hover{background:#173e5d;color:#ffdfa6}.launch svg{color:var(--gold);width:24px;height:24px}\n@media(max-width:1179px){.launch{width:48px;height:48px;padding:0;justify-content:center}.launch span{display:none}}\n.frame.widget{inset:auto 18px 18px auto;width:min(462px,calc(100vw - 36px));height:min(736px,calc(100dvh - 36px));border-radius:14px;box-shadow:0 9px 58px #071d3540;border:1px solid #d1d8de;--space:19px}\n.frame:is(.widget,.narrow){grid-template-columns:100%}\n:is(.widget,.narrow) aside{position:absolute;inset:0 auto 0 0;width:min(284px,89%);z-index:6;display:none}\n:is(.widget,.narrow).menu-open aside{display:flex}\n.menu-open .shade{position:absolute;inset:0;display:block;background:#0b213a78;z-index:5}\n:is(.widget,.narrow) .menu,.widget .close,.widget .clear{display:flex}\n:is(.widget,.narrow) .top{height:56px;padding:0 15px;font-size:13px;gap:8px}\n:is(.widget,.narrow) .tools{gap:12px}\n:is(.widget,.narrow) .level{max-width:128px;font-size:13px;padding:6px 2px}\n:is(.widget,.narrow) .label{display:none}\n:is(.widget,.narrow) .prompts{grid-template-columns:1fr;gap:8px;margin-top:19px}\n:is(.widget,.narrow) .prompt{padding:12px 14px;font-size:15px}\n:is(.widget,.narrow) .prompt b{margin:0 0 3px;font-size:10px}\n:is(.widget,.narrow) .welcome{padding:14px 0 18px}\n:is(.widget,.narrow) .welcome h1{font-size:30px}\n:is(.widget,.narrow) .welcome>p{font-size:14px;margin-top:8px}\n:is(.widget,.narrow) .illustration{width:clamp(98px,16dvh,156px);margin:3px auto 14px}\n.widget .illustration{width:clamp(92px,15dvh,118px)}\n:is(.widget,.narrow) .hobs{border-radius:12px}\n:is(.widget,.narrow) .portrait{width:36px;height:36px}\n:is(.widget,.narrow) .answer{font-size:16px}.widget .composer{padding:7px 8px 7px 13px}\n.widget .notice{font-size:11px}\n@media(max-width:760px){.frame{--space:16px}.bottom{padding-top:5px;padding-bottom:max(9px,env(safe-area-inset-bottom))}.composer{padding:8px 9px 8px 13px}.notice{margin-top:6px}.launch{bottom:12px;right:12px}.stream{scrollbar-gutter:auto}.frame.widget{inset:0;width:100%;height:100dvh;border:none;border-radius:0}.top .browse span{display:none}}\n@media(max-height:875px){.prompt{padding:13px 16px}.welcome{padding:18px 0}.prompts{margin-top:22px}}\n@media(max-height:760px){.prompt{padding:10px 15px}.welcome{padding:13px 0}.prompts{margin-top:15px}}\n@media(min-width:761px){\n  .frame.widget .prompt{padding:8px 12px}\n  .frame.widget .prompts{margin-top:12px;gap:6px}\n  .frame.widget .welcome{padding:11px 0}\n}\n@media(max-height:820px){\n  :is(.widget,.narrow) .prompt{padding:7px 11px}\n  :is(.widget,.narrow) .prompts{margin-top:10px;gap:6px}\n}\n@media print{.frame.widget,.launch{display:none}}\n@media(max-width:380px){.top .browse span{display:none}}\n@media(prefers-reduced-motion:reduce){*{transition:none!important}}\n.move,.mobile-title{display:none}\n.resume{margin:0 auto 16px;padding:6px 13px;font-size:14px;border:1px solid #bfccd0;border-radius:6px}\n.narrow:not(.widget) .mobile-title{display:block;font:20px Georgia,serif}\n.narrow:not(.widget) .browse span,.widget .browse span{display:none}\n.widget .tools{gap:15px}.widget .top{gap:17px}\n@media(min-width:761px){.widget .move{display:flex}.frame.widget.left{left:18px;right:auto}}\n@media(max-width:380px){.narrow:not(.widget) .mobile-title{font-size:17px}.widget .tools,.widget .top{gap:10px}}\n@media(max-width:350px){.narrow:not(.widget) .mobile-title{display:none}}\n.follow svg.ic{width:15px;height:15px}\n","illustration":"\u003csvg viewBox=\"0 0 320 145\" xmlns=\"http://www.w3.org/2000/svg\" fill=\"none\" aria-hidden=\"true\">\n\u003cdefs>\n \u003clinearGradient id=\"leaf\" x1=\"0\" x2=\"0\" y1=\"0\" y2=\"1\">\u003cstop stop-color=\"#fffef8\"/>\u003cstop offset=\"1\" stop-color=\"#e6dfc7\"/>\u003c/linearGradient>\n \u003cg id=\"half\" stroke-linejoin=\"round\" stroke-linecap=\"round\">\n  \u003cpath d=\"M160 126Q116 115 56 124L76 90Q124 80 160 104\" fill=\"#142f48\" stroke=\"#142f48\" stroke-width=\"2\"/>\n  \u003cpath d=\"M160 123Q125 108 61 118L79 87Q124 80 160 104\" fill=\"#f6dd9d\" stroke=\"#b78a35\" stroke-width=\"1.5\"/>\n  \u003cpath d=\"M160 121Q115 103 68 113L86 83Q125 80 160 104\" fill=\"url(#leaf)\" stroke=\"#153453\" stroke-width=\"1.6\"/>\n  \u003cpath d=\"M160 118Q131 96 75 107L93 78Q125 78 160 102\" fill=\"#fffefa\" stroke=\"#153453\" stroke-width=\"1.5\"/>\n  \u003cpath d=\"M160 116Q124 93 86 100L100 70Q133 72 160 102\" fill=\"url(#leaf)\" stroke=\"#153453\" stroke-width=\"1.5\"/>\n  \u003cpath d=\"M160 113Q132 89 97 90L107 62Q143 72 160 102\" fill=\"#fffefa\" stroke=\"#153453\" stroke-width=\"1.6\"/>\n  \u003cpath d=\"M108 81Q129 83 147 98M111 74Q128 77 141 87\" stroke=\"#c09238\" stroke-width=\"1.3\"/>\n \u003c/g>\n\u003c/defs>\n\u003cpath d=\"M13 87h41m212 0h41M35 80h31m188 0h31\" stroke=\"#dfc38d\"/>\n\u003cg stroke=\"#b48331\" stroke-width=\"1.2\">\u003cellipse cx=\"160\" cy=\"54\" rx=\"86\" ry=\"24\" transform=\"rotate(-16 160 54)\"/>\u003cellipse cx=\"160\" cy=\"54\" rx=\"86\" ry=\"24\" transform=\"rotate(16 160 54)\" stroke-dasharray=\"3 3\"/>\u003ccircle cx=\"160\" cy=\"55\" r=\"45\" opacity=\".5\"/>\u003c/g>\n\u003cpath d=\"M160 3v87M128 55h65\" stroke=\"#cbab66\" stroke-dasharray=\"2 4\"/>\n\u003cg fill=\"#143956\">\u003ccircle cx=\"78\" cy=\"34\" r=\"3.5\"/>\u003ccircle cx=\"228\" cy=\"20\" r=\"4.4\"/>\u003ccircle cx=\"123\" cy=\"32\" r=\"2.4\"/>\u003c/g>\n\u003cg fill=\"#d8a037\">\u003ccircle cx=\"106\" cy=\"51\" r=\"3.4\"/>\u003ccircle cx=\"199\" cy=\"34\" r=\"2.6\"/>\u003cpath d=\"M60 40q1 9 8 10-7 1-8 10-1-9-8-10 7-1 8-10M257 48q1 6 6 7-5 1-6 7-1-6-6-7 5-1 6-7\"/>\u003c/g>\n\u003cg stroke=\"#153453\" stroke-width=\"2.7\" stroke-linecap=\"round\">\u003cpath d=\"M140 36h-5v39h5M180 36h5v39h-5\"/>\u003c/g>\n\u003cg fill=\"#173c58\">\u003cpath d=\"M141 51l5-9 5 9zM155 51l5-9 5 9zM169 42l5 9 5-9zM141 60l5 9 5-9zM169 69l5-9 5 9z\"/>\u003cpath d=\"M155 60l5 9 5-9z\" fill=\"#c68b24\"/>\u003c/g>\n\u003cuse href=\"#half\"/>\u003cuse href=\"#half\" transform=\"translate(320) scale(-1 1)\"/>\n\u003cpath d=\"M160 102v24\" stroke=\"#183249\" stroke-width=\"1.7\"/>\u003cpath d=\"M184 110v26l6-5 6 2v-26z\" fill=\"#c59336\" stroke=\"#76531c\"/>\n\u003c/svg>\n","widget":true,"publicAI":{"endpoint":"https://the-librarian.chrsstruck.workers.dev/ask"}});
})();