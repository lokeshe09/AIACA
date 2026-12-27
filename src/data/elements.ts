/**
 * The periodic table of AI: 118 methods and tools in nine families. Every
 * family fills the same seats on the table that a block of real elements does.
 */

export type FamilyId =
  | 'agents'
  | 'learning'
  | 'software'
  | 'infrastructure'
  | 'language'
  | 'vision'
  | 'generative'
  | 'trust'
  | 'robotics';

export type Family = { id: FamilyId; title: string; service: string; color: string; ink: string };

const WHITE = '#FFFFFF';
const INK = '#06293F';

export const families: Family[] = [
  { id: 'agents', title: 'Agents', service: 'ai-agents', color: '#F6B01E', ink: INK },
  { id: 'generative', title: 'Generative', service: 'generative-ai', color: '#CF2F6E', ink: WHITE },
  { id: 'language', title: 'Language and voice', service: 'conversational-ai', color: '#CB3320', ink: WHITE },
  { id: 'vision', title: 'Vision', service: 'computer-vision', color: '#0B7C8B', ink: WHITE },
  { id: 'learning', title: 'Machine learning', service: 'machine-learning', color: '#3551EC', ink: WHITE },
  { id: 'robotics', title: 'Robotics and edge', service: 'robotics', color: '#EE7A30', ink: INK },
  { id: 'software', title: 'Software', service: 'custom-development', color: '#8445AB', ink: WHITE },
  { id: 'infrastructure', title: 'Infrastructure', service: 'ai-infrastructure', color: '#0B7D55', ink: WHITE },
  { id: 'trust', title: 'Security and trust', service: 'ai-security', color: '#E9EEF1', ink: INK },
];

type Entry = [symbol: string, name: string, use: string, words: string];

const entries: Record<FamilyId, Entry[]> = {
  agents: [
    ['Ag', 'AI agents', 'Given a goal, they work out the steps and carry them out.', 'agentic autonomous assistant automate tasks work'],
    ['Ma', 'Multi-agent teams', 'Specialists that plan, check and hand work to one another.', 'agentic swarm crew many collaborate'],
    ['Tu', 'Tool use', 'Lets a model search, calculate, book and file, not only talk.', 'function calling actions api'],
    ['Pl', 'Planning', 'Breaks a big goal into steps, and replans when one fails.', 'reasoning goals steps tasks'],
    ['Me', 'Agent memory', 'Remembers the customer, the case and what was tried before.', 'context history remember'],
    ['Mc', 'MCP connectors', 'The open standard for plugging models into your systems.', 'model context protocol connect integration'],
    ['Hl', 'Human approval', 'Stops and asks a person before anything that matters.', 'human in the loop review control safe'],
    ['Va', 'Voice agents', 'Answer the phone, understand the caller and sort it out.', 'call phone centre ivr calls receptionist booking'],
    ['Cx', 'Computer use', 'Works through screens and forms the way a person would.', 'browser clicks legacy forms screens data entry'],
    ['Wa', 'Workflow automation', 'Takes over the copying, chasing and forwarding.', 'repetitive manual process approvals emails office'],
    ['Or', 'Orchestration', 'Decides which agent does what, and in which order.', 'coordinate manage pipeline langgraph'],
    ['Ra', 'Research agents', 'Read a hundred sources and come back with one page.', 'reports market competitors analyst'],
    ['Ae', 'Agent testing', 'Puts agents through hard cases before customers do.', 'evaluation quality benchmark'],
  ],
  learning: [
    ['Nn', 'Neural networks', 'The structure underneath nearly everything here.', 'model layers'],
    ['Dl', 'Deep learning', 'For patterns too tangled to write rules for.', 'model layers complex'],
    ['Rl', 'Reinforcement learning', 'Learning by trial, error and reward.', 'games control policy decisions'],
    ['Fc', 'Forecasting', 'Next week’s demand, estimated from years of sales.', 'predict sales demand time series stock inventory cash revenue future'],
    ['Ad', 'Anomaly detection', 'Notices the one reading that looks wrong.', 'outlier unusual error fault leak'],
    ['Rs', 'Recommenders', 'Suggests the thing a customer was about to look for.', 'recommendations suggest products shop cross sell upsell personal'],
    ['Cl', 'Classification', 'Sorts anything into the right pile, thousands a minute.', 'sort label category triage tickets spam'],
    ['Cg', 'Clustering', 'Finds groups in your customers nobody had named.', 'segments segmentation customers groups'],
    ['Gn', 'Graph networks', 'Learns from connections: people, payments, parts.', 'gnn relationships network supply chain'],
    ['Tl', 'Transfer learning', 'Starts from what a model knows, so less data is needed.', 'small data pretrained few'],
    ['Ci', 'Causal inference', 'Tells what caused the change, not just what moved with it.', 'why reason marketing effect experiment'],
    ['Gb', 'Gradient boosting', 'Still the best tool for most spreadsheets.', 'xgboost tabular table excel credit score risk churn customers leaving'],
    ['Op', 'Optimisation', 'The best route, roster or price among millions.', 'schedule routes delivery logistics pricing price roster shifts staff'],
    ['Sk', 'scikit-learn', 'Classic methods that are often all you need.', 'python library'],
  ],
  software: [
    ['Ap', 'APIs', 'One clean door into the model for every other system.', 'integration backend developers'],
    ['Wb', 'Web apps', 'The screens people use to put a model to work.', 'website portal browser frontend'],
    ['Mb', 'Mobile apps', 'AI in the pocket of a driver, nurse or shopkeeper.', 'android ios phone app'],
    ['Sy', 'Systems integration', 'Joins the model to the software you already run.', 'connect legacy existing tools'],
    ['Er', 'ERP and CRM links', 'Reads from and writes to the systems you live in.', 'sap salesforce tally zoho odoo accounting customers records'],
    ['Da', 'Dashboards', 'What’s happening, on one screen, in plain words.', 'reports charts analytics business intelligence kpi numbers'],
    ['Rp', 'Process robots', 'Software hands for systems that have no API.', 'rpa robotic process automation repetitive data entry'],
    ['Wp', 'WhatsApp assistants', 'Service where your customers already are.', 'chat messages bot orders support'],
    ['Pe', 'Personal content', 'A different front page for every visitor.', 'personalisation personalization recommend marketing customers shop'],
    ['Po', 'Proof of concept', 'Finds out in weeks whether the idea holds up.', 'poc pilot prototype mvp test idea start'],
    ['St', 'AI strategy', 'Where AI will pay for itself in your business, and where it won’t.', 'consulting roadmap audit advice plan start cost'],
    ['Tt', 'Team training', 'Teaches your people to use it well and question it.', 'workshop course learn staff employees'],
  ],
  infrastructure: [
    ['Gp', 'GPU computing', 'Hours of training instead of weeks.', 'graphics nvidia hardware speed'],
    ['Cu', 'CUDA', 'Puts graphics cards to work on the maths.', 'nvidia gpu'],
    ['Dt', 'Distributed training', 'One model, taught on many machines at once.', 'cluster large scale parallel'],
    ['Tf', 'TensorFlow', 'Training models, and running them on phones.', 'framework library'],
    ['Pt', 'PyTorch', 'Our bench for research and custom models.', 'framework library'],
    ['Md', 'Model deployment', 'Gets a model out of the lab and into use.', 'production launch serve cloud aws azure server'],
    ['Mo', 'MLOps and LLMOps', 'Watches live models and retrains them in time.', 'monitoring pipeline operations maintenance'],
    ['Vd', 'Vector databases', 'Finds text by meaning instead of keywords.', 'embeddings search pinecone knowledge'],
    ['Qz', 'Model compression', 'Smaller, faster models that cost less to run.', 'quantisation quantization pruning distillation cheap cost speed'],
    ['De', 'Data engineering', 'Brings scattered data together, clean and on time.', 'pipeline etl warehouse spreadsheets messy'],
    ['Lb', 'Data labelling', 'Turns raw examples into something a model can study.', 'annotation dataset'],
    ['On', 'Private hosting', 'Models on your own servers, so data never leaves.', 'on premise on-premises private cloud offline confidential'],
  ],
  language: [
    ['Np', 'Language processing', 'Reads, sorts and answers written language.', 'nlp natural text emails'],
    ['Cb', 'Chatbots', 'Answer the same forty questions, day and night.', 'support customer service chat helpdesk faq website'],
    ['Sr', 'Speech recognition', 'Turns what people say into text.', 'transcription dictation voice audio calls meetings'],
    ['Ts', 'Text to speech', 'A natural voice for anything written.', 'voice audio narration read aloud'],
    ['Tr', 'Translation', 'One message, in every language you sell in.', 'languages telugu hindi tamil english localisation'],
    ['Il', 'Indian languages', 'Telugu, Hindi, Tamil and more, including the way people mix them.', 'telugu hindi tamil kannada marathi bengali local regional'],
    ['Sa', 'Sentiment analysis', 'Tells a happy customer from an angry one.', 'reviews feedback social media complaints'],
    ['Sm', 'Summaries', 'The two lines that matter from forty pages.', 'summarise documents meetings notes reports long'],
    ['Se', 'Semantic search', 'Finds what people meant, not what they typed.', 'search find documents knowledge website products'],
    ['Ex', 'Information extraction', 'Pulls names, dates and amounts out of free text.', 'invoice invoices contracts forms resume cv data entry'],
    ['Qa', 'Question answering', 'Ask your own files, and see where the answer came from.', 'documents policy handbook knowledge ask'],
    ['Tm', 'Topic discovery', 'Shows what ten thousand messages are about.', 'themes complaints feedback survey tickets'],
  ],
  vision: [
    ['Cv', 'Computer vision', 'Makes sense of photos, scans and live video.', 'camera images'],
    ['Od', 'Object detection', 'Finds and counts things in an image.', 'count stock shelves vehicles people camera'],
    ['Sg', 'Segmentation', 'Knows which pixel belongs to what.', 'outline medical satellite background'],
    ['Oc', 'Text from images', 'Reads print and handwriting from a photo.', 'ocr scan handwriting invoice receipt bill id number plate'],
    ['Do', 'Document reading', 'Understands forms and tables, not only the words.', 'invoice invoices bills contracts pdf paperwork forms bank statement'],
    ['Fv', 'Face verification', 'Checks that a person is who they say they are.', 'identity kyc attendance login biometric'],
    ['Qi', 'Quality inspection', 'Spots the scratch at the speed of the line.', 'defect defects factory manufacturing product fault'],
    ['Vx', 'Video analytics', 'Watches the footage nobody has time to watch.', 'cctv security camera traffic safety people counting'],
    ['Ps', 'Pose estimation', 'Follows how a body moves, joint by joint.', 'sport fitness physiotherapy safety posture'],
    ['Mi', 'Medical imaging', 'A second pair of eyes for the radiologist.', 'xray x-ray scan mri hospital doctor health'],
    ['Rm', 'Satellite imagery', 'Crops, roofs and rivers, measured from above.', 'farm farming agriculture land drone map'],
    ['Td', '3D scanning', 'Turns a few photos into a model you can walk around.', 'three dimensional reconstruction building room product'],
  ],
  generative: [
    ['Ga', 'Generative AI', 'Writes, draws and composes on request.', 'genai create content'],
    ['Lm', 'Language models', 'Read, reason and reply in plain language.', 'large llm gpt text chat'],
    ['Rt', 'Retrieval (RAG)', 'Gives a model your documents to answer from.', 'rag knowledge base documents company grounded facts'],
    ['Ft', 'Fine-tuning', 'Teaches a general model your trade and your tone.', 'lora custom train own style brand'],
    ['Sl', 'Small models', 'Light enough to run on a phone or your own server.', 'slm language offline private cheap device'],
    ['Mm', 'Multimodal models', 'See, hear and read at the same time.', 'image audio video text vision'],
    ['Ig', 'Image generation', 'Pictures made to a description.', 'design adverts product photos marketing creative'],
    ['Vg', 'Video generation', 'Moving pictures without a film crew.', 'advert ads marketing animation creative'],
    ['Co', 'Code generation', 'Drafts, tests and explains software.', 'programming developers software'],
    ['Sd', 'Synthetic data', 'Realistic examples when the real ones are rare or private.', 'privacy dataset simulate'],
    ['Pr', 'Prompt design', 'The difference between a good answer and a lucky one.', 'prompt engineering instructions'],
    ['Oa', 'OpenAI', 'Large language models through an API.', 'gpt api provider'],
    ['Hf', 'Hugging Face', 'Open models to start from and fine-tune.', 'open source models library'],
  ],
  trust: [
    ['Gu', 'Guardrails', 'Keep an assistant on topic and inside your rules.', 'safety control limits policy'],
    ['Rd', 'Red teaming', 'We attack it first, so nobody else gets the chance.', 'security testing hack hackers attack'],
    ['Pi', 'Injection defence', 'Stops hidden instructions from hijacking a model.', 'prompt injection security attack hackers'],
    ['Ev', 'Model evaluation', 'Measures how good it is before you rely on it.', 'accuracy testing benchmark quality'],
    ['Hu', 'Hallucination checks', 'Catch the confident answer that isn’t true.', 'wrong false facts accuracy mistakes'],
    ['Xa', 'Explainability', 'Shows why the model said no.', 'explain reason regulator loan decision'],
    ['Bt', 'Bias testing', 'Checks that it treats people the same.', 'fair fairness ethics hiring'],
    ['Dk', 'Deepfake detection', 'Tells a real face or voice from a made one.', 'fake video audio fraud'],
    ['Fd', 'Fraud detection', 'Stops the payment that doesn’t fit the pattern.', 'fake bank transactions payment scam insurance claims'],
    ['Fl', 'Federated learning', 'Learns from many places while the data stays put.', 'privacy hospitals private'],
    ['Dv', 'Differential privacy', 'Learns about everyone without exposing anyone.', 'private personal data anonymous'],
    ['En', 'Encryption', 'Unreadable on the wire and on the disk.', 'security data protection secure'],
    ['Au', 'Audit trails', 'Who asked, what it answered, and why. Kept.', 'log compliance record history'],
    ['Dm', 'Drift monitoring', 'Warns you when the world changes and the model hasn’t.', 'watch accuracy maintenance alert'],
    ['Gv', 'AI governance', 'Clear rules on who may use what, and for what.', 'compliance law regulation gdpr dpdp policy responsible'],
  ],
  robotics: [
    ['Rb', 'Robotics', 'Machines that sense, decide and move.', 'robot factory automation'],
    ['Nv', 'Autonomous navigation', 'Finds its own way around people and pallets.', 'robot vehicle warehouse self driving'],
    ['Sf', 'Sensor fusion', 'Camera, radar and touch, combined into one picture.', 'sensors lidar vehicle'],
    ['Gr', 'Grasping', 'Picks up an egg and a spanner with the same hand.', 'robot arm picking packing warehouse'],
    ['Mp', 'Mapping', 'Draws the building while walking through it.', 'slam robot navigation'],
    ['Cr', 'Collaborative robots', 'Work next to people, and stop when touched.', 'cobot factory safety assembly'],
    ['Si', 'Simulation', 'A million practice runs before the first real one.', 'virtual test training'],
    ['Dw', 'Digital twins', 'A living copy of your plant to try ideas on.', 'factory model simulate plant building'],
    ['Ed', 'Edge AI', 'Decides on the spot, with or without a connection.', 'offline device camera local'],
    ['Tn', 'TinyML', 'Learning that fits on a chip smaller than a coin.', 'microcontroller sensor battery device'],
    ['Io', 'Connected sensors', 'Machines, meters and fields that report in.', 'iot internet of things energy meter farm temperature'],
    ['Em', 'Embedded systems', 'AI built into the product itself.', 'hardware device firmware product'],
    ['Dr', 'Drones', 'Inspect the roof, the line and the crop from the air.', 'inspection farm agriculture solar survey'],
    ['Pm', 'Predictive maintenance', 'Hears the bearing fail weeks before it does.', 'machine machines breakdown breakdowns factory repair downtime vibration'],
    ['Li', 'Lidar', 'Measures the world with light, a million times a second.', 'laser scan distance vehicle'],
  ],
};

/* ---------------------------------- Seats --------------------------------- */

const block = (rows: number[], columns: number[]) => rows.flatMap((row) => columns.map((column) => [row, column]));

/** Which seats each family takes: rows 9 and 10 are the two long rows underneath. */
const seats: Record<FamilyId, number[][]> = {
  agents: [[1, 1], ...block([2, 3, 4, 5, 6, 7], [1, 2])],
  learning: [...block([4, 5], [3, 4, 5, 6]), ...block([6, 7], [4, 5, 6])],
  software: block([4, 5, 6, 7], [7, 8, 9]),
  infrastructure: block([4, 5, 6, 7], [10, 11, 12]),
  language: block([2, 3, 4, 5, 6, 7], [13, 14]),
  vision: block([2, 3, 4, 5, 6, 7], [15, 16]),
  generative: [[1, 18], ...block([2, 3, 4, 5, 6, 7], [17, 18])],
  trust: block([9], [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]),
  robotics: block([10], [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]),
};

/** The number a real element has in the same seat. */
const atomicNumber = (row: number, column: number) => {
  if (row === 1) return column === 1 ? 1 : 2;
  if (row === 9) return 53 + column;
  if (row === 10) return 85 + column;
  const start = [0, 0, 2, 10, 18, 36, 54, 86][row];
  if (row < 4) return start + (column < 3 ? column : column - 10);
  if (row < 6 || column < 3) return start + column;
  return start + column + 14;
};

export type Element = {
  number: number;
  symbol: string;
  name: string;
  use: string;
  family: Family;
  row: number;
  column: number;
  /** Lower-case words this element can be found by. */
  index: string[];
};

const split = (text: string) => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

export const elements: Element[] = families
  .flatMap((family) =>
    entries[family.id].map(([symbol, name, use, words], i) => {
      const [row, column] = seats[family.id][i];
      return {
        number: atomicNumber(row, column),
        symbol,
        name,
        use,
        family,
        row,
        column,
        index: split(`${name} ${use} ${words} ${family.title}`),
      };
    }),
  )
  .sort((a, b) => a.number - b.number);

/* --------------------------------- Search --------------------------------- */

const FILLER = new Set(
  'a an and are as at be by can do does for from get have how i in is it make me my need of on or our that the their them this to us use want we what when which who will with you your help too keep keeps'.split(' '),
);
const stem = (word: string) => (word.length > 4 ? word.replace(/(ings?|ies|es|s|ed)$/, '') : word);

/** Elements that fit a problem typed in plain words, best match first. */
export const findElements = (query: string): Element[] => {
  const wanted = split(query).filter((word) => !FILLER.has(word)).map(stem);
  if (!wanted.length) return [];
  const scored = elements.map((element) => {
    const name = split(`${element.symbol} ${element.name}`);
    const hits = wanted.filter((word) => element.index.some((entry) => entry.startsWith(word)) || name.includes(word));
    const inName = wanted.filter((word) => name.some((entry) => entry.startsWith(word))).length;
    return { element, hits: hits.length, score: hits.length * 10 + inName };
  });
  const best = Math.max(...scored.map((entry) => entry.hits));
  if (!best) return [];
  return scored
    .filter((entry) => entry.hits === best)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.element);
};

/** Elements that work well together, and what they become. */
export const compounds: { of: string[]; makes: string; how: string }[] = [
  {
    of: ['Va', 'Sr', 'Il', 'Ts'],
    makes: 'A phone line that answers in Telugu',
    how: 'It hears the caller, works out what they need, and replies in their own language.',
  },
  {
    of: ['Do', 'Ex', 'Er'],
    makes: 'Invoices that file themselves',
    how: 'It reads the page, pulls out the amounts, and writes them into your accounts.',
  },
  {
    of: ['Io', 'Ad', 'Pm'],
    makes: 'A factory that books its own repairs',
    how: 'Sensors listen, the odd reading stands out, and the part is ordered before the line stops.',
  },
  {
    of: ['Rt', 'Qa', 'Gu'],
    makes: 'A handbook you can talk to',
    how: 'Staff ask in their own words and get an answer with the page it came from.',
  },
  {
    of: ['Rm', 'Sg', 'Fc'],
    makes: 'A harvest you can count in June',
    how: 'Satellite pictures, measured field by field, turned into an estimate of the yield.',
  },
  {
    of: ['Fd', 'Gn', 'Xa'],
    makes: 'Fraud caught, with the reason attached',
    how: 'It follows the money between accounts and tells your team why it raised a hand.',
  },
];
