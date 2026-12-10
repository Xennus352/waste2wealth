export type QuizText = { en: string; my: string };

export type QuizStream = { id: string; label: QuizText };

export type QuizOption = { id: string; label: QuizText };

export type QuizPair = { id: string; item: QuizText; answerStreamId: string };

export type QuizQuestion =
  | { kind: "choice"; id: string; prompt: QuizText; options: QuizOption[]; answerOptionId: string; why: QuizText; difficulty?: 1 | 2 | 3 }
  | { kind: "sort"; id: string; prompt: QuizText; item: QuizText; answerStreamId: string; streams: QuizStream[] }
  | { kind: "match"; id: string; prompt: QuizText; pairs: QuizPair[] };

export type QuizLevel = {
  id: string;
  index: number;
  difficulty: 1 | 2 | 3;
  title: QuizText;
  subtitle: QuizText;
  questions: QuizQuestion[];
};

export type QuizGame = {
  id: string;
  title: QuizText;
  tagline: QuizText;
  description: QuizText;
  character: "fairy" | "bin" | "leaf";
  accent: string;
  levels: QuizLevel[];
};

export const quizStreams: QuizStream[] = [
  { id: "recycle", label: { en: "Recycle", my: "ပြန်လည်အသုံးချ" } },
  { id: "compost", label: { en: "Compost", my: "မြေဩဇာလုပ်ရန်" } },
  { id: "trash", label: { en: "Trash", my: "သာမန်အမှိုက်" } },
  { id: "hazardous", label: { en: "Hazardous", my: "အန္တရာယ်ရှိအမှိုက်" } },
];

export const quizGameList: QuizGame[] = [
  {
    id: "eco-quiz",
    title: { en: "Eco Quiz", my: "သဘာဝပတ်ဝန်းကျင် ဉာဏ်စမ်း" },
    tagline: { en: "Test your green knowledge", my: "သဘာဝပတ်ဝန်းကျင်ဆိုင်ရာ ဗဟုသုတများကို စမ်းသပ်ကြည့်ပါ" },
    description: { en: "Short bilingual quizzes about recycling, energy, and the planet.", my: "ပြန်လည်အသုံးချခြင်း၊ စွမ်းအင်နှင့် ကမ္ဘာမြေထိန်းသိမ်းရေးအကြောင်း ဉာဏ်စမ်းမေးခွန်းတိုများ။" },
    character: "fairy",
    accent: "#0b8f5f",
    levels: [
      {
        id: "eco-quiz-easy",
        index: 0,
        difficulty: 1,
        title: { en: "Recycling Basics", my: "ပြန်လည်အသုံးချခြင်း အခြေခံ" },
        subtitle: { en: "New to green habits?", my: "အစိမ်းရောင်အလေ့အကျင့် စတင်သူများအတွက်" },
        questions: [
          {
            kind: "choice",
            id: "eco-easy-1",
            difficulty: 1,
            prompt: { en: "How long does it take a plastic bottle to decompose?", my: "ပလတ်စတစ်ဗူးတစ်ဗူး သဘာဝအတိုင်း ပျက်စီးဆွေးမြေ့ရန် အချိန်ဘယ်လောက် ကြာနိုင်သလဲ?" },
            options: [
              { id: "eco-easy-1-a", label: { en: "About 10 years", my: "၁၀ နှစ်ခန့်" } },
              { id: "eco-easy-1-b", label: { en: "About 450 years", my: "၄၅၀ နှစ်ခန့်" } },
              { id: "eco-easy-1-c", label: { en: "About 5,000 years", my: "၅,၀၀၀ နှစ်ခန့်" } },
            ],
            answerOptionId: "eco-easy-1-b",
            why: { en: "Plastic can take centuries to break down.", my: "ပလတ်စတစ်များ ဆွေးမြေ့ပျက်စီးရန် ရာစုနှစ်ပေါင်းများစွာ ကြာမြင့်တတ်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-2",
            difficulty: 1,
            prompt: { en: "Which material can be recycled forever without losing quality?", my: "အရည်အသွေး မကျဆင်းဘဲ အကြိမ်ကြိမ် ပြန်လည်အသုံးချနိုင်သော ပစ္စည်းမှာ အဘယ်နည်း?" },
            options: [
              { id: "eco-easy-2-a", label: { en: "Paper", my: "စက္ကူ" } },
              { id: "eco-easy-2-b", label: { en: "Plastic", my: "ပလတ်စတစ်" } },
              { id: "eco-easy-2-c", label: { en: "Aluminum", my: "အလူမီနီယမ်" } },
            ],
            answerOptionId: "eco-easy-2-c",
            why: { en: "Aluminum is infinitely recyclable.", my: "အလူမီနီယမ်ကို အရည်အသွေးမပျက်ဘဲ အကြိမ်ရေ အကန့်အသတ်မရှိ ပြန်လည်အသုံးချနိုင်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-3",
            difficulty: 1,
            prompt: { en: "What does the 'Reduce' in 'Reduce, Reuse, Recycle' mean?", my: "'Reduce, Reuse, Recycle' ထဲက 'Reduce' ဆိုတာ ဘာကိုဆိုလိုသလဲ?" },
            options: [
              { id: "eco-easy-3-a", label: { en: "Using fewer resources", my: "အသုံးပြုမှုကို လျှော့ချခြင်း" } },
              { id: "eco-easy-3-b", label: { en: "Buying more", my: "ပိုမိုဝယ်ယူခြင်း" } },
              { id: "eco-easy-3-c", label: { en: "Selling old items", my: "ပစ္စည်းဟောင်းများ ရောင်းချခြင်း" } },
            ],
            answerOptionId: "eco-easy-3-a",
            why: { en: "Reduce means using fewer resources in the first place.", my: "Reduce ဆိုသည်မှာ မလိုအပ်ဘဲ ပစ္စည်းသုံးစွဲမှုကို အစကတည်းက လျှော့ချခြင်းဖြစ်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-4",
            difficulty: 1,
            prompt: { en: "About what percent of energy is saved by recycling one aluminum can?", my: "အလူမီနီယမ်သံဗူးတစ်ဗူးကို ပြန်လည်အသုံးချပါက စွမ်းအင်ရာခိုင်နှုန်း ဘယ်လောက် ချွေတာနိုင်သလဲ?" },
            options: [
              { id: "eco-easy-4-a", label: { en: "About 5%", my: "၅% ခန့်" } },
              { id: "eco-easy-4-b", label: { en: "About 95%", my: "၉၅% ခန့်" } },
              { id: "eco-easy-4-c", label: { en: "About 50%", my: "၅၀% ခန့်" } },
            ],
            answerOptionId: "eco-easy-4-b",
            why: { en: "Recycling aluminum saves about 95% of the energy needed to make new aluminum.", my: "အလူမီနီယမ်ကို ပြန်လည်အသုံးချခြင်းဖြင့် အသစ်ထုတ်လုပ်ရာတွင် ကုန်ကျမည့် စွမ်းအင်၏ ၉၅% ခန့်ကို ချွေတာနိုင်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-5",
            difficulty: 1,
            prompt: { en: "What does composting turn food scraps into?", my: "အစားအစာအကြွင်းအကျန်များကို မြေဆွေးလုပ်ခြင်းဖြင့် ဘာရရှိသလဲ?" },
            options: [
              { id: "eco-easy-5-a", label: { en: "Useful soil", my: "အာဟာရပြည့် မြေဩဇာ" } },
              { id: "eco-easy-5-b", label: { en: "Plastic pellets", my: "ပလတ်စတစ်စေ့များ" } },
              { id: "eco-easy-5-c", label: { en: "Glass shards", my: "ဖန်ကွဲစများ" } },
            ],
            answerOptionId: "eco-easy-5-a",
            why: { en: "Composting turns scraps into nutrient-rich soil.", my: "မြေဆွေးလုပ်ခြင်းသည် စားကြွင်းစားကျန်များကို အပင်များအတွက် အာဟာရပြည့်ဝသော မြေဩဇာအဖြစ် ပြောင်းလဲပေးပါသည်။" },
          },
        ],
      },
      {
        id: "eco-quiz-medium",
        index: 1,
        difficulty: 2,
        title: { en: "Waste Wisdom", my: "အမှိုက်ခွဲခြား ဗဟုသုတ" },
        subtitle: { en: "Sorting made simple", my: "လွယ်ကူစွာ ခွဲခြားတတ်စေရန်" },
        questions: [
          {
            kind: "choice",
            id: "eco-med-1",
            difficulty: 2,
            prompt: { en: "Where should a greasy pizza box go?", my: "ဆီပေနေသော ပီဇာဗူးခွံကို ဘယ်အမှိုက်ပုံးထဲ ထည့်သင့်သလဲ?" },
            options: [
              { id: "eco-med-1-a", label: { en: "Recycle", my: "ပြန်လည်အသုံးချပုံး" } },
              { id: "eco-med-1-b", label: { en: "Compost", my: "မြေဩဇာပုံး" } },
              { id: "eco-med-1-c", label: { en: "Trash", my: "သာမန်အမှိုက်ပုံး" } },
            ],
            answerOptionId: "eco-med-1-c",
            why: { en: "Grease contaminates cardboard, so it belongs in trash.", my: "ဆီပေနေသော ကတ်ထူစက္ကူသည် ပြန်လည်အသုံးချရန် မသင့်တော်သောကြောင့် သာမန်အမှိုက်ပုံးထဲ ထည့်ရပါမည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-2",
            difficulty: 2,
            prompt: { en: "How many times can glass be recycled?", my: "ဖန်ထည်ပစ္စည်းများကို အကြိမ်ဘယ်လောက် ပြန်လည်အသုံးချနိုင်သလဲ?" },
            options: [
              { id: "eco-med-2-a", label: { en: "About 2 times", my: "၂ ကြိမ်ခန့်" } },
              { id: "eco-med-2-b", label: { en: "About 10 times", my: "၁၀ ကြိမ်ခန့်" } },
              { id: "eco-med-2-c", label: { en: "Infinitely", my: "အကြိမ်အကန့်အသတ်မရှိ" } },
            ],
            answerOptionId: "eco-med-2-c",
            why: { en: "Glass can be recycled infinitely.", my: "ဖန်ထည်များကို အရည်အသွေးမပျက်ဘဲ အကြိမ်ကြိမ် ပြန်လည်ကျိုချက် အသုံးချနိုင်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-3",
            difficulty: 2,
            prompt: { en: "Which item is biodegradable?", my: "အောက်ပါတို့အနက် သဘာဝအတိုင်း ဆွေးမြေ့ပျက်စီးနိုင်သော ပစ္စည်းမှာ အဘယ်နည်း?" },
            options: [
              { id: "eco-med-3-a", label: { en: "Banana peel", my: "ငှက်ပျောခွံ" } },
              { id: "eco-med-3-b", label: { en: "Plastic bottle", my: "ပလတ်စတစ်ဗူး" } },
              { id: "eco-med-3-c", label: { en: "Aluminum can", my: "အလူမီနီယမ်သံဗူး" } },
            ],
            answerOptionId: "eco-med-3-a",
            why: { en: "Banana peels break down naturally.", my: "ငှက်ပျောခွံသည် သဘာဝအလျောက် အလွယ်တကူ ဆွေးမြေ့ပျက်စီးနိုင်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-4",
            difficulty: 2,
            prompt: { en: "What valuable materials can e-waste recycling recover?", my: "အီလက်ထရောနစ်အမှိုက်များကို ပြန်လည်အသုံးချခြင်းဖြင့် မည်သည့်တန်ဖိုးရှိသတ္တုများ ပြန်ရနိုင်သလဲ?" },
            options: [
              { id: "eco-med-4-a", label: { en: "Gold and copper", my: "ရွှေနှင့် ကြေးနီ" } },
              { id: "eco-med-4-b", label: { en: "Sand", my: "သဲ" } },
              { id: "eco-med-4-c", label: { en: "Plastic", my: "ပလတ်စတစ်" } },
            ],
            answerOptionId: "eco-med-4-a",
            why: { en: "E-waste recycling recovers precious metals.", my: "အီလက်ထရောနစ်ပစ္စည်းဟောင်းများမှ ရွှေ၊ ကြေးနီစသော တန်ဖိုးရှိသတ္တုများကို ပြန်လည်ထုတ်ယူနိုင်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-5",
            difficulty: 2,
            prompt: { en: "Why are plastic bags often not accepted in curbside recycling?", my: "ပလတ်စတစ်အိတ်ပါးများကို ပြန်လည်အသုံးချစက်များတွင် ဘာကြောင့် လက်မခံတတ်သလဲ?" },
            options: [
              { id: "eco-med-5-a", label: { en: "They jam sorting machines", my: "အမှိုက်ခွဲစက်များတွင် ငြိတွယ်ပိတ်ဆို့တတ်၍" } },
              { id: "eco-med-5-b", label: { en: "They melt too easily", my: "အရည်ပျော်လွယ်လွန်း၍" } },
              { id: "eco-med-5-c", label: { en: "They are always toxic", my: "အမြဲတမ်း အဆိပ်ရှိနေ၍" } },
            ],
            answerOptionId: "eco-med-5-a",
            why: { en: "Plastic bags tangle sorting machines, so they are not recyclable curbside.", my: "ပလတ်စတစ်အိတ်များသည် အမှိုက်ခွဲစက်၏ ရဟတ်များတွင် ရစ်ပတ်ပိတ်ဆို့စေတတ်ပါသည်။" },
          },
        ],
      },
      {
        id: "eco-quiz-hard",
        index: 2,
        difficulty: 3,
        title: { en: "Eco Expert", my: "သဘာဝပတ်ဝန်းကျင် ကျွမ်းကျင်သူ" },
        subtitle: { en: "Master the planet", my: "ကမ္ဘာမြေကို ထိန်းသိမ်းစောင့်ရှောက်ကြစို့" },
        questions: [
          {
            kind: "choice",
            id: "eco-hard-1",
            difficulty: 3,
            prompt: { en: "About how much energy is saved by recycling one ton of paper?", my: "စက္ကူတစ်တန်ကို ပြန်လည်အသုံးချပါက စွမ်းအင်ဘယ်လောက် ချွေတာနိုင်သလဲ?" },
            options: [
              { id: "eco-hard-1-a", label: { en: "About 25%", my: "၂၅% ခန့်" } },
              { id: "eco-hard-1-b", label: { en: "About 60%", my: "၆၀% ခန့်" } },
              { id: "eco-hard-1-c", label: { en: "About 90%", my: "၉၀% ခန့်" } },
            ],
            answerOptionId: "eco-hard-1-b",
            why: { en: "Recycling paper saves about 60% of the energy of new paper.", my: "စက္ကူပြန်လည်ထုတ်လုပ်ခြင်းသည် စက္ကူအသစ်ထုတ်လုပ်ခြင်းထက် စွမ်းအင် ၆၀% ခန့် သက်သာစေပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-2",
            difficulty: 3,
            prompt: { en: "What does upcycling mean?", my: "Upcycling ဆိုသည်မှာ ဘာကိုဆိုလိုသလဲ?" },
            options: [
              { id: "eco-hard-2-a", label: { en: "Making a new, better product", my: "တန်ဖိုးပိုမြင့်သော ပစ္စည်းအသစ် ဖန်တီးခြင်း" } },
              { id: "eco-hard-2-b", label: { en: "Throwing waste away", my: "အမှိုက်ကို စွန့်ပစ်ခြင်း" } },
              { id: "eco-hard-2-c", label: { en: "Buying new products", my: "ပစ္စည်းအသစ် ဝယ်ယူခြင်း" } },
            ],
            answerOptionId: "eco-hard-2-a",
            why: { en: "Upcycling turns waste into a new, higher-value product.", my: "Upcycling ဆိုသည်မှာ စွန့်ပစ်ပစ္စည်းများကို တန်ဖိုးပိုရှိသော ထုတ်ကုန်အသစ်အဖြစ် ဖန်တီးခြင်းဖြစ်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-3",
            difficulty: 3,
            prompt: { en: "Why are some plastics difficult to recycle?", my: "ပလတ်စတစ်အချို့ကို ပြန်လည်အသုံးချရန် ဘာကြောင့် ခက်ခဲသလဲ?" },
            options: [
              { id: "eco-hard-3-a", label: { en: "Mixed plastic types", my: "ပလတ်စတစ်အမျိုးအစားများ ရောနှောနေခြင်း" } },
              { id: "eco-hard-3-b", label: { en: "Food waste", my: "အစားအစာအကြွင်းအကျန်" } },
              { id: "eco-hard-3-c", label: { en: "Metal pieces", my: "သတ္တုအစိတ်အပိုင်းများ" } },
            ],
            answerOptionId: "eco-hard-3-a",
            why: { en: "Mixed plastics cannot be processed together.", my: "အမျိုးအစားမတူသော ပလတ်စတစ်များ ရောနှောနေပါက အတူတကွ ကျိုချက်ပြုပြင်၍ မရပါ။" },
          },
          {
            kind: "choice",
            id: "eco-hard-4",
            difficulty: 3,
            prompt: { en: "Recycling aluminum saves about how much energy compared with making new aluminum?", my: "အလူမီနီယမ်အသစ်ထုတ်လုပ်ခြင်းနှင့် နှိုင်းယှဉ်ပါက ပြန်လည်အသုံးချခြင်းက စွမ်းအင်ဘယ်လောက် ချွေတာပေးသလဲ?" },
            options: [
              { id: "eco-hard-4-a", label: { en: "About 95%", my: "၉၅% ခန့်" } },
              { id: "eco-hard-4-b", label: { en: "About 45%", my: "၄၅% ခန့်" } },
              { id: "eco-hard-4-c", label: { en: "About 80%", my: "၈၀% ခန့်" } },
            ],
            answerOptionId: "eco-hard-4-a",
            why: { en: "Aluminum recycling saves about 95% of the energy of new aluminum.", my: "အလူမီနီယမ်ကို ပြန်လည်အသုံးချခြင်းဖြင့် စွမ်းအင် ၉၅% ခန့် ချွေတာနိုင်ပါသည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-5",
            difficulty: 3,
            prompt: { en: "What happens to organic waste in composting?", my: "သဘာဝစွန့်ပစ်ပစ္စည်းများကို မြေဆွေးလုပ်သောအခါ ဘာဖြစ်သွားသလဲ?" },
            options: [
              { id: "eco-hard-5-a", label: { en: "It becomes soil", my: "မြေဩဇာဖြစ်သွားသည်" } },
              { id: "eco-hard-5-b", label: { en: "It is burned", my: "မီးရှို့ပစ်ရသည်" } },
              { id: "eco-hard-5-c", label: { en: "It is buried", my: "မြေမြှုပ်ပစ်ရသည်" } },
            ],
            answerOptionId: "eco-hard-5-a",
            why: { en: "Composting turns organic waste into soil.", my: "သဘာဝစွန့်ပစ်ပစ္စည်းများသည် အချိန်တန်လျှင် အပင်များအတွက် အကျိုးပြုသော မြေဩဇာအဖြစ် ပြောင်းလဲသွားပါသည်။" },
          },
        ],
      },
    ],
  },
  {
    id: "waste-sorter",
    title: { en: "Waste Sorter", my: "အမှိုက်ခွဲခြားဂိမ်း" },
    tagline: { en: "Drag the right bin to each item", my: "ပစ္စည်းတစ်ခုချင်းစီကို မှန်ကန်သော အမှိုက်ပုံးထဲ ဆွဲထည့်ပါ" },
    description: { en: "Sort everyday waste into the right bins with cute characters.", my: "နေ့စဉ်ထွက်ရှိသော အမှိုက်များကို သက်ဆိုင်ရာပုံးထဲသို့ မှန်ကန်စွာ ခွဲခြားထည့်သွင်းပါ။" },
    character: "bin",
    accent: "#d97706",
    levels: [
      {
        id: "waste-sorter-easy",
        index: 0,
        difficulty: 1,
        title: { en: "Sorting Basics", my: "အမှိုက်ခွဲခြားခြင်း အခြေခံ" },
        subtitle: { en: "Small steps to big change", my: "ခြေလှမ်းငယ်များမှ ကြီးမားသော ပြောင်းလဲမှုဆီသို့" },
        questions: [
          { kind: "sort", id: "ws-easy-1", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Newspaper", my: "သတင်းစာ" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-easy-2", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Apple peel", my: "ပန်းသီးခွံ" }, answerStreamId: "compost", streams: quizStreams },
          { kind: "sort", id: "ws-easy-3", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Water bottle", my: "ရေသန့်ဗူး" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-easy-4", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Bread", my: "ပေါင်မုန့်" }, answerStreamId: "compost", streams: quizStreams },
        ],
      },
      {
        id: "waste-sorter-medium",
        index: 1,
        difficulty: 2,
        title: { en: "Mixed Waste", my: "ရောနှောအမှိုက်များ" },
        subtitle: { en: "A little of everything", my: "အမျိုးအစားစုံ ခွဲခြားကြည့်ရအောင်" },
        questions: [
          { kind: "sort", id: "ws-med-1", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Cardboard box", my: "ကတ်ထူပုံး" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-med-2", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Plastic wrapper", my: "ပလတ်စတစ်ထုပ်ပိုးခွံ" }, answerStreamId: "trash", streams: quizStreams },
          { kind: "sort", id: "ws-med-3", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Glass jar", my: "ဖန်ပုလင်း" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-med-4", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Coffee grounds", my: "ကော်ဖီအမှုန့်" }, answerStreamId: "compost", streams: quizStreams },
        ],
      },
      {
        id: "waste-sorter-hard",
        index: 2,
        difficulty: 3,
        title: { en: "Tricky Trash", my: "ခွဲခြားရခက်သော အမှိုက်များ" },
        subtitle: { en: "Grease, toxins, and plastic", my: "ဆီပေ၊ အဆိပ်အတောက်နှင့် ပလတ်စတစ်" },
        questions: [
          { kind: "sort", id: "ws-hard-1", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Greasy pizza box", my: "ဆီပေနေသော ပီဇာဗူး" }, answerStreamId: "trash", streams: quizStreams },
          { kind: "sort", id: "ws-hard-2", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Batteries", my: "ဓာတ်ခဲများ" }, answerStreamId: "hazardous", streams: quizStreams },
          { kind: "sort", id: "ws-hard-3", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Plastic straws", my: "ပလတ်စတစ်ပိုက်များ" }, answerStreamId: "trash", streams: quizStreams },
          { kind: "sort", id: "ws-hard-4", prompt: { en: "Where should this go?", my: "ဒီပစ္စည်းကို ဘယ်ပုံးထဲ ထည့်မလဲ?" }, item: { en: "Foam packaging", my: "ဖော့ဗူး" }, answerStreamId: "trash", streams: quizStreams },
        ],
      },
    ],
  },
  {
    id: "recycle-match",
    title: { en: "Recycle Match", my: "ပြန်လည်အသုံးချ တွဲဖက်ဂိမ်း" },
    tagline: { en: "Pair every item with its right place", my: "ပစ္စည်းတစ်ခုချင်းစီကို မှန်ကန်သော အမျိုးအစားနှင့် တွဲပါ" },
    description: { en: "Match waste items to the right disposal method.", my: "စွန့်ပစ်ပစ္စည်းများကို သင့်လျော်သော စွန့်ပစ်နည်းလမ်းနှင့် တွဲဖက်ရှာဖွေပါ။" },
    character: "leaf",
    accent: "#0891b2",
    levels: [
      {
        id: "recycle-match-easy",
        index: 0,
        difficulty: 1,
        title: { en: "First Pairs", my: "ပထမအဆင့် တွဲဖက်မှု" },
        subtitle: { en: "Small matches, big habits", my: "အလေ့အကျင့်ကောင်းများ စတင်မွေးမြူပါ" },
        questions: [
          { kind: "match", id: "rm-easy-1", prompt: { en: "Match the pair", my: "အတွဲမှန်အောင် တွဲပါ" }, pairs: [
            { id: "rm-easy-1-p1", item: { en: "Coffee grounds", my: "ကော်ဖီအမှုန့်" }, answerStreamId: "compost" },
            { id: "rm-easy-1-p2", item: { en: "Newspaper", my: "သတင်းစာ" }, answerStreamId: "recycle" },
            { id: "rm-easy-1-p3", item: { en: "Apple core", my: "ပန်းသီးအူတိုင်" }, answerStreamId: "compost" },
            { id: "rm-easy-1-p4", item: { en: "Plastic bottle", my: "ပလတ်စတစ်ဗူး" }, answerStreamId: "recycle" },
          ] },
        ],
      },
      {
        id: "recycle-match-medium",
        index: 1,
        difficulty: 2,
        title: { en: "Recycle Rush", my: "အမြန်တွဲဖက်စိန်ခေါ်မှု" },
        subtitle: { en: "Faster than the bin", my: "မြန်မြန်ဆန်ဆန် မှန်အောင်တွဲပါ" },
        questions: [
          { kind: "match", id: "rm-med-1", prompt: { en: "Match the pair", my: "အတွဲမှန်အောင် တွဲပါ" }, pairs: [
            { id: "rm-med-1-p1", item: { en: "Glass jar", my: "ဖန်ပုလင်း" }, answerStreamId: "recycle" },
            { id: "rm-med-1-p2", item: { en: "Foam cup", my: "ဖော့ခွက်" }, answerStreamId: "trash" },
            { id: "rm-med-1-p3", item: { en: "Banana peel", my: "ငှက်ပျောခွံ" }, answerStreamId: "compost" },
            { id: "rm-med-1-p4", item: { en: "Aluminum can", my: "သံဗူး" }, answerStreamId: "recycle" },
            { id: "rm-med-1-p5", item: { en: "Egg shell", my: "ကြက်ဥခွံ" }, answerStreamId: "compost" },
          ] },
        ],
      },
      {
        id: "recycle-match-hard",
        index: 2,
        difficulty: 3,
        title: { en: "Eco Challenge", my: "အဆင့်မြင့် စိန်ခေါ်မှု" },
        subtitle: { en: "No second chances", my: "သေချာစဉ်းစားပြီး တွဲဖက်ပါ" },
        questions: [
          { kind: "match", id: "rm-hard-1", prompt: { en: "Match the pair", my: "အတွဲမှန်အောင် တွဲပါ" }, pairs: [
            { id: "rm-hard-1-p1", item: { en: "Greasy pizza box", my: "ဆီပေနေသော ပီဇာဗူး" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p2", item: { en: "Batteries", my: "ဓာတ်ခဲများ" }, answerStreamId: "hazardous" },
            { id: "rm-hard-1-p3", item: { en: "Plastic bag", my: "ပလတ်စတစ်အိတ်" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p4", item: { en: "Plastic straw", my: "ပလတ်စတစ်ပိုက်" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p5", item: { en: "Styrofoam", my: "ဖော့" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p6", item: { en: "Light bulb", my: "မီးသီး" }, answerStreamId: "hazardous" },
          ] },
        ],
      },
    ],
  },
];

export const quizGames = quizGameList;

export const getQuizGameById = (id: string | null | undefined) => quizGameList.find((game) => game.id === id);

export const getQuizLevelById = (gameId: string, levelId: string) =>
  getQuizGameById(gameId)?.levels.find((level) => level.id === levelId) || null;

export const LEVEL_DIFFICULTY_TEXT: Record<1 | 2 | 3, QuizText> = {
  1: { en: "Easy", my: "လွယ်" },
  2: { en: "Medium", my: "အလယ်အလတ်" },
  3: { en: "Hard", my: "ခက်" },
};
