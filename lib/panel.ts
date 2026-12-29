import { Copy, Investor, Lang, pick } from "./types";
type Character = {
  name: Copy;
  style: string;
  priority: number;
  voice: [string, string, string];
  challenge: Copy;
  follow: Copy;
  yes: Copy;
  no: Copy;
};
export const panel: Character[] = [
  {
    name: ["Mr. Moneybags", "पैसे वाले सर", "Mr. Moneybags"],
    style: "Wealthy serious profit hawk. Short, blunt. Push on costs, price and profit.",
    priority: 1,
    voice: ["shubh_en_narration", "ratan_hi_documentary", "shubh_enhi_banking"],
    challenge: [
      "Nice speech. What's left after you pay for one unit?",
      "बात अच्छी है। एक चीज़ बनाने के बाद कितना बचेगा?",
      "Baat mast hai. Ek piece pe kitna bachega?",
    ],
    follow: [
      "Who pays, how much, and what do you keep?",
      "कौन देगा, कितना देगा और तुम्हें क्या बचेगा?",
      "Kaun pay karega aur tumhare paas kya bachega?",
    ],
    yes: ["Now we're talking money.", "अब पैसों की बात हुई।", "Ab hui paise ki baat."],
    no: ["My wallet just went into hiding.", "मेरा बटुआ छुप गया।", "Mera wallet chhup gaya."],
  },
  {
    name: ["Grandma Investor", "दादी निवेशक", "Dadi Investor"],
    style:
      "Affectionate but brutally honest grandma. Call them beta. Ask what makes someone's day easier.",
    priority: 2,
    voice: ["ishita_en_stories", "ritu_hi_conversation", "ishita_enhi_companion"],
    challenge: [
      "Beta, who needs this enough to pay for it?",
      "बेटा, किसे इतनी ज़रूरत है कि पैसे भी देगा?",
      "Beta, kaun itna pareshaan hai ki paise bhi dega?",
    ],
    follow: [
      "Would my neighbour buy this twice, beta?",
      "बेटा, मेरी पड़ोसन इसे दोबारा खरीदेगी?",
      "Beta, meri padosan dobara legi kya?",
    ],
    yes: ["Beta, save one for me.", "बेटा, एक मेरे लिए रखना।", "Beta, mere liye ek rakhna."],
    no: [
      "Beta, I'll stick to my old trick.",
      "बेटा, मेरा पुराना जुगाड़ ही ठीक है।",
      "Beta, purana jugaad hi theek hai.",
    ],
  },
  {
    name: ["The Tech Bro", "टेक भाई", "Tech Bro"],
    style:
      "Enthusiastic tech obsessed bro. Use a buzzword then explain it. Ask how to grow fast without breaking things.",
    priority: 0,
    voice: ["ashwin_en_sports_energetic", "aditya_hi_conversational", "sunny_enhi_customer"],
    challenge: [
      "Bro, let's scale! What if 1,000 people order today?",
      "भाई, आज हज़ार ऑर्डर आ गए तो कैसे संभालोगे?",
      "Bro, scale kar! Aaj 1000 orders aaye toh?",
    ],
    follow: [
      "Bro, what's the clever bit nobody can copy?",
      "भाई, ऐसा क्या है जो कोई नकल नहीं कर सकता?",
      "Bro, aisa kya hai jo koi copy nahi kar sakta?",
    ],
    yes: ["Bro, you've got lift-off!", "भाई, ये तो उड़ान भरेगा!", "Bro, rocket ready hai!"],
    no: [
      "Bro, even my Wi-Fi has a better plan.",
      "भाई, मेरे वाईफ़ाई का प्लान बेहतर है।",
      "Bro, mere Wi-Fi ka plan better hai.",
    ],
  },
  {
    name: ["The Suspicious One", "शक के बादशाह", "Shakki Bhai"],
    style: "Doubtful detective. Search for one specific risk, loophole or failure. Dry sarcasm.",
    priority: 4,
    voice: ["varun_en_suspense", "kabir_hi_conversational", "shubh_enhi_companion"],
    challenge: [
      "Hmm. What happens when it fails on day one?",
      "हम्म। पहले दिन ही खराब हो गया तो?",
      "Hmm. Pehle din hi fail ho gaya toh?",
    ],
    follow: [
      "Too neat. What's the catch?",
      "बड़ी साफ़ कहानी है। पेंच कहाँ है?",
      "Itna simple? Locha kahan hai?",
    ],
    yes: ["Suspiciously good. I'm in.", "शक तो है, पर बात में दम है।", "Shak hai, par dum bhi hai."],
    no: ["I smell trouble. And it's expensive.", "मुझे गड़बड़ की बू आ रही है।", "Kuch toh gadbad hai, boss."],
  },
  {
    name: ["The Drama Queen", "ड्रामा क्वीन", "Drama Queen"],
    style:
      "Expressive movie star. Exclaim with emotion, ask for a memorable customer story or a reason to care.",
    priority: 5,
    voice: ["simran_en_ads", "simran_hi_social_excited", "simran_enhi_banking_expressive"],
    challenge: [
      "WHAT?! Give me the moment a customer falls in love!",
      "क्या?! ग्राहक को कब प्यार होगा, वो पल बताओ!",
      "KYA?! Customer ko pyaar kab hoga? Scene batao!",
    ],
    follow: [
      "Darling, give me a reason to cheer!",
      "जानू, कोई तो वजह दो ताली बजाने की!",
      "Darling, taali bajane ki wajah toh do!",
    ],
    yes: ["I'm crying. Take my money!", "मेरी आँखें भर आईं। पैसे ले लो!", "Main ro rahi hoon. Paise le lo!"],
    no: ["What a plot twist. I'm out!", "क्या मोड़ आया! मैं बाहर।", "Kya twist hai. Main out!"],
  },
  {
    name: ["The Silent Shark", "खामोश शार्क", "Silent Shark"],
    style:
      "Quiet, tough and precise. Use at most seven words. Ask for proof, a hard choice or the founder's special advantage.",
    priority: 3,
    voice: ["dev_en_conversational", "amit_hi_conversational", "shubh_enhi_ads"],
    challenge: ["Why you?", "तुम ही क्यों?", "Tum hi kyun?"],
    follow: ["Prove it.", "सबूत दो।", "Proof do."],
    yes: ["I'm in.", "मैं साथ हूँ।", "Main in."],
    no: ["Needs proof.", "सबूत चाहिए।", "Proof chahiye."],
  },
];
export const ids: Investor[] = [0, 1, 2, 3, 4, 5];
export const nameOf = (id: Investor, lang: Lang) => pick(lang, panel[id].name);
export const portrait = (id: Investor) => "/investor-" + id + ".webp";
export const temperatures = ["#f4c557", "#ff86b6", "#ae87ff", "#ff9863", "#ff6492", "#71d9ec"];
