import { Copy, Lang, pick } from "./types";
type Brief = [title: string, idea: string, customer: string, problem: string, rule: string];
type Challenge = [Brief, Brief, Brief];
const library: Challenge[] = [
  [
    [
      "Mood-Sensing Socks",
      "Socks that change colour with your mood.",
      "Office workers",
      "Nobody knows when to leave you alone.",
      "No phone app allowed.",
    ],
    [
      "मिज़ाज वाले मोज़े",
      "मूड बदलते ही रंग बदलने वाले मोज़े।",
      "ऑफ़िस में काम करने वाले",
      "किसी को पता नहीं चलता कि कब अकेला छोड़ना है।",
      "फ़ोन का ऐप नहीं चलेगा।",
    ],
    [
      "Mood Wale Socks",
      "Mood badle toh socks ka colour badle.",
      "Office wale",
      "Kisi ko samajh nahi aata kab akela chhodna hai.",
      "Phone app nahi chalega.",
    ],
  ],
  [
    [
      "Breakup Fridge",
      "A fridge that gives dating advice at midnight.",
      "Heartbroken snackers",
      "Bad decisions after midnight.",
      "It must keep secrets.",
    ],
    [
      "दिल का फ़्रिज",
      "रात को प्यार की सलाह देने वाला फ़्रिज।",
      "टूटे दिल वाले",
      "आधी रात को गलत फ़ैसले हो जाते हैं।",
      "राज़ बाहर नहीं जाना चाहिए।",
    ],
    [
      "Breakup Fridge",
      "Raat ko dating advice dene wala fridge.",
      "Dil toote snack lovers",
      "Raat ko galat decisions ho jaate hain.",
      "Raaz bahar nahi jaana chahiye.",
    ],
  ],
  [
    [
      "Samosa Shield",
      "A pocket case that keeps samosas crispy.",
      "Train travellers",
      "Soggy snacks ruin the ride.",
      "Sell it for under ₹50.",
    ],
    [
      "समोसा कवच",
      "समोसे को कुरकुरा रखने वाला डिब्बा।",
      "ट्रेन के यात्री",
      "समोसा गीला हो जाता है।",
      "कीमत ₹50 से कम रखो।",
    ],
    [
      "Samosa Shield",
      "Samosa crispy rakhne ka pocket dabba.",
      "Train wale",
      "Soggy samosa mood kharab karta hai.",
      "₹50 se kam mein becho.",
    ],
  ],
  [
    [
      "Auto DJ",
      "A tiny jukebox for auto rickshaws.",
      "Auto drivers",
      "Passengers argue over songs.",
      "No internet.",
    ],
    [
      "ऑटो डीजे",
      "ऑटो के लिए छोटा गाने वाला डिब्बा।",
      "ऑटो वाले",
      "सवारी गानों पर लड़ती है।",
      "इंटरनेट नहीं मिलेगा।",
    ],
    [
      "Auto DJ",
      "Auto mein mini jukebox.",
      "Auto drivers",
      "Sawari gaane pe ladti hai.",
      "Net nahi hai.",
    ],
  ],
  [
    [
      "Queue Buddy",
      "Hire someone to stand in line for you.",
      "Busy parents",
      "Long queues eat up weekends.",
      "No line cutting.",
    ],
    [
      "लाइन वाला दोस्त",
      "तुम्हारी जगह कोई और लाइन में खड़ा होगा।",
      "व्यस्त माता-पिता",
      "छुट्टी लाइन में निकल जाती है।",
      "किसी से आगे मत घुसना।",
    ],
    [
      "Queue Buddy",
      "Tumhari jagah koi line mein lagega.",
      "Busy parents",
      "Weekend line mein nikal jaata hai.",
      "Line todna mana hai.",
    ],
  ],
  [
    [
      "Pillow Police",
      "A pillow that catches you snoring.",
      "Roommates",
      "Nobody gets any sleep.",
      "No loud alarms.",
    ],
    [
      "तकिया पुलिस",
      "खर्राटे पकड़ने वाला तकिया।",
      "साथ रहने वाले दोस्त",
      "किसी को नींद नहीं आती।",
      "तेज़ अलार्म मत लगाना।",
    ],
    [
      "Pillow Police",
      "Kharrate pakadne wala takiya.",
      "Roommates",
      "Kisi ko neend nahi aati.",
      "Loud alarm nahi chalega.",
    ],
  ],
  [
    [
      "Chai Clock",
      "A mug that tells you when tea is perfect.",
      "Tea lovers",
      "Cold chai is a tragedy.",
      "No battery.",
    ],
    ["चाय की घड़ी", "कप बताएगा चाय कब पीनी है।", "चाय के शौकीन", "चाय ठंडी हो जाती है।", "बैटरी नहीं लगानी।"],
    [
      "Chai Clock",
      "Mug batayega chai kab peeni hai.",
      "Chai lovers",
      "Thandi chai ka dukh.",
      "Battery mat lagana.",
    ],
  ],
  [
    [
      "Rent a Relative",
      "A pretend cousin for awkward weddings.",
      "Wedding guests",
      "Nobody wants to sit alone.",
      "No fake identities.",
    ],
    ["शादी का साथी", "शादी में साथ देने वाला दोस्त।", "शादी के मेहमान", "अकेले बैठना पड़ता है।", "झूठी पहचान नहीं।"],
    [
      "Shaadi Buddy",
      "Shaadi mein saath dene wala dost.",
      "Shaadi ke guests",
      "Akele baithna padta hai.",
      "Fake identity nahi.",
    ],
  ],
  [
    [
      "Lunchbox Detective",
      "Track who took the last bite.",
      "Hostel students",
      "Snacks keep vanishing.",
      "No cameras.",
    ],
    [
      "डिब्बा जासूस",
      "आखिरी निवाला किसने लिया, पता करो।",
      "हॉस्टल के बच्चे",
      "नाश्ता गायब हो जाता है।",
      "कैमरा मत लगाना।",
    ],
    [
      "Lunchbox Detective",
      "Last bite kisne liya, pata karo.",
      "Hostel wale",
      "Snacks gayab ho jaate hain.",
      "Camera nahi.",
    ],
  ],
  [
    [
      "Silent Slippers",
      "Slippers that make no sound at night.",
      "Late-night snackers",
      "The whole house wakes up.",
      "Use recycled material.",
    ],
    [
      "चुप चप्पल",
      "रात में बिना आवाज़ की चप्पल।",
      "रात को भूख लगने वाले",
      "पूरा घर जाग जाता है।",
      "पुराने सामान से बनाओ।",
    ],
    [
      "Silent Chappal",
      "Raat mein chupchap chalne wali chappal.",
      "Midnight snackers",
      "Poora ghar uth jaata hai.",
      "Purane samaan se banao.",
    ],
  ],
  [
    [
      "Ghost Gym",
      "A workout class led by a ghost voice.",
      "Gym beginners",
      "Exercise feels boring.",
      "No screens.",
    ],
    ["भूत का जिम", "भूत की आवाज़ में कसरत।", "जिम में नए लोग", "कसरत बोर करती है।", "स्क्रीन नहीं।"],
    [
      "Ghost Gym",
      "Bhoot ki awaaz mein workout.",
      "Gym beginners",
      "Exercise boring hai.",
      "Screen nahi chalegi.",
    ],
  ],
  [
    [
      "Rain Rental",
      "Rent umbrellas at bus stops.",
      "Commuters",
      "Surprise rain soaks everyone.",
      "Returns must be easy.",
    ],
    [
      "बारिश का किराया",
      "बस स्टॉप पर किराए का छाता।",
      "रोज़ सफ़र करने वाले",
      "अचानक बारिश में भीग जाते हैं।",
      "वापसी आसान रखो।",
    ],
    [
      "Rain Rental",
      "Bus stop pe umbrella rent karo.",
      "Roz travel karne wale",
      "Achanak baarish mein bheeg jaate hain.",
      "Return easy rakhna.",
    ],
  ],
  [
    [
      "Plant Gossip",
      "A pot that nags when your plant needs water.",
      "New gardeners",
      "Plants get forgotten.",
      "No Wi-Fi.",
    ],
    ["पौधे की चुगली", "पानी चाहिए तो गमला बोलेगा।", "नए माली", "पानी देना भूल जाते हैं।", "वाईफ़ाई नहीं।"],
    [
      "Plant Gossip",
      "Paani chahiye toh gamla bolega.",
      "Naye gardeners",
      "Paani dena bhool jaate hain.",
      "Wi-Fi nahi.",
    ],
  ],
  [
    [
      "Exam Emergency",
      "Borrow a working pen outside the exam hall.",
      "Students",
      "Pens stop working at the worst time.",
      "One rupee per use.",
    ],
    ["पेन बचाओ", "परीक्षा के बाहर पेन उधार लो।", "छात्र", "समय पर पेन नहीं चलता।", "एक बार का एक रुपया।"],
    [
      "Exam Emergency",
      "Exam hall ke bahar pen udhaar lo.",
      "Students",
      "Time pe pen nahi chalta.",
      "Ek baar ka ek rupaya.",
    ],
  ],
  [
    [
      "Zoom Pajamas",
      "Pajamas with a fancy shirt sewn on top.",
      "Remote workers",
      "Getting ready takes too long.",
      "Machine washable.",
    ],
    [
      "मीटिंग पायजामा",
      "पायजामे के ऊपर शर्ट सिली है।",
      "घर से काम करने वाले",
      "तैयार होने में देर लगती है।",
      "मशीन में धुलना चाहिए।",
    ],
    [
      "Zoom Pajamas",
      "Pajame ke upar fancy shirt.",
      "Work from home wale",
      "Ready hone mein time lagta hai.",
      "Machine wash hona chahiye.",
    ],
  ],
  [
    [
      "Dog Translator",
      "A collar that explains every bark.",
      "Pet owners",
      "Nobody knows what the dog wants.",
      "No promises of perfect accuracy.",
    ],
    [
      "कुत्ते की बात",
      "भौंकने का मतलब बताने वाला पट्टा।",
      "पालतू कुत्ते वाले",
      "कुत्ता क्या चाहता है पता नहीं चलता।",
      "हर बार सही होने का वादा मत करना।",
    ],
    [
      "Dog Translator",
      "Bark ka matlab batane wala collar.",
      "Dog parents",
      "Dog kya chahta hai samajh nahi aata.",
      "Har baar sahi hone ka promise mat karo.",
    ],
  ],
  [
    [
      "Traffic Karaoke",
      "Sing along with other cars at red lights.",
      "Drivers",
      "Traffic makes people grumpy.",
      "Only when parked.",
    ],
    ["ट्रैफ़िक कराओके", "सिग्नल पर सब मिलकर गाएँ।", "ड्राइवर", "ट्रैफ़िक में चिढ़ होती है।", "गाड़ी खड़ी हो तभी।"],
    [
      "Traffic Karaoke",
      "Signal pe sab saath gaao.",
      "Drivers",
      "Traffic mein gussa aata hai.",
      "Sirf parked gaadi mein.",
    ],
  ],
  [
    [
      "Dabba Swap",
      "Trade lunches with coworkers.",
      "Office teams",
      "Same lunch every day.",
      "Label every ingredient.",
    ],
    ["डिब्बा बदलो", "साथियों से खाना बदलो।", "ऑफ़िस की टीम", "रोज़ वही खाना।", "हर चीज़ का नाम लिखो।"],
    [
      "Dabba Swap",
      "Colleagues se lunch swap karo.",
      "Office teams",
      "Roz wahi khaana.",
      "Sab ingredients likho.",
    ],
  ],
  [
    [
      "Birthday Rescue",
      "A service that sends last-minute gifts.",
      "Forgetful friends",
      "Birthdays sneak up on you.",
      "Delivery in one hour.",
    ],
    ["जन्मदिन बचाओ", "आखिरी समय पर तोहफ़ा भेजो।", "भुलक्कड़ दोस्त", "जन्मदिन याद नहीं रहता।", "एक घंटे में पहुँचाओ।"],
    [
      "Birthday Rescue",
      "Last minute gift bhejo.",
      "Bhoolne wale dost",
      "Birthday yaad nahi rehta.",
      "Ek ghante mein deliver karo.",
    ],
  ],
  [
    [
      "Elevator Icebreakers",
      "A lift that tells a new joke every ride.",
      "Apartment residents",
      "Awkward silence in the lift.",
      "Keep it under ten seconds.",
    ],
    [
      "लिफ़्ट के चुटकुले",
      "हर बार नया मज़ाक सुनाने वाली लिफ़्ट।",
      "फ़्लैट में रहने वाले",
      "लिफ़्ट में अजीब चुप्पी।",
      "दस सेकंड से कम में सुनाओ।",
    ],
    [
      "Lift Jokes",
      "Lift mein har baar naya joke.",
      "Society wale",
      "Lift mein awkward silence.",
      "Dus second se kam.",
    ],
  ],
  [
    [
      "Fresh Air Club",
      "A guided walk with a sarcastic audio coach.",
      "Desk workers",
      "Nobody takes a break.",
      "No gym fees.",
    ],
    [
      "हवा खाने चलो",
      "मज़ेदार कोच के साथ सैर।",
      "डेस्क पर काम करने वाले",
      "कोई आराम नहीं करता।",
      "जिम की फ़ीस नहीं।",
    ],
    ["Fresh Air Club", "Funny coach ke saath walk.", "Desk wale", "Break nahi lete.", "Gym fees nahi."],
  ],
  [
    [
      "Sock Match",
      "A laundry service that finds missing socks.",
      "Families",
      "One sock always disappears.",
      "No buying replacements.",
    ],
    [
      "मोज़ों की जोड़ी",
      "खोए मोज़े खोजने वाली धुलाई।",
      "परिवार",
      "एक मोज़ा हमेशा गायब होता है।",
      "नए मोज़े मत खरीदना।",
    ],
    [
      "Sock Match",
      "Gum socks dhoondne wali laundry.",
      "Families",
      "Ek sock hamesha gayab.",
      "Naya mat kharidna.",
    ],
  ],
  [
    [
      "Study Bouncer",
      "A desk buddy that blocks distractions.",
      "Exam candidates",
      "One reel becomes an hour.",
      "No phone access.",
    ],
    [
      "पढ़ाई का पहरेदार",
      "ध्यान भटकने से बचाने वाला साथी।",
      "परीक्षा देने वाले",
      "एक वीडियो में घंटा निकलता है।",
      "फ़ोन को हाथ मत लगाना।",
    ],
    [
      "Study Bouncer",
      "Distraction rokne wala desk buddy.",
      "Exam wale",
      "Ek reel se ghanta nikalta hai.",
      "Phone ko haath nahi lagana.",
    ],
  ],
  [
    [
      "Pani Puri Passport",
      "Collect stamps for trying local stalls.",
      "Foodies",
      "People miss great street food.",
      "Only independent vendors.",
    ],
    [
      "पानीपुरी पासपोर्ट",
      "हर दुकान पर एक ठप्पा लो।",
      "खाने के शौकीन",
      "अच्छे ठेले छूट जाते हैं।",
      "सिर्फ़ छोटे दुकानदार।",
    ],
    [
      "Pani Puri Passport",
      "Har stall pe stamp lo.",
      "Foodies",
      "Achhe thele miss ho jaate hain.",
      "Sirf local vendors.",
    ],
  ],
];
export const challengeCount = library.length;
export function brief(id: number, lang: Lang) {
  const [title, idea, customer, problem, rule] = library[id][lang === "en" ? 0 : lang === "hi" ? 1 : 2];
  return { title, idea, customer, problem, rule };
}
type Twist = [Copy, Copy, Copy];
const twists: Twist[] = [
  [
    ["Price war", "सस्ता मुकाबला", "Sasta rival"],
    [
      "A rival sells it for half your price.",
      "दूसरा दुकानदार आधे दाम में बेच रहा है।",
      "Competitor aadhe price mein bech raha hai.",
    ],
    ["Why would buyers stay?", "लोग तुम्हारे पास क्यों आएँगे?", "Customers tumhare paas kyun aayenge?"],
  ],
  [
    ["Star power", "सितारा आया", "Star entry"],
    [
      "A celebrity wants to promote you for free.",
      "एक सितारा मुफ़्त में प्रचार करना चाहता है।",
      "Celebrity free mein promote karega.",
    ],
    ["What’s your first move?", "पहला कदम क्या होगा?", "Pehle kya karoge?"],
  ],
  [
    ["Bad press", "बदनामी", "Badnaam ho gaye"],
    [
      "A video of your product failing goes viral.",
      "तुम्हारे सामान की गड़बड़ी का वीडियो फैल गया।",
      "Product fail hone ka video viral hai.",
    ],
    ["How will you win trust back?", "भरोसा कैसे वापस लाओगे?", "Trust kaise wapas laoge?"],
  ],
  [
    ["Budget cut", "पैसे कम", "Budget gaya"],
    ["You have ₹500 left.", "बस ₹500 बचे हैं।", "Bas ₹500 bache hain."],
    ["Tell us what you'll spend it on.", "बताओ कहाँ खर्च करोगे।", "Kahan kharch karoge?"],
  ],
  [
    ["Uncle's offer", "चाचा का सौदा", "Chacha ki deal"],
    [
      "Your uncle wants 90% of the business.",
      "चाचा को कारोबार का 90% चाहिए।",
      "Chacha ko business ka 90% chahiye.",
    ],
    [
      "Take it, refuse or bargain? Explain.",
      "मानोगे, मना करोगे या मोलभाव? क्यों?",
      "Haan, naa ya bargain? Kyun?",
    ],
  ],
  [
    ["Customer revolt", "ग्राहक नाराज़", "Customer gussa"],
    [
      "Your first buyers want a refund.",
      "पहले ग्राहक पैसे वापस माँग रहे हैं।",
      "Pehle customers refund maang rahe hain.",
    ],
    ["What will you fix first?", "सबसे पहले क्या सुधारोगे?", "Pehle kya fix karoge?"],
  ],
  [
    ["Going viral", "हर तरफ़ चर्चा", "Viral ho gaya"],
    [
      "You just got 1,000 orders overnight.",
      "एक रात में 1,000 ऑर्डर आ गए।",
      "Raat bhar mein 1,000 orders aa gaye.",
    ],
    ["How will you deliver on time?", "समय पर कैसे पहुँचाओगे?", "Time pe kaise deliver karoge?"],
  ],
  [
    ["Power cut", "बिजली गई", "Light gayi"],
    ["No power for an entire week.", "एक हफ़्ते तक बिजली नहीं।", "Ek hafte tak light nahi."],
    ["How do you keep selling?", "बिक्री कैसे जारी रखोगे?", "Sales kaise chalaoge?"],
  ],
  [
    ["New audience", "नए ग्राहक", "Naye customers"],
    [
      "Your biggest fans are now school kids.",
      "अब स्कूल के बच्चे सबसे बड़े दीवाने हैं।",
      "Ab school kids sabse bade fans hain.",
    ],
    ["What needs to change?", "क्या बदलना पड़ेगा?", "Kya change karoge?"],
  ],
  [
    ["No delivery", "रास्ता बंद", "Delivery band"],
    ["Your courier just quit.", "डिलीवरी वाला काम छोड़ गया।", "Delivery wala chala gaya."],
    ["How do you get orders out today?", "आज सामान कैसे भेजोगे?", "Aaj orders kaise bhejoge?"],
  ],
];
export const eventCount = twists.length;
export function twist(id: number, lang: Lang) {
  const [title, news, task] = twists[id].map((c) => pick(lang, c));
  return { title, news, task };
}
