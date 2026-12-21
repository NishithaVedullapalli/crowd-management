export type Language = 'EN' | 'TE';

export type TranslationKey =
  | 'govtName' | 'tagline' | 'home' | 'about' | 'features' | 'faqs' | 'contact'
  | 'login' | 'register' | 'bookBath' | 'heroDate' | 'heroTitle' | 'heroSubtitle'
  | 'heroTagline' | 'featureDynamic' | 'featureCrowd' | 'featureEmergency'
  | 'featureMultilingual' | 'featureTitle' | 'featureSubtitle' | 'footerTogether'
  | 'helpline' | 'fullName' | 'mobile' | 'pin' | 'validMobile' | 'validPin'
  | 'createPassword' | 'confirmPassword' | 'passwordPlaceholder'
  | 'continueBooking' | 'close' | 'pilgrimLogin' | 'newRegistration'
  | 'welcome' | 'pilgrimBooking' | 'emergencySos' | 'logout' | 'sosSent'
  | 'dismiss' | 'stepDate' | 'stepGhat' | 'stepSlot' | 'stepFamily' | 'stepConfirm'
  | 'selectDate' | 'chooseGhat' | 'selectSlot' | 'familyDetails' | 'confirmation'
  | 'smartRecommended' | 'paused' | 'low' | 'moderate' | 'high' | 'spots'
  | 'reportBy' | 'slotFull' | 'placesAvailable' | 'person' | 'primary'
  | 'fullNamePlaceholder' | 'agePlaceholder' | 'gender' | 'male' | 'female'
  | 'other' | 'seniorPriority' | 'addPerson' | 'back' | 'next'
  | 'idProofType' | 'aadhaarCard' | 'voterId' | 'panCard' | 'passport'
  | 'idProofNumber' | 'aadhaarPlaceholder' | 'voterIdPlaceholder'
  | 'panPlaceholder' | 'passportPlaceholder' | 'idProofRequired'
  | 'aboutTitle' | 'aboutLine1' | 'aboutLine2' | 'aboutLine3' | 'aboutLine4' | 'aboutLine5'
  | 'faqTitle' | 'faq1Question' | 'faq1Answer' | 'faq2Question' | 'faq2Answer'
  | 'faq3Question' | 'faq3Answer' | 'faq4Question' | 'faq4Answer'
  | 'faq5Question' | 'faq5Answer' | 'faq6Question' | 'faq6Answer'
  | 'contactTitle' | 'contactSubtitle' | 'helplineCardTitle' | 'supportEmailCardTitle'
  | 'controlRoomCardTitle' | 'tollFree' | 'emergencyControlRoom' | 'controlRoomAddress'
  | 'myProfileBookings' | 'bookNewSlot' | 'profileDetails' | 'pilgrimAccountId'
  | 'registeredMobile' | 'totalPasses' | 'myBookings' | 'viewQrPass'
  | 'cancelPass' | 'cancelConfirm' | 'noBookings' | 'bookFirstSlot' | 'cancelled'
  | 'editProfile' | 'save'
  | 'ghat' | 'date' | 'reporting' | 'entryWindow' | 'qrNotice'
  | 'confirmGenerate' | 'sereneDarshan' | 'safeRoutes' | 'totalGhats'
  | 'safeCapacity' | 'govGuidelines' | 'newBooking' | 'demoSimulator'
  | 'active' | 'locked' | 'pilgrimPass' | 'bookingId' | 'queueNumber'
  | 'selectVillage' | 'searchVillage' | 'ghatCount' | 'ghatCountOne'
  | 'selectGhatInVillage' | 'selectGhatPrompt' | 'chooseVillagePrompt' | 'noGhatsFound'
  | 'individualBooking' | 'rationFamilyBooking' | 'rationCardLabel' | 'rationCardPlaceholder'
  | 'fetchRationFamily' | 'rationCardMin' | 'rationCard' | 'familyRationCardPass'
  | 'holdingArea' | 'familySafetyIds' | 'member' | 'qrActive'
  | 'qrLocked' | 'keepPass' | 'verifiedPass' | 'downloadPass'
  | 'preparingPng' | 'allGhats' | 'lowCrowdOnly' | 'rajahmundry' | 'kovvur'
  | 'allSlots' | 'morning' | 'afternoon' | 'evening';

export const translations: Record<TranslationKey, Record<Language, string>> = {
  govtName: { EN: 'Government of Andhra Pradesh · Godavari Pushkaralu 2027', TE: 'ఆంధ్రప్రదేశ్ ప్రభుత్వం · గోదావరి పుష్కరాలు 2027' },
  tagline: { EN: 'Smart Pilgrim Flow Management', TE: 'స్మార్ట్ యాత్రికుల నిర్వహణ' },
  home: { EN: 'Home', TE: 'హోమ్' },
  about: { EN: 'About', TE: 'గురించి' },
  features: { EN: 'Features', TE: 'విశేషాలు' },
  faqs: { EN: 'FAQs', TE: 'ప్రశ్నలు' },
  contact: { EN: 'Contact', TE: 'సంప్రదించండి' },
  login: { EN: 'Login', TE: 'లాగిన్' },
  register: { EN: 'New Registration', TE: 'కొత్త నమోదు' },
  bookBath: { EN: 'Book Your Holy Bath →', TE: 'పవిత్ర స్నానం బుక్ చేయండి →' },
  heroDate: { EN: '26 June – 7 July 2027 | 12 Days', TE: '26 జూన్ – 7 జూలై 2027 | 12 రోజులు' },
  heroTitle: { EN: 'Godavari Pushkaralu 2027', TE: 'గోదావరి పుష్కరాలు 2027' },
  heroSubtitle: { EN: 'Smart. Safe. Organized.', TE: 'స్మార్ట్. సురక్షితం. క్రమబద్ధం.' },
  heroTagline: { EN: 'Predict the Crowd. Prevent the Risk. Protect Every Pilgrim.', TE: 'రద్దీని అంచనా వేయండి. ప్రమాదాన్ని నివారించండి. ప్రతి యాత్రికుడిని రక్షించండి.' },
  featureDynamic: { EN: 'Dynamic Time-Slot Booking', TE: 'డైనమిక్ టైమ్-స్లాట్ బుకింగ్' },
  featureCrowd: { EN: 'Real-Time Crowd Monitoring', TE: 'రియల్-టైమ్ రద్దీ పర్యవేక్షణ' },
  featureEmergency: { EN: 'Emergency Assistance', TE: 'అత్యవసర సహాయం' },
  featureMultilingual: { EN: 'Multilingual Support', TE: 'బహుభాషా సహాయం' },
  featureTitle: { EN: 'Smart Features for a Safe and Peaceful Pushkaralu', TE: 'సురక్షితమైన పుష్కరాలకు స్మార్ట్ విశేషాలు' },
  featureSubtitle: { EN: 'An AI-powered platform to manage crowds, ensure safety and guide pilgrims.', TE: 'రద్దీ నిర్వహణ, భద్రత మరియు మార్గదర్శకానికి AI ఆధారిత వేదిక.' },
  footerTogether: { EN: 'Together for a safer Godavari Pushkaralu', TE: 'సురక్షిత గోదావరి పుష్కరాల కోసం కలిసి ముందుకు' },
  helpline: { EN: 'Government Pilgrim Assistance · Helpline 112', TE: 'ప్రభుత్వ యాత్రిక సహాయం · హెల్ప్‌లైన్ 112' },
  fullName: { EN: 'Full Name', TE: 'పూర్తి పేరు' },
  mobile: { EN: 'Mobile Number', TE: 'మొబైల్ నంబర్' },
  pin: { EN: '4-Digit Password', TE: '4-అంకెల పాస్‌వర్డ్' },
  validMobile: { EN: 'Enter a valid 10-digit Indian mobile number.', TE: 'సరైన 10 అంకెల భారతీయ మొబైల్ నంబర్ నమోదు చేయండి.' },
  validPin: { EN: 'Please enter a valid 4-digit password.', TE: 'దయచేసి సరైన 4-అంకెల పాస్‌వర్డ్ నమోదు చేయండి.' },
  createPassword: { EN: 'Create a 4-Digit Password', TE: '4-అంకెల పాస్‌వర్డ్ సృష్టించండి' },
  confirmPassword: { EN: 'Confirm 4-Digit Password', TE: '4-అంకెల పాస్‌వర్డ్ నిర్ధారించండి' },
  passwordPlaceholder: { EN: 'Enter 4-digit password', TE: '4-అంకెల పాస్‌వర్డ్ నమోదు చేయండి' },
  continueBooking: { EN: 'Continue to Booking →', TE: 'బుకింగ్‌కు కొనసాగండి →' },
  close: { EN: 'Close', TE: 'మూసివేయి' },
  pilgrimLogin: { EN: 'Pilgrim Login', TE: 'యాత్రికుడి లాగిన్' },
  newRegistration: { EN: 'New Registration', TE: 'కొత్త నమోదు' },
  welcome: { EN: 'Welcome', TE: 'స్వాగతం' },
  pilgrimBooking: { EN: 'Pilgrim Slot Booking', TE: 'యాత్రిక స్లాట్ బుకింగ్' },
  emergencySos: { EN: 'Emergency SOS', TE: 'అత్యవసర SOS' },
  logout: { EN: 'Logout', TE: 'లాగ్ అవుట్' },
  sosSent: { EN: 'Emergency help request sent to the Ghat Control Room.', TE: 'అత్యవసర సహాయ అభ్యర్థన ఘాట్ కంట్రోల్ రూముకు పంపబడింది.' },
  dismiss: { EN: 'Dismiss', TE: 'మూసివేయి' },
  stepDate: { EN: 'Select Date', TE: 'తేదీ ఎంచుకోండి' },
  stepGhat: { EN: 'Choose Ghat', TE: 'ఘాట్ ఎంచుకోండి' },
  stepSlot: { EN: 'Select Time Slot', TE: 'సమయ స్లాట్ ఎంచుకోండి' },
  stepFamily: { EN: 'Family Details', TE: 'కుటుంబ వివరాలు' },
  stepConfirm: { EN: 'Confirm', TE: 'నిర్ధారణ' },
  selectDate: { EN: 'Select Pushkaralu Date', TE: 'పుష్కర తేదీ ఎంచుకోండి' },
  chooseGhat: { EN: 'Choose Bathing Ghat', TE: 'స్నాన ఘాట్ ఎంచుకోండి' },
  selectSlot: { EN: 'Select Time Slot', TE: 'సమయ స్లాట్ ఎంచుకోండి' },
  familyDetails: { EN: 'Family Details', TE: 'కుటుంబ వివరాలు' },
  confirmation: { EN: 'Booking Confirmation', TE: 'బుకింగ్ నిర్ధారణ' },
  smartRecommended: { EN: 'Smart Recommended', TE: 'స్మార్ట్ సూచన' },
  paused: { EN: 'PAUSED', TE: 'నిలిపివేయబడింది' },
  low: { EN: 'LOW', TE: 'తక్కువ' },
  moderate: { EN: 'MODERATE', TE: 'మధ్యస్థం' },
  high: { EN: 'HIGH', TE: 'ఎక్కువ' },
  spots: { EN: 'spots', TE: 'స్థలాలు' },
  reportBy: { EN: 'Report by', TE: 'సమయానికి హాజరు' },
  slotFull: { EN: 'Slot Full', TE: 'స్లాట్ నిండింది' },
  placesAvailable: { EN: 'places available', TE: 'స్థలాలు ఉన్నాయి' },
  person: { EN: 'Person', TE: 'వ్యక్తి' },
  primary: { EN: '(Primary)', TE: '(ప్రధాన)' },
  fullNamePlaceholder: { EN: 'Full name', TE: 'పూర్తి పేరు' },
  agePlaceholder: { EN: 'Age', TE: 'వయస్సు' },
  gender: { EN: 'Gender', TE: 'లింగం' },
  male: { EN: 'Male', TE: 'పురుషుడు' },
  female: { EN: 'Female', TE: 'స్త్రీ' },
  other: { EN: 'Other', TE: 'ఇతరం' },
  seniorPriority: { EN: 'Senior Citizen (60+) · Priority Assistance', TE: 'సీనియర్ సిటిజన్ (60+) · ప్రాధాన్య సహాయం' },
  addPerson: { EN: 'Add Person', TE: 'వ్యక్తిని జోడించండి' },
  back: { EN: 'Back', TE: 'వెనుకకు' },
  next: { EN: 'Next →', TE: 'తదుపరి →' },
  idProofType: { EN: 'ID Proof Type', TE: 'గుర్తింపు కార్డు రకం' },
  aadhaarCard: { EN: 'Aadhaar Card', TE: 'ఆధార్ కార్డు' },
  voterId: { EN: 'Voter ID', TE: 'ఓటరు గుర్తింపు కార్డు' },
  panCard: { EN: 'PAN Card', TE: 'పాన్ కార్డు' },
  passport: { EN: 'Passport', TE: 'పాస్‌పోర్ట్' },
  idProofNumber: { EN: 'ID Proof Number', TE: 'గుర్తింపు కార్డు నంబర్' },
  aadhaarPlaceholder: { EN: '12-digit Aadhaar Number', TE: '12 అంకెల ఆధార్ నంబర్' },
  voterIdPlaceholder: { EN: 'Enter Voter ID Number', TE: 'ఓటరు ID నంబర్ నమోదు చేయండి' },
  panPlaceholder: { EN: 'Enter PAN Number', TE: 'పాన్ నంబర్ నమోదు చేయండి' },
  passportPlaceholder: { EN: 'Enter Passport Number', TE: 'పాస్‌పోర్ట్ నంబర్ నమోదు చేయండి' },
  idProofRequired: { EN: 'ID proof number is required', TE: 'గుర్తింపు కార్డు నంబర్ అవసరం' },
  aboutTitle: { EN: 'About GHATSLOT & Godavari Pushkaralu 2027', TE: 'GHATSLOT & గోదావరి పుష్కరాలు 2027 గురించి' },
  aboutLine1: { EN: 'Godavari Pushkaralu is a sacred 12-day festival celebrated along the banks of the Akhanda Godavari.', TE: 'గోదావరి పుష్కరాలు అనేది అఖండ గోదావరి ఒడ్డున జరుపుకునే పవిత్ర 12-రోజుల పండుగ.' },
  aboutLine2: { EN: 'The 2027 festival will take place from 26 June to 7 July across the ghats of Rajamahendravaram and Kovvur.', TE: '2027 పుష్కరాలు జూన్ 26 నుండి జూలై 7 వరకు రాజమహేంద్రవరం మరియు కొవ్వూరు ఘాట్లలో జరగనున్నాయి.' },
  aboutLine3: { EN: 'GHATSLOT 2027 prevents overcrowding and long queues through live ghat vacancy tracking and dynamic time-slot reservations.', TE: 'GHATSLOT 2027 ప్రత్యక్ష ఘాట్ ఖాళీల ట్రాకింగ్ మరియు డైనమిక్ స్లాట్ బుకింగ్ల ద్వారా రద్దీని మరియు పొడవైన క్యూలను నివారిస్తుంది.' },
  aboutLine4: { EN: 'Secure QR passes activate 30 minutes before entry and provide dedicated priority lanes for senior citizens aged 60+ and differently-abled pilgrims.', TE: 'సురక్షిత QR పాస్లు ప్రవేశానికి 30 నిమిషాల ముందు సక్రియమవుతాయి; 60+ సీనియర్ సిటిజన్లు మరియు వికలాంగ యాత్రికులకు ప్రత్యేక ప్రాధాన్య లేన్లు అందిస్తాయి.' },
  aboutLine5: { EN: 'Family safety IDs help coordinate pilgrim groups, while 24/7 emergency SOS connects directly with district authorities for rapid assistance.', TE: 'కుటుంబ భద్రత IDలు యాత్రిక సమూహాలను సమన్వయపరుస్తాయి; 24/7 అత్యవసర SOS జిల్లా అధికారులతో తక్షణ సహాయం కోసం నేరుగా అనుసంధానిస్తుంది.' },
  faqTitle: { EN: 'Frequently Asked Questions', TE: 'తరచుగా అడిగే ప్రశ్నలు' },
  faq1Question: { EN: 'Is slot booking mandatory for Godavari Pushkaralu 2027, and is there any fee?', TE: 'గోదావరి పుష్కరాలు 2027 కోసం స్లాట్ బుకింగ్ తప్పనిసరా, మరియు ఏదైనా ఫీజు ఉందా?' },
  faq1Answer: { EN: 'Slot booking through GHATSLOT 2027 is completely free of cost and strongly recommended to avoid long waiting queues and guarantee smooth entry at major bathing ghats.', TE: 'GHATSLOT 2027 ద్వారా స్లాట్ బుకింగ్ పూర్తిగా ఉచితం. పొడవైన క్యూలను నివారించి ప్రధాన ఘాట్ల వద్ద సులభంగా స్నానం చేయడానికి ముందుగా స్లాట్ బుక్ చేసుకోవడం ఎంతో మంచిది.' },
  faq2Question: { EN: 'Why is my QR code locked after booking, and when does it activate?', TE: 'బుకింగ్ తర్వాత నా QR కోడ్ ఎందుకు లాక్‌గా ఉంటుంది మరియు అది ఎప్పుడు సక్రియమవుతుంది?' },
  faq2Answer: { EN: 'To prevent overcrowding at ghat entry gates, your QR pass unlocks automatically 30 minutes prior to your scheduled entry window. Please arrive at the holding area at your reporting time.', TE: 'ఘాట్ గేట్ల వద్ద రద్దీని నివారించడానికి, మీ స్లాట్ సమయానికి సరిగ్గా 30 నిమిషాల ముందు మీ QR కోడ్ ఆటోమేటిక్‌గా అన్‌లాక్ అవుతుంది.' },
  faq3Question: { EN: 'How many family members can I book in a single pass, and what ID proofs are required?', TE: 'ఒక పాస్‌లో ఎంత మంది కుటుంబ సభ్యులను బుక్ చేయవచ్చు మరియు ఏ గుర్తింపు కార్డులు అవసరం?' },
  faq3Answer: { EN: 'You can register up to 6 members (including children and elders) in a single booking. Each pilgrim must enter a valid Government ID proof (Aadhaar, Voter ID, PAN, or Passport) for gate verification.', TE: 'ఒకే బుకింగ్‌లో గరిష్టంగా 6 గురు కుటుంబ సభ్యులను చేర్చవచ్చు. గేట్ వద్ద తనిఖీ కోసం ప్రతి ఒక్కరి ప్రభుత్వ గుర్తింపు కార్డు (ఆధార్, ఓటర్ ID, పాన్ లేదా పాస్‌పోర్ట్) వివరాలు నమోదు చేయాలి.' },
  faq4Question: { EN: 'What special facilities are available for Senior Citizens (60+) and differently-abled pilgrims?', TE: 'సీనియర్ సిటిజన్లు (60+) మరియు వికలాంగ యాత్రికులకు ఏ ప్రత్యేక సౌకర్యాలు అందుబాటులో ఉన్నాయి?' },
  faq4Answer: { EN: 'Any pilgrim aged 60 or above is automatically assigned Priority Status, granting access to shaded priority holding areas, shorter walking routes, and wheelchair assistance at the ghats.', TE: '60 ఏళ్లు లేదా అంతకంటే ఎక్కువ వయస్సు ఉన్న యాత్రికులకు ఆటోమేటిక్‌గా ప్రాధాన్యత (Priority) లభిస్తుంది, దీని ద్వారా ప్రత్యేక హోల్డింగ్ ఏరియా మరియు వీల్‌చైర్ సదుపాయం అందుబాటులో ఉంటాయి.' },
  faq5Question: { EN: 'What if my chosen ghat is marked "PAUSED" or shows high crowd density?', TE: 'నా గైడ్ చేసిన ఘాట్ "PAUSED" లేదా అధిక రద్దీగా ఉంటే ఏమి చేయాలి?' },
  faq5Answer: { EN: 'When a ghat reaches safe capacity limits, entry is temporarily paused by authorities. You can immediately choose one of the "Smart Recommended" low-crowd ghats nearby with live vacancy.', TE: 'ఏదైనా ఘాట్ సురక్షిత సామర్థ్యానికి చేరుకున్నప్పుడు తాత్కాలికంగా ప్రవేశం నిలిపివేయబడుతుంది. అప్పుడు సమీపంలో తక్కువ రద్దీ ఉన్న "Smart Recommended" ఘాట్లను ఎంచుకోవచ్చు.' },
  faq6Question: { EN: 'How does the Emergency SOS button work inside the portal?', TE: 'పోర్టల్లో అత్యవసర SOS బటన్ ఎలా పనిచేస్తుంది?' },
  faq6Answer: { EN: 'Tapping the red SOS button immediately alerts the Rajahmundry District Control Room, nearest Ghat Police outpost, and medical response teams for rapid assistance.', TE: 'ఎరుపు రంగు SOS బటన్‌ను నొక్కడం ద్వారా రాజమండ్రి కంట్రోల్ రూమ్, సమీప ఘాట్ పోలీసులకు మరియు వైద్య బృందాలకు తక్షణ అత్యవసర సమాచారం అందుతుంది.' },
  contactTitle: { EN: 'Contact Us • 24/7 Pilgrim Helpdesk', TE: 'సంప్రదించండి • 24/7 యాత్రికుల సహాయ కేంద్రం' },
  contactSubtitle: { EN: 'If you have any queries regarding slot booking, QR pass activation, or ghat assistance, feel free to contact us:', TE: 'స్లాట్ బుకింగ్, QR పాస్ లేదా ఘాట్ సహాయానికి సంబంధించి ఏవైనా సందేహాలు ఉంటే మమ్మల్ని సంప్రదించండి:' },
  helplineCardTitle: { EN: '24/7 Toll-Free Helpline & Emergency', TE: '24/7 ఉచిత సహాయ నంబర్ & అత్యవసరం' },
  supportEmailCardTitle: { EN: 'Official Support Email', TE: 'అధికారిక సహాయ ఇమెయిల్' },
  controlRoomCardTitle: { EN: 'District Control Room Address', TE: 'జిల్లా కంట్రోల్ రూమ్ చిరునామా' },
  tollFree: { EN: 'Toll-Free', TE: 'ఉచిత హెల్ప్‌లైన్' },
  emergencyControlRoom: { EN: 'Emergency Control Room', TE: 'అత్యవసర కంట్రోల్ రూమ్' },
  controlRoomAddress: { EN: 'Pushkaralu Command & Control Centre, Collectorate Complex, Rajamahendravaram, Andhra Pradesh', TE: 'పుష్కర కమాండ్ & కంట్రోల్ సెంటర్, కలెక్టరేట్ కాంప్లెక్స్, రాజమహేంద్రవరం, ఆంధ్రప్రదేశ్' },
  myProfileBookings: { EN: 'My Profile & Bookings', TE: 'నా వివరాలు & బుకింగ్స్' },
  bookNewSlot: { EN: '+ Book New Slot', TE: '+ కొత్త స్లాట్ బుక్ చేయండి' },
  profileDetails: { EN: 'Profile Details', TE: 'ప్రొఫైల్ వివరాలు' },
  pilgrimAccountId: { EN: 'Pilgrim Account ID', TE: 'యాత్రిక ఖాతా ID' },
  registeredMobile: { EN: 'Registered Mobile Number', TE: 'నమోదిత మొబైల్ నంబర్' },
  totalPasses: { EN: 'Total Passes Booked', TE: 'మొత్తం పాస్‌లు బుక్ చేయబడ్డాయి' },
  myBookings: { EN: 'My Bookings & QR Passes', TE: 'నా బుకింగ్స్ & QR పాస్‌లు' },
  viewQrPass: { EN: 'View & Download QR Pass', TE: 'QR పాస్ చూడండి & డౌన్‌లోడ్ చేయండి' },
  cancelPass: { EN: 'Cancel Pass', TE: 'పాస్ రద్దు చేయండి' },
  cancelConfirm: { EN: 'Are you sure you want to cancel this pass?', TE: 'ఈ పాస్‌ను రద్దు చేయాలని ఖచ్చితంగా ఉన్నారా?' },
  noBookings: { EN: 'You have not booked any pilgrim passes yet.', TE: 'మీరు ఇంకా ఏ యాత్రిక పాస్‌లను బుక్ చేయలేదు.' },
  bookFirstSlot: { EN: 'Book Your First Holy Bath Slot →', TE: 'మీ మొదటి పవిత్ర స్నాన స్లాట్‌ను బుక్ చేయండి →' },
  cancelled: { EN: 'CANCELLED', TE: 'రద్దయింది' },
  editProfile: { EN: 'Edit Profile Details', TE: 'ప్రొఫైల్ వివరాలను సవరించండి' },
  save: { EN: 'Save', TE: 'సేవ్ చేయండి' },
  ghat: { EN: 'GHAT', TE: 'ఘాట్' },
  date: { EN: 'DATE', TE: 'తేదీ' },
  reporting: { EN: 'REPORTING', TE: 'హాజరు సమయం' },
  entryWindow: { EN: 'ENTRY WINDOW', TE: 'ప్రవేశ సమయం' },
  qrNotice: { EN: 'The QR pass unlocks 30 minutes before the selected slot.', TE: 'ఎంచుకున్న స్లాట్‌కు 30 నిమిషాలు ముందు QR పాస్ అన్లాక్ అవుతుంది.' },
  confirmGenerate: { EN: 'Confirm & Generate QR', TE: 'నిర్ధారించి QR రూపొందించండి' },
  sereneDarshan: { EN: 'A Serene Godavari Darshan', TE: 'సుందర గోదావరి దర్శనం' },
  safeRoutes: { EN: 'Safe routes · Guided bathing · Family assistance', TE: 'సురక్షిత మార్గాలు · మార్గదర్శక స్నానం · కుటుంబ సహాయం' },
  totalGhats: { EN: 'Total Ghats', TE: 'మొత్తం ఘాట్లు' },
  safeCapacity: { EN: 'Safe Capacity', TE: 'సురక్షిత సామర్థ్యం' },
  govGuidelines: { EN: 'As per Govt. Guidelines', TE: 'ప్రభుత్వ మార్గదర్శకాల ప్రకారం' },
  newBooking: { EN: 'New Booking', TE: 'కొత్త బుకింగ్' },
  demoSimulator: { EN: 'Govt Demo Simulator', TE: 'ప్రభుత్వ డెమో సిములేటర్' },
  active: { EN: 'ACTIVE', TE: 'సక్రియం' },
  locked: { EN: 'LOCKED', TE: 'లాక్ చేయబడింది' },
  pilgrimPass: { EN: 'GHATSLOT - Pilgrim Pass', TE: 'GHATSLOT - యాత్రిక పాస్' },
  bookingId: { EN: 'BOOKING ID', TE: 'బుకింగ్ ID' },
  selectVillage: { EN: '1. Select Village / Town', TE: '1. గ్రామం / పట్టణం ఎంచుకోండి' },
  searchVillage: { EN: 'Search village or town...', TE: 'గ్రామం లేదా పట్టణం వెతకండి...' },
  ghatCount: { EN: 'Ghats', TE: 'ఘాట్లు' },
  ghatCountOne: { EN: 'Ghat', TE: 'ఘాట్' },
  selectGhatInVillage: { EN: '2. Select Ghat in {village}', TE: '2. {village} లోని ఘాట్ ఎంచుకోండి' },
  selectGhatPrompt: { EN: '2. Select Ghat in your village', TE: '2. మీ గ్రామంలోని ఘాట్ ఎంచుకోండి' },
  chooseVillagePrompt: { EN: 'Please select a Village / Town first to view available ghats.', TE: 'అందుబాటులోని ఘాట్లను చూడటానికి ముందుగా గ్రామం / పట్టణాన్ని ఎంచుకోండి.' },
  noGhatsFound: { EN: 'No ghats found in this village.', TE: 'ఈ గ్రామంలో ఘాట్లు దొరకలేదు.' },
  individualBooking: { EN: 'Individual Pilgrim Entry', TE: 'వ్యక్తిగత వివరాలు' },
  rationFamilyBooking: { EN: 'Family Booking via Ration Card', TE: 'రేషన్ కార్డు ద్వారా కుటుంబ బుకింగ్' },
  rationCardLabel: { EN: 'Ration Card / AP Rice Card Number', TE: 'రేషన్ కార్డు / AP రైస్ కార్డు నంబర్' },
  rationCardPlaceholder: { EN: 'Enter 12-digit Ration / Rice Card Number', TE: '12-అంకెల రేషన్ / రైస్ కార్డు నంబర్ నమోదు చేయండి' },
  fetchRationFamily: { EN: 'Fetch / Auto-Fill Family Members', TE: 'కుటుంబ సభ్యులను తీసుకొని నమోదు చేయండి' },
  rationCardMin: { EN: 'Enter a valid Ration Card number with at least 8 characters.', TE: 'కనీసం 8 అక్షరాలతో సరైన రేషన్ కార్డు నంబర్ నమోదు చేయండి.' },
  rationCard: { EN: 'Ration Card', TE: 'రేషన్ కార్డు' },
  familyRationCardPass: { EN: 'Family Ration Card Pass', TE: 'కుటుంబ రేషన్ కార్డు పాస్' },
  queueNumber: { EN: 'QUEUE NUMBER', TE: 'క్యూనంబర్' },
  holdingArea: { EN: 'HOLDING AREA', TE: 'హోల్డింగ్ ప్రాంతం' },
  familySafetyIds: { EN: 'Family Safety IDs', TE: 'కుటుంబ భద్రత IDలు' },
  member: { EN: 'Member', TE: 'సభ్యుడు' },
  qrActive: { EN: 'QR ACTIVE', TE: 'QR సక్రియం' },
  qrLocked: { EN: 'QR Unlocks 30 Mins Before Slot', TE: 'స్లాటుకు 30 నిమిషాల ముందు QR అన్లాక్ అవుతుంది' },
  keepPass: { EN: 'Keep this pass ready before your reporting time', TE: 'హాజరు సమయానికి ముందు ఈ పాస్ సిద్ధంగా ఉంచండి' },
  verifiedPass: { EN: 'Verified entry pass · GHATSLOT 2027 · Godavari Pushkaralu', TE: 'ధృవీకరించిన ప్రవేశ పాస్ · GHATSLOT 2027 · గోదావరి పుష్కరాలు' },
  downloadPass: { EN: 'Download Pilgrim Pass (PNG)', TE: 'యాత్రిక పాస్ డౌన్‌లోడ్ (PNG)' },
  preparingPng: { EN: 'Preparing PNG...', TE: 'PNG సిద్ధమవుతోంది...' },
  allGhats: { EN: 'All Ghats', TE: 'అన్ని ఘాట్లు' },
  lowCrowdOnly: { EN: 'Low Crowd Only', TE: 'తక్కువ రద్దీ మాత్రమే' },
  rajahmundry: { EN: 'Rajahmundry', TE: 'రాజమహేంద్రవరం' },
  kovvur: { EN: 'Kovvur', TE: 'కొవ్వూరు' },
  allSlots: { EN: 'All', TE: 'అన్నీ' },
  morning: { EN: 'Morning', TE: 'ఉదయం' },
  afternoon: { EN: 'Afternoon', TE: 'మధ్యాహ్నం' },
  evening: { EN: 'Evening', TE: 'సాయంత్రం' },
};

export function t(lang: Language, key: TranslationKey): string {
  return translations[key][lang];
}
