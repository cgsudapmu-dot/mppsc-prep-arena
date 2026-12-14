export interface DayPlanEntry {
  day: number;
  title: string;
  subtitle: string;
  topicCodes: string[];
}

export const DAY_PLANS: DayPlanEntry[] = [
  {
    day: 1,
    title: 'MP Dynasties & Heritage',
    subtitle: 'Unit 1 · History & Culture of MP',
    topicCodes: ['MPH_1_1', 'MPH_1_2', 'MPH_1_3', 'MPH_1_4'],
  },
  {
    day: 2,
    title: 'MP Rivers, Forests & Wildlife',
    subtitle: 'Unit 3 · Geography of MP',
    topicCodes: ['MPG_3_1', 'MPG_3_2', 'MPG_3_3', 'MPG_3_5'],
  },
  {
    day: 3,
    title: 'Fundamental Rights & Constitution',
    subtitle: 'Unit 6 · Indian Polity',
    topicCodes: ['IPE_6_1', 'IPE_6_2', 'IPE_6_5', 'IPE_6_6'],
  },
  {
    day: 4,
    title: 'MP Polity & Panchayati Raj',
    subtitle: 'Unit 5 · MP Constitutional System',
    topicCodes: ['MPE_5A_1', 'MPE_5A_2', 'MPE_5B_1', 'MPE_5B_4'],
  },
  {
    day: 5,
    title: 'Indian Freedom Struggle',
    subtitle: 'Unit 2 · History of India',
    topicCodes: ['INH_2_1', 'INH_2_2', 'INH_2_3', 'INH_2_4'],
  },
  {
    day: 6,
    title: 'Parliament & Union Executive',
    subtitle: 'Unit 6 · Governance & Economy',
    topicCodes: ['IPE_6_3', 'IPE_6_4', 'IPE_6_7', 'IPE_6_8'],
  },
  {
    day: 7,
    title: 'MP Folk Culture & Literature',
    subtitle: 'Unit 1 · Culture & Personalities',
    topicCodes: ['MPH_1_5', 'MPH_1_6', 'MPH_1_7', 'MPH_1_8'],
  },
  {
    day: 8,
    title: 'World & Indian Geography',
    subtitle: 'Unit 4 · Physical & Resources',
    topicCodes: ['IWG_4_1', 'IWG_4_2', 'IWG_4_3', 'IWG_4_6'],
  },
  {
    day: 9,
    title: 'Science, Space & Environment',
    subtitle: 'Unit 7 · Science & Technology',
    topicCodes: ['SCI_7_1', 'SCI_7_3', 'SCI_7_4', 'SCI_7_5'],
  },
  {
    day: 10,
    title: 'Constitutional & Statutory Bodies',
    subtitle: 'Unit 10 · National & MP Bodies',
    topicCodes: ['CB_10_1', 'CB_10_2', 'CB_10_3', 'CB_10_4'],
  },
  {
    day: 11,
    title: 'ICT, AI & Cyber Security',
    subtitle: 'Unit 9 · Information Tech',
    topicCodes: ['ICT_9_1', 'ICT_9_2', 'ICT_9_3', 'ICT_9_5'],
  },
  {
    day: 12,
    title: 'MP Economy & Current Affairs',
    subtitle: 'Unit 5 & 8 · Economy & CA',
    topicCodes: ['MPE_5B_2', 'MPE_5B_3', 'CA_8_1', 'CA_8_3'],
  },
  {
    day: 13,
    title: 'CSAT Reasoning & Numeracy',
    subtitle: 'Paper II · General Aptitude',
    topicCodes: ['APT_1', 'APT_2', 'APT_4', 'APT_5'],
  },
  {
    day: 14,
    title: 'Hindi Comprehension & Revision',
    subtitle: 'Paper II · Mega Revision',
    topicCodes: ['HND_1', 'APT_3', 'APT_6', 'CB_10_5'],
  },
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
      { title: 'MPPSC Unit 1 Syllabus & History Reference (Wikipedia PDF)', url: 'https://en.wikipedia.org/api/rest_v1/page/pdf/History_of_Madhya_Pradesh' },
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
