/**
 * The words on each service's own page. Titles and descriptions are what
 * search engines show; everything else is on the page itself.
 */

export type Question = { question: string; answer: string };

export type ServicePage = {
  /** Shown in search results and the browser tab, before the company name. */
  searchTitle: string;
  searchDescription: string;
  headline: string;
  examples: { title: string; text: string }[];
  /** When something simpler would do the job. */
  skip: string;
  questions: Question[];
  /** Services that are often built together with this one. */
  related: string[];
};

export const servicePages: Record<string, ServicePage> = {
  'ai-agents': {
    searchTitle: 'AI Agent Development Company in Hyderabad',
    searchDescription:
      'AI agents that plan the steps, use your tools and stop to ask a person when it matters. Single agents, multi-agent systems and voice agents.',
    headline: 'AI agents that get work done.',
    examples: [
      {
        title: 'Customer support',
        text: 'Reads the message, checks the order, applies your policy and drafts the reply. Refunds above a limit you choose wait for a person.',
      },
      {
        title: 'Sales and follow-up',
        text: 'Looks up a new lead, fills in the CRM and writes the first email, so your team spends its day talking to people.',
      },
      {
        title: 'Back-office paperwork',
        text: 'Takes invoices and forms out of the inbox, matches them against purchase orders and flags the ones that don’t add up.',
      },
      {
        title: 'Research',
        text: 'Goes through reports, filings and websites on a question you set, and returns one page with its sources.',
      },
    ],
    skip: 'If the job follows the same ten steps every time, you don’t need an agent. Plain automation is cheaper, faster and never improvises. Agents earn their keep when the next step depends on what the last one turned up.',
    questions: [
      {
        question: 'What is an AI agent?',
        answer:
          'A language model that has been given a goal, a set of tools and permission to use them. A chatbot answers a question. An agent looks something up, decides what to do next and does it, then checks whether the job is finished.',
      },
      {
        question: 'What is a multi-agent system?',
        answer:
          'Several agents with different jobs. One plans, one does the work, another checks it. It helps when a task is long or needs different kinds of expertise. It also costs more to run, so a single agent is the right place to start.',
      },
      {
        question: 'Can an agent work with the software we already have?',
        answer:
          'Usually, yes. If a system has an API, the agent uses that, often through MCP, the open standard for connecting models to tools. If it doesn’t, the agent can work through the screens the way a person would.',
      },
      {
        question: 'How do you stop an agent from making an expensive mistake?',
        answer:
          'By deciding in advance what it may do alone. Reading is usually safe. Paying, deleting and emailing customers can wait for a person to approve them. Every step is logged, and the agent is tested on difficult cases before it meets a real one.',
      },
    ],
    related: ['conversational-ai', 'custom-development', 'ai-security'],
  },
  'generative-ai': {
    searchTitle: 'Generative AI Development and RAG Services',
    searchDescription:
      'Generative AI grounded in your own documents: RAG, fine-tuning, private language models, and image, video and code generation. Built in Hyderabad, India.',
    headline: 'Generative AI that knows your business.',
    examples: [
      {
        title: 'Answers from your own files',
        text: 'Staff ask a question in plain words and get an answer from your manuals, contracts and policies, with the page it came from.',
      },
      {
        title: 'First drafts',
        text: 'Proposals, product descriptions, reports and replies in your tone, ready for a person to finish.',
      },
      {
        title: 'Pictures and video',
        text: 'Product shots, adverts and explainers made to a description, in as many versions as you want to test.',
      },
      {
        title: 'A private model',
        text: 'A smaller model on your own server, for work that can’t leave the building.',
      },
    ],
    skip: 'If the answer has to be exact every time, such as a tax figure or a stock count, look it up in a database. A language model can explain the number. It shouldn’t be the one working it out.',
    questions: [
      {
        question: 'What is RAG?',
        answer:
          'Retrieval-augmented generation. Before the model answers, the system searches your documents and hands it the passages that matter. The model then writes from those passages, so answers stay current and you can check the source.',
      },
      {
        question: 'Should we use RAG or fine-tuning?',
        answer:
          'RAG changes what a model knows. Fine-tuning changes how it behaves: its tone, its format, its grasp of a specialist task. Most projects should start with RAG, because you can update a document in a minute. Some end up using both.',
      },
      {
        question: 'Will our data be used to train someone else’s model?',
        answer:
          'That depends on where the model runs and on the provider’s terms, so it should be settled before any data moves. When the answer has to be a firm no, an open model on your own server keeps everything inside.',
      },
      {
        question: 'How do you deal with made-up answers?',
        answer:
          'You can make them rare, not impossible. Ground the model in your documents, have it cite them, let it say it doesn’t know, and measure it against questions with known answers. Where a mistake would be costly, a person checks.',
      },
    ],
    related: ['ai-agents', 'ai-infrastructure', 'ai-security'],
  },
  'conversational-ai': {
    searchTitle: 'WhatsApp Chatbot and Voice AI Development',
    searchDescription:
      'WhatsApp chatbots, website assistants and AI phone lines that answer in Telugu, Hindi, English and more. Speech recognition, translation and search.',
    headline: 'Chatbots and voice assistants that understand.',
    examples: [
      {
        title: 'WhatsApp support',
        text: 'Order updates, bookings and the forty questions you answer every day, in the app your customers already use.',
      },
      {
        title: 'A phone line that picks up',
        text: 'Answers at once, understands the caller, books the appointment and passes the difficult ones to a person.',
      },
      {
        title: 'Two languages, one conversation',
        text: 'A customer writes in Telugu, your colleague reads English, and each of them gets to use their own words.',
      },
      {
        title: 'Listening at scale',
        text: 'Thousands of reviews, calls and tickets sorted by subject and mood, so you see the problem before it spreads.',
      },
    ],
    skip: 'If you get five messages a day, answer them yourself. Customers like it, and you learn what they want. An assistant starts to make sense when the same questions arrive faster than your team can answer them.',
    questions: [
      {
        question: 'Can it handle Telugu mixed with English?',
        answer:
          'Yes, and it has to, because that’s how people write and speak. Modern language models cope well with mixed messages, including Telugu typed in English letters. Speech is harder, so it should be tested on recordings of your own customers first.',
      },
      {
        question: 'How does a WhatsApp chatbot work?',
        answer:
          'It connects to your number through the WhatsApp Business Platform. When a message arrives, the assistant reads it, looks up whatever it needs and replies in the same chat. A person can be brought in at any point.',
      },
      {
        question: 'Does a voice assistant sound like a robot?',
        answer:
          'Much less than it used to. Today’s voices have rhythm and breath, and they come in several Indian languages. What gives a machine away now is a slow reply, so speed matters as much as the voice.',
      },
      {
        question: 'What happens when it doesn’t know the answer?',
        answer:
          'It should say so and pass the conversation to a person, along with everything said so far, so the customer never has to start again.',
      },
    ],
    related: ['ai-agents', 'generative-ai', 'custom-development'],
  },
  'computer-vision': {
    searchTitle: 'Computer Vision Development Company',
    searchDescription:
      'Software that reads documents, counts stock, inspects products and understands video. OCR, object detection, quality inspection and medical imaging.',
    headline: 'Computer vision that never blinks.',
    examples: [
      {
        title: 'Paperwork',
        text: 'Invoices, bank statements, ID cards and handwritten forms read from a photo and turned into rows you can use.',
      },
      {
        title: 'Quality on the line',
        text: 'Every item checked by camera for scratches, gaps and missing parts, with the doubtful ones set aside for a person.',
      },
      {
        title: 'Shops and warehouses',
        text: 'Shelves counted, gaps noticed and parcels measured, often with the cameras you already have.',
      },
      {
        title: 'Fields, roofs and roads',
        text: 'Drone and satellite pictures measured for crop health, building area or damage after a storm.',
      },
    ],
    skip: 'If a barcode, a weighing scale or a simple sensor can answer the question, use that. A camera is the right tool when the answer can only be seen, such as a crack, a crease or a crowd.',
    questions: [
      {
        question: 'How many pictures do we need?',
        answer:
          'Fewer than you might think. Starting from a model that already knows how to see, a few hundred good examples are often enough to find out whether an idea works. The rare faults matter most, so those are the pictures to start saving now.',
      },
      {
        question: 'Can it use our existing cameras?',
        answer:
          'Often. Resolution, angle and lighting decide it, and a day of sample footage usually settles the question. Sometimes a better lamp does more for accuracy than a better model.',
      },
      {
        question: 'Can it read handwriting and Indian scripts?',
        answer:
          'Printed text in the major Indian scripts reads well today. Handwriting depends on the writer, so a good system gives each word a confidence score and sends the uncertain ones to a person.',
      },
      {
        question: 'What about people’s privacy?',
        answer:
          'Decide what you need before you record it. Counting people doesn’t require knowing who they are, faces can be blurred on the device, and video can be deleted once it has been measured. Where identity matters, ask for consent.',
      },
    ],
    related: ['robotics', 'machine-learning', 'custom-development'],
  },
  'machine-learning': {
    searchTitle: 'Machine Learning Company in Hyderabad',
    searchDescription:
      'Demand forecasting, recommendations, fraud and anomaly detection, pricing and route planning. Models trained on your own data and kept as simple as possible.',
    headline: 'Machine learning on your own data.',
    examples: [
      {
        title: 'Forecasting',
        text: 'Next week’s demand for every product in every shop, so you order what will sell and stop paying to store what won’t.',
      },
      {
        title: 'Fraud and anomalies',
        text: 'The payment, claim or meter reading that doesn’t fit, flagged while there’s still time to act, with the reason attached.',
      },
      {
        title: 'Customers about to leave',
        text: 'Who is drifting away, what changed for them, and which of them an offer would bring back.',
      },
      {
        title: 'Routes, rosters and prices',
        text: 'The best plan among millions, worked out again when a driver calls in sick.',
      },
    ],
    skip: 'If you have fifty rows in a spreadsheet, a chart and a good argument will serve you better. Machine learning needs examples to learn from, and a decision you make often enough for small improvements to add up.',
    questions: [
      {
        question: 'How much data do we need?',
        answer:
          'Enough past examples of the thing you want to predict. For sales that usually means a year or two, so the model has seen every season. For rare events such as fraud, the number of cases matters more than the number of rows.',
      },
      {
        question: 'Our data is a mess. Can we still start?',
        answer:
          'Everyone’s is. Cleaning it is often the largest part of the work, and worth doing for its own sake. A short look at a sample will show whether there’s a signal in it before anybody commits to a project.',
      },
      {
        question: 'Which algorithm do you use?',
        answer:
          'Whichever is simplest for the accuracy you need. For tables of numbers that’s often gradient boosting. Deep learning is for images, sound, text and very large datasets.',
      },
      {
        question: 'How do we know the model is right?',
        answer:
          'Test it on a period it has never seen and compare it with what you do today. If it doesn’t beat your current method, it shouldn’t go live. Once it does, keep measuring, because the world moves and models go stale.',
      },
    ],
    related: ['ai-infrastructure', 'computer-vision', 'custom-development'],
  },
  robotics: {
    searchTitle: 'Robotics and Edge AI Development',
    searchDescription:
      'Robot perception, grasping, navigation, drones, TinyML and predictive maintenance. AI that runs on the device and keeps working when the connection drops.',
    headline: 'Robotics and edge AI that think on the spot.',
    examples: [
      {
        title: 'Machines that warn you',
        text: 'Small sensors listen to motors and bearings and tell you which one is failing, before it stops the line.',
      },
      {
        title: 'Picking and packing',
        text: 'An arm with a camera that finds the part, works out how to hold it and puts it where it belongs.',
      },
      {
        title: 'Inspection from the air',
        text: 'A drone that flies the same route every week and reports only what has changed.',
      },
      {
        title: 'Cameras that decide',
        text: 'Video understood on the camera itself, so there’s no delay, no bandwidth bill and no footage leaving the site.',
      },
    ],
    skip: 'If the job happens once a month, a person with a trolley wins. Robots pay off on work that is frequent, dull or dangerous. Many problems that sound like robotics turn out to need one good sensor.',
    questions: [
      {
        question: 'What is edge AI?',
        answer:
          'AI that runs on the device where the data is created, such as a camera, a phone or a machine, and not in a distant data centre. It replies faster, keeps private data close and carries on working offline.',
      },
      {
        question: 'Can a small chip really run AI?',
        answer:
          'Yes. With TinyML, a trained model is shrunk until it fits on a microcontroller that runs on a battery. It won’t hold a conversation, but it can recognise a sound, a movement or a failing part.',
      },
      {
        question: 'Do we need a robot to test the idea?',
        answer:
          'Not at first. The robot and its surroundings can be simulated, and the software can make its early mistakes there, where nothing breaks.',
      },
      {
        question: 'Does it work without the internet?',
        answer:
          'It can be designed to. Decisions are made on the device, and results are sent when a connection comes back.',
      },
    ],
    related: ['computer-vision', 'machine-learning', 'ai-infrastructure'],
  },
  'custom-development': {
    searchTitle: 'AI Software Development and Integration',
    searchDescription:
      'Web apps, mobile apps, APIs, dashboards and ERP or CRM integration that put AI to work inside the systems your team already uses. Built in Hyderabad.',
    headline: 'AI software, built around your business.',
    examples: [
      {
        title: 'Apps with AI inside',
        text: 'Web and mobile apps designed so that somebody new can finish the job without a manual.',
      },
      {
        title: 'Joined-up systems',
        text: 'Your ERP, CRM, accounts and spreadsheets connected, so nobody types the same number into three screens.',
      },
      {
        title: 'Dashboards in plain words',
        text: 'What changed, why it changed and what to look at first, on one screen.',
      },
      {
        title: 'A pilot before a project',
        text: 'A small working version on real data, to find out whether the idea holds up before you spend properly on it.',
      },
    ],
    skip: 'If a product you can buy does eighty per cent of what you need, buy it. Build your own when the missing twenty per cent is the part that makes your business different.',
    questions: [
      {
        question: 'Can you add AI to software we already have?',
        answer:
          'In most cases. The model sits behind an API and your existing software calls it, so users keep the screens they know and gain a new button or a better answer.',
      },
      {
        question: 'What if our old system has no API?',
        answer:
          'There are ways round it: reading from the database, exchanging files on a schedule, or process robots that work the screens like a person would. The last is the most fragile, so it’s the last to try.',
      },
      {
        question: 'How much does an AI project cost?',
        answer:
          'It depends on three things: the state of your data, the number of systems to connect and how right the answer has to be. A pilot is the cheapest way to find out, because it turns guesses about all three into facts.',
      },
      {
        question: 'How long does it take?',
        answer:
          'A pilot is usually a matter of weeks. A finished product takes longer, and most of that time goes on the last stretch: unusual cases, security, and training the people who will use it.',
      },
    ],
    related: ['ai-agents', 'machine-learning', 'ai-infrastructure'],
  },
  'ai-infrastructure': {
    searchTitle: 'MLOps and AI Infrastructure Services',
    searchDescription:
      'Model deployment, MLOps and LLMOps, GPU computing, vector databases, data pipelines and private hosting, in the cloud or on your own servers.',
    headline: 'AI infrastructure that stays fast.',
    examples: [
      {
        title: 'From one laptop to live',
        text: 'A model that works on a researcher’s machine, packaged, tested and running where your customers can reach it.',
      },
      {
        title: 'Models on your own servers',
        text: 'Open language models hosted privately, for any organisation whose data has to stay put.',
      },
      {
        title: 'Smaller bills',
        text: 'Models compressed, requests batched and idle machines switched off, so cost follows use.',
      },
      {
        title: 'Data that turns up on time',
        text: 'Pipelines that collect, clean and check your data every day, and say so when something is missing.',
      },
    ],
    skip: 'If you have one model and a handful of users, a managed API is enough. Buying graphics cards before you have traffic is an expensive way to feel ready.',
    questions: [
      {
        question: 'What is MLOps?',
        answer:
          'The habits and tools that keep a model healthy after launch: versioning, automatic tests, monitoring and retraining. LLMOps is the same idea for language models, where you also track prompts, costs and the quality of answers.',
      },
      {
        question: 'Should we use the cloud or our own servers?',
        answer:
          'Cloud is quicker to start and easier to scale up and down. Your own hardware makes sense when usage is steady and heavy, or when data isn’t allowed to leave. Plenty of organisations use both.',
      },
      {
        question: 'Why has our model become less accurate?',
        answer:
          'Probably drift. Customers, prices and habits change, while the model still remembers the world it was trained on. Monitoring catches it early, and retraining on recent data usually puts it right.',
      },
      {
        question: 'What is a vector database?',
        answer:
          'A store that finds things by meaning instead of by exact words. Each document becomes a list of numbers, and similar ideas end up close together. It’s what lets an assistant find the right paragraph in ten thousand pages.',
      },
    ],
    related: ['ai-security', 'machine-learning', 'generative-ai'],
  },
  'ai-security': {
    searchTitle: 'AI Security, Guardrails and Red Teaming',
    searchDescription:
      'Guardrails, red teaming, prompt injection defence, hallucination checks, bias testing and privacy for AI systems, planned before the first line of code.',
    headline: 'AI security, from the first line of code.',
    examples: [
      {
        title: 'An attack from a friend',
        text: 'We try to trick your assistant into leaking data or breaking its rules, then close the gaps we find.',
      },
      {
        title: 'Rules it can’t talk its way around',
        text: 'Checks outside the model on what goes in and what comes out, so one clever message isn’t enough.',
      },
      {
        title: 'Decisions you can explain',
        text: 'A record of what was asked, what was answered and why, for the customer who complains and the auditor who visits.',
      },
      {
        title: 'Private data kept private',
        text: 'Names and numbers removed before they reach a model, access limited and everything encrypted.',
      },
    ],
    skip: 'If your tool only summarises public web pages, a light check will do. The effort should match the harm: the more a system knows or is allowed to do, the harder it should be tested.',
    questions: [
      {
        question: 'What is prompt injection?',
        answer:
          'Hidden instructions inside something a model reads, such as a web page, an email or a PDF, that try to make it disobey you. No single filter stops every attempt. The real protection is limiting what the model is able to do.',
      },
      {
        question: 'What is AI red teaming?',
        answer:
          'Attacking your own system on purpose, before somebody else does. Testers try to extract private data, get round the rules and produce harmful answers, and every success becomes something to fix.',
      },
      {
        question: 'How does India’s data protection law affect AI?',
        answer:
          'The Digital Personal Data Protection Act expects a clear purpose, valid consent or another lawful reason, reasonable security, and a way for people to have their data corrected or erased. A system can be designed for that from the start. Your lawyer should have the final word.',
      },
      {
        question: 'Can we trust what the model says?',
        answer:
          'Trust it as far as you’ve measured it. A test set with known answers, run after every change, tells you how often it’s right and where it goes wrong. That’s worth more than any promise, including ours.',
      },
    ],
    related: ['ai-infrastructure', 'ai-agents', 'generative-ai'],
  },
};

export const studentQuestions: Question[] = [
  {
    question: 'Will you do my project for me?',
    answer:
      'No, and it wouldn’t help you in the viva. We explain, review your code and get you past the point where you’re stuck. The work, and the credit for it, stay yours.',
  },
  {
    question: 'I don’t know any machine learning yet. Is that a problem?',
    answer:
      'No. If you can write a little Python, you can start. If you can’t, that’s where we begin. A small project you understand completely is worth more than a big one you can’t explain.',
  },
  {
    question: 'How do I choose a final-year project topic?',
    answer:
      'Pick a real problem close to you, check that the data exists, and make sure you can measure whether you’ve solved it. A narrow question answered well beats a grand one left half finished.',
  },
  {
    question: 'Can you help me publish a research paper?',
    answer:
      'We can help you find the gap, design a fair experiment and write it up clearly. Nobody honest can promise acceptance, because that decision belongs to the reviewers.',
  },
];
