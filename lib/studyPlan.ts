export interface DayPlanEntry {
  day: number;
  phase: 1 | 2 | 3;
  title: string;
  subtitle: string;
  topicCodes: string[];
  isSprint?: boolean;
}

const ORDERED_TOPICS: Array<{ code: string; title: string; subtitle: string }> = [
  // Phase 1: Foundation & MP Core (Days 1–35)
  { code: 'MPH_1_1', title: 'Major Dynasties of MP', subtitle: 'Unit 1 · MP History' },
  { code: 'MPH_1_2', title: 'MP in Freedom Movement', subtitle: 'Unit 1 · MP History' },
  { code: 'MPH_1_3', title: 'Arts & Sculpture of MP', subtitle: 'Unit 1 · MP Culture' },
  { code: 'MPH_1_4', title: 'Tribes & Dialects of MP', subtitle: 'Unit 1 · MP Culture' },
  { code: 'MPH_1_5', title: 'Folk Music, Arts & Literature', subtitle: 'Unit 1 · MP Culture' },
  { code: 'MPH_1_6', title: 'Littérateurs of MP', subtitle: 'Unit 1 · MP Literature' },
  { code: 'MPH_1_7', title: 'Religious & Tourist Places', subtitle: 'Unit 1 · MP Heritage' },
  { code: 'MPH_1_8', title: 'Tribal Personalities of MP', subtitle: 'Unit 1 · MP Personalities' },
  { code: 'MPG_3_1', title: 'Forests, Wildlife & Rivers of MP', subtitle: 'Unit 3 · MP Geography' },
  { code: 'MPG_3_2', title: 'Climate of MP', subtitle: 'Unit 3 · MP Geography' },
  { code: 'MPG_3_3', title: 'Minerals & Natural Resources', subtitle: 'Unit 3 · MP Geography' },
  { code: 'MPG_3_4', title: 'Transport in MP', subtitle: 'Unit 3 · MP Geography' },
  { code: 'MPG_3_5', title: 'Irrigation & Power Projects', subtitle: 'Unit 3 · MP Geography' },
  { code: 'MPG_3_6', title: 'Agriculture & Agro-Industries', subtitle: 'Unit 3 · MP Geography' },
  { code: 'MPE_5A_1', title: 'Governor, Assembly & HC of MP', subtitle: 'Unit 5 · MP Polity' },
  { code: 'MPE_5A_2', title: 'Panchayati Raj & Urban Admin', subtitle: 'Unit 5 · MP Polity' },
  { code: 'MPE_5B_1', title: 'Demography & Census of MP', subtitle: 'Unit 5 · MP Economy' },
  { code: 'MPE_5B_2', title: 'Economic Development of MP', subtitle: 'Unit 5 · MP Economy' },
  { code: 'MPE_5B_3', title: 'Major Industries of MP', subtitle: 'Unit 5 · MP Economy' },
  { code: 'MPE_5B_4', title: 'SC/ST & Welfare Schemes of MP', subtitle: 'Unit 5 · MP Economy' },
  { code: 'IPE_6_1', title: 'GoI Acts 1919 & 1935', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_2', title: 'Constituent Assembly & Making', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_3', title: 'Union Executive (Pres, PM, CoM)', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_4', title: 'Parliament of India', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_5', title: 'Fundamental Rights, Duties & DPSP', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_6', title: 'Constitutional Amendments', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_7', title: 'Supreme Court & Judiciary', subtitle: 'Unit 6 · Indian Polity' },
  { code: 'IPE_6_8', title: 'Indian Economy Basics', subtitle: 'Unit 6 · Economy' },
  { code: 'IPE_6_9', title: 'Industry & Foreign Trade', subtitle: 'Unit 6 · Economy' },
  { code: 'IPE_6_10', title: 'RBI, SEBI & Financial Bodies', subtitle: 'Unit 6 · Economy' },
  { code: 'INH_2_1', title: 'Ancient India (Harappan–10th c.)', subtitle: 'Unit 2 · Indian History' },
  { code: 'INH_2_2', title: 'Medieval India (11th–18th c.)', subtitle: 'Unit 2 · Indian History' },
  { code: 'INH_2_3', title: 'Socio-Religious Reform Movements', subtitle: 'Unit 2 · Indian History' },
  { code: 'INH_2_4', title: 'Indian Independence Struggle', subtitle: 'Unit 2 · Indian History' },
  { code: 'INH_2_5', title: 'Post-Independence Integration', subtitle: 'Unit 2 · Indian History' },

  // Phase 2: Complete Syllabus & Deep Mastery (Days 36–70)
  { code: 'IWG_4_1', title: 'Physical Geography', subtitle: 'Unit 4 · Geography' },
  { code: 'IWG_4_2', title: 'Natural Resources (India & World)', subtitle: 'Unit 4 · Geography' },
  { code: 'IWG_4_3', title: 'Social Geography & Demography', subtitle: 'Unit 4 · Geography' },
  { code: 'IWG_4_4', title: 'Economic Geography', subtitle: 'Unit 4 · Geography' },
  { code: 'IWG_4_5', title: 'Continents, Oceans & Rivers', subtitle: 'Unit 4 · World Geo' },
  { code: 'IWG_4_6', title: 'Conventional & Non-Conv. Energy', subtitle: 'Unit 4 · Energy' },
  { code: 'SCI_7_1', title: 'Physics Basics for Prelims', subtitle: 'Unit 7 · Science' },
  { code: 'SCI_7_2', title: 'Chemistry Basics', subtitle: 'Unit 7 · Science' },
  { code: 'SCI_7_3', title: 'Biology: Cell, Nutrition & Diseases', subtitle: 'Unit 7 · Science' },
  { code: 'SCI_7_4', title: 'ISRO & Indian Space Tech', subtitle: 'Unit 7 · Space Tech' },
  { code: 'SCI_7_5', title: 'Environment & Biodiversity', subtitle: 'Unit 7 · Environment' },
  { code: 'SCI_7_6', title: 'Pollution & Disaster Management', subtitle: 'Unit 7 · Environment' },
  { code: 'SCI_7_7', title: 'Health Policy, AYUSH & Vaccines', subtitle: 'Unit 7 · Health' },
  { code: 'SCI_7_8', title: 'Biotech, AI, Robotics & Patents', subtitle: 'Unit 7 · Emerging Tech' },
  { code: 'SCI_7_9', title: 'Energy Sources & Conservation', subtitle: 'Unit 7 · Energy' },
  { code: 'CB_10_1', title: 'Election Commission (ECI & SEC)', subtitle: 'Unit 10 · Bodies' },
  { code: 'CB_10_2', title: 'UPSC & MPPSC', subtitle: 'Unit 10 · Bodies' },
  { code: 'CB_10_3', title: 'CAG, NITI Aayog & Finance Comm.', subtitle: 'Unit 10 · Bodies' },
  { code: 'CB_10_4', title: 'NHRC, NCW, NCPCR, NCSC, NCST', subtitle: 'Unit 10 · Commissions' },
  { code: 'CB_10_5', title: 'CVC, CIC, Lokpal & NGT', subtitle: 'Unit 10 · Statutory Bodies' },
  { code: 'ICT_9_1', title: 'Electronics & ICT Basics', subtitle: 'Unit 9 · ICT' },
  { code: 'ICT_9_2', title: 'Robotics, AI & Cyber Security', subtitle: 'Unit 9 · ICT' },
  { code: 'ICT_9_3', title: 'E-Governance & Digital India', subtitle: 'Unit 9 · ICT' },
  { code: 'ICT_9_4', title: 'Internet & Social Networking', subtitle: 'Unit 9 · ICT' },
  { code: 'ICT_9_5', title: 'E-Commerce Platforms', subtitle: 'Unit 9 · ICT' },
  { code: 'CA_8_1', title: 'Important Personalities & Places', subtitle: 'Unit 8 · Current Affairs' },
  { code: 'CA_8_2', title: 'National & International Events', subtitle: 'Unit 8 · Current Affairs' },
  { code: 'CA_8_3', title: 'MP Current Affairs Focus', subtitle: 'Unit 8 · MP CA' },
  { code: 'CA_8_4', title: 'Sports Institutes & Awards', subtitle: 'Unit 8 · Sports' },
  { code: 'APT_1', title: 'Comprehension Practice', subtitle: 'Paper II · CSAT' },
  { code: 'APT_2', title: 'Logical Reasoning & Analytics', subtitle: 'Paper II · CSAT' },
  { code: 'APT_3', title: 'Decision Making & Problem Solving', subtitle: 'Paper II · CSAT' },
  { code: 'APT_4', title: 'General Mental Ability', subtitle: 'Paper II · CSAT' },
  { code: 'APT_5', title: 'Basic Numeracy (Class X)', subtitle: 'Paper II · CSAT' },
  { code: 'APT_6', title: 'Data Interpretation (Charts/Tables)', subtitle: 'Paper II · CSAT' },
];

const SPRINT_DAYS: Array<{ title: string; subtitle: string; topicCodes: string[] }> = [
  { title: 'Weakest Topics Sprint #1', subtitle: 'Final 20 Days · MP History & Culture MCQs', topicCodes: ['MPH_1_1', 'MPH_1_4'] },
  { title: 'Weakest Topics Sprint #2', subtitle: 'Final 20 Days · MP Geography & Rivers', topicCodes: ['MPG_3_1', 'MPG_3_5'] },
  { title: 'Full Mock & Analysis #1', subtitle: 'Final 20 Days · Paper I + Error Review', topicCodes: ['IPE_6_5', 'MPE_5A_1'] },
  { title: 'Polity Articles & Amendments', subtitle: 'Final 20 Days · High-Yield Revision', topicCodes: ['IPE_6_3', 'IPE_6_6'] },
  { title: 'MP Schemes & Economy Drill', subtitle: 'Final 20 Days · MP Specific MCQs', topicCodes: ['MPE_5B_2', 'MPE_5B_4'] },
  { title: 'Constitutional Bodies Rapid Fire', subtitle: 'Final 20 Days · Unit 10 Revision', topicCodes: ['CB_10_1', 'CB_10_3'] },
  { title: 'Full Mock & Analysis #2', subtitle: 'Final 20 Days · Paper I & II Drill', topicCodes: ['SCI_7_4', 'SCI_7_5'] },
  { title: 'Freedom Struggle & Tribes', subtitle: 'Final 20 Days · History & Culture', topicCodes: ['MPH_1_2', 'INH_2_4'] },
  { title: 'ICT, AI & E-Governance MCQs', subtitle: 'Final 20 Days · Unit 9 Sprint', topicCodes: ['ICT_9_2', 'ICT_9_3'] },
  { title: 'MP Current Affairs & Sports', subtitle: 'Final 20 Days · Unit 8 Revision', topicCodes: ['CA_8_3', 'CA_8_4'] },
  { title: 'Full Mock & Analysis #3', subtitle: 'Final 20 Days · Error Notebook SRS', topicCodes: ['IWG_4_1', 'MPG_3_3'] },
  { title: 'CSAT Numeracy & Reasoning', subtitle: 'Final 20 Days · Paper II Qualifying', topicCodes: ['APT_2', 'APT_5'] },
  { title: 'Hindi Passage & Comprehension', subtitle: 'Final 20 Days · Paper II Hindi', topicCodes: ['HND_1', 'APT_1'] },
  { title: 'Economy, RBI & Trade Drill', subtitle: 'Final 20 Days · Unit 6 Economy', topicCodes: ['IPE_6_8', 'IPE_6_10'] },
  { title: 'Environment & Disaster MCQs', subtitle: 'Final 20 Days · Unit 7 Revision', topicCodes: ['SCI_7_5', 'SCI_7_6'] },
  { title: 'Full Mock & Analysis #4', subtitle: 'Final 20 Days · Exam Simulation', topicCodes: ['MPH_1_3', 'MPE_5A_2'] },
  { title: 'Statutory Commissions Revision', subtitle: 'Final 20 Days · Unit 10 Quick Check', topicCodes: ['CB_10_4', 'CB_10_5'] },
  { title: 'MP Personalities & Folk Arts', subtitle: 'Final 20 Days · Unit 1 Final Polish', topicCodes: ['MPH_1_5', 'MPH_1_8'] },
  { title: 'SRS Weakest Cards Marathon', subtitle: 'Final 20 Days · Zero-Error Polish', topicCodes: ['IPE_6_4', 'CA_8_2'] },
  { title: 'Final Prelims Ready Boss Day', subtitle: 'Final 20 Days · Calm & Confident!', topicCodes: ['MPH_1_1', 'IPE_6_5'] },
];

export const DAY_PLANS: DayPlanEntry[] = [
  ...ORDERED_TOPICS.map((t, idx) => {
    const day = idx + 1;
    // Pick 2-3 cohesive topics from the SAME subject prefix (e.g. MPH_, MPG_, IPE_, etc.)
    const prefix = t.code.split('_')[0];
    const sameSubject = ORDERED_TOPICS.filter((item) => item.code.startsWith(prefix));
    const pos = sameSubject.findIndex((item) => item.code === t.code);
    const codes = Array.from(
      new Set([
        t.code,
        sameSubject[(pos + 1) % sameSubject.length].code,
        ...(sameSubject.length > 2 ? [sameSubject[(pos + 2) % sameSubject.length].code] : []),
      ])
    );
    return {
      day,
      phase: (day <= 35 ? 1 : 2) as 1 | 2,
      title: t.title,
      subtitle: t.subtitle,
      topicCodes: codes,
    };
  }),
  ...SPRINT_DAYS.map((s, idx) => ({
    day: 71 + idx,
    phase: 3 as const,
    title: s.title,
    subtitle: s.subtitle,
    topicCodes: s.topicCodes,
    isSprint: true,
  })),
];

export interface CuratedTopicStudy {
  notes_en: string;
  notes_hi: string;
  wikiQuery: string;
  videos: Array<{ title: string; youtubeId: string; query?: string }>;
  pdfs: Array<{ title: string; url: string }>;
}

export const CURATED_TOPIC_STUDY: Record<string, CuratedTopicStudy> = {
  MPH_1_1: {
    wikiQuery: 'Khajuraho Chandela dynasty Madhya Pradesh',
    notes_en: `### Major Dynasties of Madhya Pradesh (Prelims High-Yield)

- **Maurya & Shunga Era**: Emperor Ashoka served as Governor of **Avanti (Ujjain)** before becoming emperor; built the **Sanchi Stupa (Raisen)**. Pushyamitra Shunga & Agnimitra (Malwa/Vidisha — *Malavikagnimitram*).
- **Satavahanas & Sakas**: Western Kshatrapas (Rudradaman I, Junagadh inscription) and Satavahanas (Gautamiputra Satakarni) contested Malwa.
- **Guptas (4th–6th c. AD)**: Samudragupta's Prayag Prashasti mentions MP regions; **Udayagiri Caves (Vidisha)** and **Bagh Caves (Dhar)** belong to the Gupta period; Eran inscription (Sagar, 510 AD) has the earliest epigraphic evidence of Sati.
- **Parmaras of Malwa (9th–14th c.)**: Capital **Dhar** (originally Ujjain). **Raja Bhoj** (1010–1055 AD) founded **Bhojpur** (Shiva temple) & Bhojtal (Bhopal), authored *Samarangana Sutradhara* & *Ayurveda Sarvasva*, and established Bhojshala in Dhar.
- **Chandelas of Jejakabhukti (Bundelkhand)**: Capital **Khajuraho** & Mahoba. Built the **Khajuraho Group of Temples** (950–1050 AD, UNESCO 1986) — Kandariya Mahadeva (Vidyadhara), Lakshmana Temple (Yashovarman).
- **Kalachuris of Tripuri (Jabalpur)**: Capital Tripuri (Tewar); Gangeyadeva & Karna were key rulers.
- **Tomaras of Gwalior**: **Raja Man Singh Tomar** built Gujari Mahal & Gwalior Fort structures; patronized *Man Kautuhal* (music).
- **Gond Dynasty (Garha-Mandla)**: **Rani Durgavati** (regent of Garha-Katanga) fought Akbar's general Asaf Khan (1564, Narrai Nala).
- **Marathas (Holkars & Scindias)**: **Malhar Rao Holkar** (Indore) & **Devi Ahilyabai Holkar** (Maheshwar capital, built temples across India); **Ranoji Scindia** (Ujjain → later Gwalior under Daulat Rao Scindia).`,
    notes_hi: `### मध्य प्रदेश के प्रमुख राजवंश (प्रारंभिक परीक्षा सारांश)

- **मौर्य एवं शुंग काल**: अशोक सम्राट बनने से पहले **अवंति (उज्जैन)** के राज्यपाल थे; **साँची स्तूप (रायसेन)** का निर्माण करवाया।
- **गुप्त काल**: **उदयगिरि गुफाएँ (विदिशा)** व **बाग गुफाएँ (धार)**; **एरण अभिलेख (सागर, 510 ई.)** में सती प्रथा का प्रथम अभिलेखीय साक्ष्य।
- **परमार वंश (मालवा)**: राजधानी **धार**। **राजा भोज** ने भोजपुर मंदिर व भोपाल झील बनवाई, धार में भोजशाला की स्थापना की।
- **चंदेल वंश (बुंदेलखंड)**: राजधानी **खजुराहो**। खजुराहो मंदिर (950–1050 ई., यूनेस्को 1986) — कंदरिया महादेव मंदिर (विद्याधर)।
- **गोंड वंश (गढ़ा-मंडला)**: **रानी दुर्गावती** ने 1564 में अकबर के सेनापति आसफ खान से वीरतापूर्वक युद्ध किया।
- **होल्कर एवं सिंधिया**: **देवी अहिल्याबाई होल्कर** (महेश्वर राजधानी) व ग्वालियर के **सिंधिया** शासक।`,
    videos: [
      { title: 'Major Dynasties of MP — MPPSC Unit 1 Revision', youtubeId: 'M7lc1UVf-VE', query: 'Major dynasties of Madhya Pradesh MPPSC Unit 1' },
    ],
    pdfs: [
      { title: 'MPPSC Unit 1 History Reference (Wikipedia PDF)', url: 'https://en.wikipedia.org/api/rest_v1/page/pdf/History_of_Madhya_Pradesh' },
    ],
  },
  MPH_1_2: {
    wikiQuery: 'Chandra Shekhar Azad Jhansi Rani Lakshmibai Madhya Pradesh freedom struggle',
    notes_en: `### MP in India's Freedom Movement

- **1857 Revolt in MP**: Started at **Neemuch** (3 June 1857), followed by Morar (Gwalior), Mhow, and Sagar. Key leaders: **Tatya Tope** (executed at Shivpuri, 1859), **Rani Lakshmibai** (Gwalior), **Rani Avantibai** (Ramgarh, Mandla), **Kunwar Chain Singh** (Narsinghgarh, 1824 — often called MP's first martyr), **Bhima Nayak** & **Tantya Bhil** (Nimar/Malwa tribal heroes).
- **Jhanda Satyagraha (1923)**: Started in **Jabalpur** (Town Hall, March 1923) led by Pandit Sunderlal, Subhadra Kumari Chauhan, and Nathuram Modi; later spread to Nagpur.
- **Jungle Satyagraha (1930)**: **Turia Jungle Satyagraha (Seoni)** led by Durga Shankar Mehta; **Ghoda Dongri (Betul)** led by Ganjan Singh Korku.
- **Charan Paduka Massacre (14 Jan 1931)**: Called the **"Jallianwala Bagh of MP"** — police fired on peaceful gathering at Charan Paduka ground (Chhatarpur, on Urmil river bank).
- **Tripuri Session of INC (1939)**: Held at **Tripuri (Jabalpur)** — Subhas Chandra Bose defeated Pattabhi Sitaramayya.
- **Bhopal Merger**: **1 June 1949** (Nawab Hamidullah Khan signed merger agreement).`,
    notes_hi: `### स्वतंत्रता आंदोलन में मध्य प्रदेश

- **1857 की क्रांति**: 3 जून 1857 को **नीमच** से शुरुआत। प्रमुख नेता: **तात्या टोपे** (शिवपुरी में 1859 में फांसी), **रानी अवंतीबाई** (रामगढ़), **कुँवर चैन सिंह** (प्रथम शहीद, 1824), **टंट्या भील** एवं **भीमा नायक**।
- **झंडा सत्याग्रह (1923)**: **जबलपुर** से प्रारंभ।
- **जंगल सत्याग्रह (1930)**: **टुरिया (सिवनी)** व **घोड़ाडोंगरी (बैतूल, गंजन सिंह कोरकू)**।
- **चरण पादुका कांड (14 जन 1931)**: छतरपुर — **"मध्य प्रदेश का जलियाँवाला बाग"**।
- **त्रिपुरी अधिवेशन (1939)**: जबलपुर — सुभाष चंद्र बोस अध्यक्ष बने।`,
    videos: [
      { title: 'MP in Freedom Struggle — 1857 to 1947', youtubeId: 'M7lc1UVf-VE', query: 'Contribution of Madhya Pradesh in Freedom Movement MPPSC' },
    ],
    pdfs: [
      { title: 'Charan Paduka & MP Freedom Movement PDF', url: 'https://en.wikipedia.org/api/rest_v1/page/pdf/Indian_independence_movement' },
    ],
  },
  MPH_1_3: {
    wikiQuery: 'Bhimbetka Sanchi Khajuraho Madhya Pradesh sculpture',
    notes_en: `### Major Arts, Architecture & Sculpture of MP

- **UNESCO World Heritage Sites in MP (3)**:
  1. **Khajuraho Group of Monuments (1986)** — Chhatarpur, Nagara style temples (Chandela).
  2. **Buddhist Monuments at Sanchi (1989)** — Raisen, Ashokan stupa & Toranas (gateways).
  3. **Rock Shelters of Bhimbetka (2003)** — Raisen, discovered by **V.S. Wakankar (1957–58)**, Paleolithic & Mesolithic cave paintings.
- **Udayagiri Caves (Vidisha)**: 20 rock-cut caves (Gupta era); Cave 5 has the famous **Varaha Avatar** sculpture.
- **Bagh Caves (Dhar)**: 9 Buddhist rock-cut caves on Baghini river; famous for mural paintings (contemporary to Ajanta).
- **Mandu (City of Joy, Dhar)**: Jahaz Mahal, Hindola Mahal, Rani Roopmati Pavilion, Hoshang Shah's Tomb (earliest marble building in India).
- **Orchha & Gwalior**: Jahangir Mahal (Orchha), Teli ka Mandir (Dravidian shikhara in North India), Sas-Bahu Temple (Gwalior).`,
    notes_hi: `### मध्य प्रदेश की प्रमुख कलाएँ एवं मूर्तिकला

- **यूनेस्को विश्व धरोहर स्थल (3)**:
  1. **खजुराहो मंदिर समूह (1986)** — छतरपुर, नागर शैली।
  2. **साँची स्तूप (1989)** — रायसेन, अशोक द्वारा निर्मित।
  3. **भीमबेटका शैलाश्रय (2003)** — रायसेन, वी.एस. वाकणकर द्वारा 1957–58 में खोजा गया।
- **उदयगिरि (विदिशा)**: गुफा 5 में प्रसिद्ध **वराह अवतार** प्रतिमा।
- **बाग की गुफाएँ (धार)**: बाघिनी नदी किनारे बौद्ध भित्ति चित्र।
- **मांडू (धार)**: जहाज महल, हिंडोला महल, होशंग शाह का मकबरा।`,
    videos: [
      { title: 'Architecture & UNESCO Sites of MP', youtubeId: 'M7lc1UVf-VE', query: 'Art and Architecture of Madhya Pradesh MPPSC' },
    ],
    pdfs: [
      { title: 'Khajuraho & Sanchi Heritage PDF', url: 'https://en.wikipedia.org/api/rest_v1/page/pdf/Khajuraho_Group_of_Monuments' },
    ],
  },
  MPH_1_4: {
    wikiQuery: 'Bhil Gond Baiga Sahariya tribes Madhya Pradesh',
    notes_en: `### Major Tribes & Dialects of Madhya Pradesh

- **MP has the largest ST population in India** (~21.1% of MP's population, 2011 Census).
- **Major Tribes**:
  1. **Bhil** (Largest tribe in MP): Western MP (Jhabua, Alirajpur, Dhar). Famous for **Bhagoria Haat** festival, **Pithora painting** (Pema Fatya). Sub-tribes: Bhilala, Barela, Patelia.
  2. **Gond** (2nd largest in MP, largest in India): Satpura-Vindhya belt (Mandla, Dindori, Betul). Sub-tribes: Pradhan, Agariya (iron-smelters), Ojha. Youth dormitory: *Ghotul*.
  3. **Baiga**: **PVTG** (Particularly Vulnerable Tribal Group), Mandla/Dindori/Balaghat; shifting cultivation called *Bewar* / *Dahiya*.
  4. **Sahariya**: **PVTG**, Northern MP (Sheopur, Shivpuri, Guna). Museum at Sheopur.
  5. **Bharia**: **PVTG**, famous **Patalkot** valley (Chhindwara).
  6. **Korku**: Southern MP (Betul, Khandwa, Harda); *Khamb Swang* theatre.
- **Major Dialects**: **Bundeli** (largest spoken dialect in MP), **Bagheli**, **Malwi**, **Nimadi**, **Brajbhasha** (Bhind/Morena).`,
    notes_hi: `### मध्य प्रदेश की प्रमुख जनजातियाँ एवं बोलियाँ

- **भारत में सर्वाधिक जनजातीय जनसंख्या वाला राज्य मध्य प्रदेश** (~21.1%, 2011 जनगणना)।
- **भील** (MP की सबसे बड़ी जनजाति): झाबुआ, अलीराजपुर, धार। **भगोरिया हाट**, **पिथौरा चित्रकला**।
- **गोंड** (MP में दूसरी बड़ी): मंडला, डिंडोरी, बैतूल। उपजातियाँ: अगरिया, प्रधान, ओझा।
- **विशेष पिछड़ी जनजातियाँ (PVTG — 3)**: **बैगा** (मंडला/डिंडोरी, बेवार कृषि), **सहरिया** (श्योपुर/शिवपुरी), **भारिया** (पातालकोट, छिंदवाड़ा)।
- **प्रमुख बोलियाँ**: **बुंदेली**, **बघेली**, **मालवी**, **निमाड़ी**।`,
    videos: [
      { title: 'Tribes & PVTGs of MP — Complete MPPSC Notes', youtubeId: 'M7lc1UVf-VE', query: 'Tribes of Madhya Pradesh Bhil Gond Baiga MPPSC' },
    ],
    pdfs: [
      { title: 'Tribes of Madhya Pradesh Reference PDF', url: 'https://en.wikipedia.org/api/rest_v1/page/pdf/Bhil_people' },
    ],
  },
};
