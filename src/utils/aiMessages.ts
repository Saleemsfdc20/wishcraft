export interface AIMessage {
  text: string;
  tone: "emotional" | "funny" | "formal" | "romantic";
  language: "en" | "hi" | "ur" | "ar";
}

export const LOCAL_AI_MESSAGES: Record<string, AIMessage[]> = {
  birthday: [
    { text: "Wishing you a day filled with love, laughter, and all your favorite things. Happy Birthday!", tone: "emotional", language: "en" },
    { text: "On this special day, I hope you look back with joy and forward with anticipation. You deserve the best!", tone: "emotional", language: "en" },
    { text: "Happy Birthday! May your day be as bright and beautiful as your smile.", tone: "emotional", language: "en" },
    { text: "Happy Birthday! You're not getting older... just closer to becoming a classic!", tone: "funny", language: "en" },
    { text: "Congratulations on surviving another year of my friendship! Happy Birthday!", tone: "funny", language: "en" },
    { text: "Please accept my warmest wishes on your birthday. May the coming year bring success and health.", tone: "formal", language: "en" },
    { text: "जन्मदिन की ढेर सारी शुभकामनाएं! भगवान आपकी हर मनोकामना पूरी करे।", tone: "emotional", language: "hi" },
    { text: "जन्मदिन मुबारक हो! साल बीतते जा रहे हैं, लेकिन आपकी हरकतें अभी भी बच्चों जैसी हैं!", tone: "funny", language: "hi" },
    { text: "سالگرہ مبارک ہو! اللہ آپ کو لمبی عمر، صحت اور ڈھیروں خوشیاں عطا فرمائے۔", tone: "emotional", language: "ur" },
    { text: "عيد ميلاد سعيد! أتمنى لك عاماً مليئاً بالفرح والنجاح والسعادة.", tone: "emotional", language: "ar" }
  ],
  anniversary: [
    { text: "To the couple who inspires me every single day—Happy Anniversary! Wishing you many more years of bliss.", tone: "emotional", language: "en" },
    { text: "Happy Anniversary to the love of my life. Thank you for making every day feel like a fairytale.", tone: "romantic", language: "en" },
    { text: "Happy Anniversary! I love you more than coffee, but please don't make me prove it.", tone: "funny", language: "en" },
    { text: "Wishing you both a very happy anniversary. May your partnership continue to thrive.", tone: "formal", language: "en" },
    { text: "शादी की सालगिरह मुबारक हो! आपकी जोड़ी हमेशा ऐसे ही बनी रहे और खुशियां बरसती रहें।", tone: "emotional", language: "hi" },
    { text: "शादी की सालगिरह मुबारक! वैसे, एक-दूसरे को इतने सालों तक झेलने के लिए दोनों को बहादुरी पुरस्कार मिलना चाहिए!", tone: "funny", language: "hi" },
    { text: "شادی کی سالگرہ مبارک ہو! اللہ آپ دونوں کی جوڑی کو ہمیشہ سلامت رکھے۔", tone: "emotional", language: "ur" },
    { text: "ذكرى زواج سعيدة! أتمنى لكما حياة مليئة بالحب والسعادة الدائمة.", tone: "romantic", language: "ar" }
  ],
  "eid-mubarak": [
    { text: "May the magic of this Eid bring lots of happiness and fill your heart with peace. Eid Mubarak to you and your family!", tone: "emotional", language: "en" },
    { text: "Wishing you a blessed Eid that inspires you with strength and courage to help you win every hurdle. Eid Mubarak!", tone: "formal", language: "en" },
    { text: "Eid Mubarak! May you eat lots of biryani and save some for me. Have a blessed one!", tone: "funny", language: "en" },
    { text: "ईद मुबारक! यह ईद आपके और आपके परिवार के जीवन میں ढेर सारी खुशियां और समृद्धि लेकर आए।", tone: "emotional", language: "hi" },
    { text: "عید مبارک! اللہ تعالی اس مبارک دن کے صدقے آپ کی تمام دعائیں قبول فرمائے اور خوشیاں عطا کرے۔", tone: "emotional", language: "ur" },
    { text: "عید مبارک! امید ہے اس عید پر آپ کی جیب عیدی سے بھر جائے گی اور ہمیں بھی حصہ ملے گا!", tone: "funny", language: "ur" },
    { text: "عيد مبارك! تقبل الله منا ومنكم صالح الأعمال، وأعاده الله عليكم بالخير واليمن والبركات.", tone: "formal", language: "ar" },
    { text: "عيد مبارك! أتمنى لك ولعائلتك عيداً سعيداً مليئاً بالحب والسلام والبهجة.", tone: "emotional", language: "ar" }
  ],
  diwali: [
    { text: "Wishing you a Diwali that brings satisfaction, prosperity, and happiness. May your home be filled with light!", tone: "emotional", language: "en" },
    { text: "Happy Diwali! May this festival of lights lead you to the path of success and wisdom.", tone: "formal", language: "en" },
    { text: "Happy Diwali! May your weight gain from sweets be minimal and your pocket gain from card games be maximum!", tone: "funny", language: "en" },
    { text: "दीपावली की हार्दिक शुभकामनाएं! रोशनी का यह त्योहार आपके जीवन में सुख, शांति और समृद्धि लाए।", tone: "emotional", language: "hi" },
    { text: "दीपावली मुबारक! उम्मीद है आपके घर के पटाखे कम और आपका चेहरा ज्यादा चमकेगा!", tone: "funny", language: "hi" }
  ],
  christmas: [
    { text: "May the peace and joy of Christmas be with you today and throughout the new year. Merry Christmas!", tone: "emotional", language: "en" },
    { text: "Merry Christmas! May your holiday season be cozy, warm, and filled with delicious cookies.", tone: "romantic", language: "en" },
    { text: "Merry Christmas! I put so much thought into your gift that it's actually invisible. Enjoy!", tone: "funny", language: "en" },
    { text: "Season's greetings and warmest wishes for a happy, healthy holiday season. Merry Christmas.", tone: "formal", language: "en" },
    { text: "क्रिसमस की शुभकामनाएं! प्रभु यीशु आपके जीवन में शांति, खुशी और समृद्धि लाएं।", tone: "emotional", language: "hi" },
    { text: "عيد ميلاد مجيد! أتمنى لك ولأحبائك عطلة سعيدة مليئة بالسلام والمحبة والدفء.", tone: "emotional", language: "ar" }
  ],
  "thank-you": [
    { text: "Thank you so much for your incredible kindness and support. I am truly grateful for you.", tone: "emotional", language: "en" },
    { text: "Accept my sincere appreciation for your valuable help. Your support means the world to me.", tone: "formal", language: "en" },
    { text: "Thank you! I appreciate you more than Netflix and blanket fort days combined.", tone: "funny", language: "en" },
    { text: "धन्यवाद! आपकी सहायता और मार्गदर्शन के लिए मैं सदैव आपका आभारी रहूंगा।", tone: "formal", language: "hi" },
    { text: "شکریہ! آپ کی مدد اور محبت کا دل کی گہرائیوں سے شکریہ۔", tone: "emotional", language: "ur" },
    { text: "شكراً جزيلًا لك! أقدر كثيراً دعمك ولطفك الدائم معي.", tone: "formal", language: "ar" }
  ],
  congratulations: [
    { text: "Congratulations on your amazing achievement! Your hard work and dedication have paid off. So proud of you!", tone: "emotional", language: "en" },
    { text: "Congratulations! I knew you could do it. Although, I did make a bet against you, so you owe me five bucks.", tone: "funny", language: "en" },
    { text: "Warmest congratulations on your well-deserved success. Wishing you the best in your future endeavors.", tone: "formal", language: "en" },
    { text: "बधाई हो! आपकी मेहनत का फल आखिरकार मिल ही गया। हमें आप पर बहुत गर्व है।", tone: "emotional", language: "hi" },
    { text: "مبارک ہو! آپ کی اس شاندار کامیابی پر دل کی گہرائیوں سے مبارکباد پیش کرتے ہیں۔", tone: "formal", language: "ur" },
    { text: "تهانينا الحارة! هذا النجاح مستحق تماماً بعد كل هذا الجهد والعمل الشاق.", tone: "formal", language: "ar" }
  ]
};
export const getLocalAISuggestions = (category: string, tone: string, language: string): string[] => {
  const list = LOCAL_AI_MESSAGES[category] || [];
  return list
    .filter(m => m.tone === tone && m.language === language)
    .map(m => m.text);
};
