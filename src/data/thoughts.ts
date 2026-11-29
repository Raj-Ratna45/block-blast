export type AuthorId =
  | "sane-guruji"
  | "pu-la-deshpande"
  | "kusumagraj"
  | "sant-tukaram"
  | "bahinabai"
  | "v-p-kale";

export interface AuthorInfo {
  id: AuthorId;
  name: string;
  marathiName: string;
  era: string;
}

export interface Thought {
  id: string;
  authorId: AuthorId;
  author: string;
  authorMarathi: string;
  marathi: string;
  english: string;
  source: string;
  featured?: boolean;
}

export const AUTHORS: readonly AuthorInfo[] = [
  { id: "sane-guruji", name: "Sane Guruji", marathiName: "साने गुरुजी", era: "1899–1950" },
  { id: "pu-la-deshpande", name: "Pu. La. Deshpande", marathiName: "पु. ल. देशपांडे", era: "1919–2000" },
  { id: "kusumagraj", name: "Kusumagraj", marathiName: "कुसुमाग्रज", era: "1912–1999" },
  { id: "sant-tukaram", name: "Sant Tukaram", marathiName: "संत तुकाराम", era: "1608–1650" },
  { id: "bahinabai", name: "Bahinabai Chaudhari", marathiName: "बहिणाबाई चौधरी", era: "1880–1951" },
  { id: "v-p-kale", name: "V. P. Kale", marathiName: "व. पु. काळे", era: "1932–2001" },
];

export const THOUGHTS: readonly Thought[] = [
  {
    id: "sg-1",
    authorId: "sane-guruji",
    author: "Sane Guruji",
    authorMarathi: "साने गुरुजी",
    marathi: "खरा तो एकचि धर्म, जगाला प्रेम अर्पावे.",
    english: "There is only one true dharma: to offer unconditional love to the world.",
    source: "Khara To Ekachi Dharma",
    featured: true,
  },
  {
    id: "sg-2",
    authorId: "sane-guruji",
    author: "Sane Guruji",
    authorMarathi: "साने गुरुजी",
    marathi: "दुसऱ्याच्या दुःखात जो हळवा होतो, तोच खरा माणूस.",
    english: "The one whose heart softens at another's sorrow is truly human.",
    source: "Shyamchi Aai",
    featured: true,
  },
  {
    id: "sg-3",
    authorId: "sane-guruji",
    author: "Sane Guruji",
    authorMarathi: "साने गुरुजी",
    marathi: "जग सुंदर करायचे असेल तर आधी स्वतःचे अंतःकरण सुंदर करावे लागते.",
    english: "To make the world beautiful, one must first cultivate beauty within the heart.",
    source: "Bharatiya Sanskruti",
    featured: true,
  },
  {
    id: "sg-4",
    authorId: "sane-guruji",
    author: "Sane Guruji",
    authorMarathi: "साने गुरुजी",
    marathi: "आई म्हणजे केवळ एक व्यक्ती नाही, ती प्रेमाचा आणि संस्कारांचा अखंड झरा असते.",
    english: "A mother is not merely a person; she is an endless spring of love and grace.",
    source: "Shyamchi Aai",
  },
  {
    id: "sg-5",
    authorId: "sane-guruji",
    author: "Sane Guruji",
    authorMarathi: "साने गुरुजी",
    marathi: "नम्रता हाच खरा दागिना आणि सेवा हाच खरा आनंद.",
    english: "Humility is the truest ornament, and quiet service the deepest joy.",
    source: "Sadhana Reflections",
  },
  {
    id: "pl-1",
    authorId: "pu-la-deshpande",
    author: "Pu. La. Deshpande",
    authorMarathi: "पु. ल. देशपांडे",
    marathi: "जगण्यातला आनंद छोट्या छोट्या गोष्टींत दडलेला असतो; फक्त पाहण्याची नजर हवी.",
    english: "The joy of living hides in small everyday moments; one only needs gentle eyes to see it.",
    source: "Vyakti Aani Valli",
  },
  {
    id: "pl-2",
    authorId: "pu-la-deshpande",
    author: "Pu. La. Deshpande",
    authorMarathi: "पु. ल. देशपांडे",
    marathi: "जगण्यावर शतदा प्रेम करावे, कारण प्रत्येक दिवस नवी गोष्ट सांगून जातो.",
    english: "Love life a hundred times over, for every morning arrives with a quiet story of its own.",
    source: "Apoorvai",
  },
  {
    id: "ks-1",
    authorId: "kusumagraj",
    author: "Kusumagraj",
    authorMarathi: "कुसुमाग्रज",
    marathi: "अंधार कितीही दाट असला तरी एक लहानशी पणती त्याला उत्तर देण्यास पुरेशी असते.",
    english: "However deep the darkness, a single small earthen lamp is answer enough.",
    source: "Vishakha",
  },
  {
    id: "ks-2",
    authorId: "kusumagraj",
    author: "Kusumagraj",
    authorMarathi: "कुसुमाग्रज",
    marathi: "मोडून पडला संसार तरी मोडला नाही कणा, पाठीवरती हात ठेवून फक्त लढ म्हणा.",
    english: "Though the world may crumble, the spine does not break; place a gentle hand on my back and simply say, carry on.",
    source: "Kana",
  },
  {
    id: "st-1",
    authorId: "sant-tukaram",
    author: "Sant Tukaram",
    authorMarathi: "संत तुकाराम",
    marathi: "जे का रंजले गांजले, त्यांसि म्हणे जो आपुले, तोचि साधु ओळखावा.",
    english: "Recognize as a true saint the one who embraces the weary and the forgotten as their own.",
    source: "Tukaram Gatha",
  },
  {
    id: "st-2",
    authorId: "sant-tukaram",
    author: "Sant Tukaram",
    authorMarathi: "संत तुकाराम",
    marathi: "मन करा रे प्रसन्न, सर्व सिद्धीचे कारण.",
    english: "Keep the mind serene and joyful, for stillness of heart is the root of all fulfillment.",
    source: "Tukaram Gatha",
  },
  {
    id: "bc-1",
    authorId: "bahinabai",
    author: "Bahinabai Chaudhari",
    authorMarathi: "बहिणाबाई चौधरी",
    marathi: "मन वढाय वढाय, उभ्या पिकातलं ढोर; किती हाकला हाकला, फिरी येतं पिकावर.",
    english: "The mind wanders like restless cattle in a standing crop; no matter how gently you guide it, it drifts back again.",
    source: "Bahinaichi Gaani",
  },
  {
    id: "bc-2",
    authorId: "bahinabai",
    author: "Bahinabai Chaudhari",
    authorMarathi: "बहिणाबाई चौधरी",
    marathi: "अरे संसार संसार, जसा तवा चुल्यावर; आधी हाताला चटके, तव्हा मिळते भाकर.",
    english: "Life is like a griddle over the hearth; only after the hands feel the warmth does the bread take shape.",
    source: "Bahinaichi Gaani",
  },
  {
    id: "vp-1",
    authorId: "v-p-kale",
    author: "V. P. Kale",
    authorMarathi: "व. पु. काळे",
    marathi: "नाती जपायला शब्दांपेक्षा शांतपणे ऐकणारे कान अधिक लागतात.",
    english: "Relationships are nourished less by clever words and more by the grace of quiet listening.",
    source: "Partner",
  },
  {
    id: "vp-2",
    authorId: "v-p-kale",
    author: "V. P. Kale",
    authorMarathi: "व. पु. काळे",
    marathi: "आपल्याला हवे तसे जग घडवण्यापेक्षा, मिळालेल्या क्षणात शांतता शोधणे अधिक सुंदर असते.",
    english: "Rather than forcing the world to fit our wishes, finding peace in the present moment is far more graceful.",
    source: "Vapurza",
  },
];