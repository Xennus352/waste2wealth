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
  { id: "compost", label: { en: "Compost", my: "မြေဩဇာပြုလုပ်" } },
  { id: "trash", label: { en: "Trash", my: "အမှိုက်" } },
  { id: "hazardous", label: { en: "Hazardous", my: "အန္တရာယ်ရှိ" } },
];

export const quizGameList: QuizGame[] = [
  {
    id: "eco-quiz",
    title: { en: "Eco Quiz", my: "သဘောသဘောမေးခွန်း" },
    tagline: { en: "Test your green knowledge", my: "သင့်နီးကပ်သော သဘာဝဆိုင်ရာ အကောင်းဆုံးမေးခွန်းများ စမ်းကြည့်ပါ" },
    description: { en: "Short bilingual quizzes about recycling, energy, and the planet.", my: "ပြန်လည်အသုံးချ၊ စွမ်းအင်နှင့် ကောလံသဘာဝအကြောင်း ဘေးထွက်သော မေးခွန်းများပါ။" },
    character: "fairy",
    accent: "#0b8f5f",
    levels: [
      {
        id: "eco-quiz-easy",
        index: 0,
        difficulty: 1,
        title: { en: "Recycling Basics", my: "ပြန်လည်အသုံးချကြောင့် အခြေခံများ" },
        subtitle: { en: "New to green habits?", my: "နီးကပ်ပုံ မရှိသေးသူလား" },
        questions: [
          {
            kind: "choice",
            id: "eco-easy-1",
            difficulty: 1,
            prompt: { en: "How long does it take a plastic bottle to decompose?", my: "ပလတ်စတစ်ခုက ပြင်းပြင်းထွက်လာအောင် ဘယ်လောက်ကြာကြာလဲ?" },
            options: [
              { id: "eco-easy-1-a", label: { en: "About 10 years", my: "နှစ်များ ဝန်း" } },
              { id: "eco-easy-1-b", label: { en: "About 450 years", my: "နှစ်များ 450" } },
              { id: "eco-easy-1-c", label: { en: "About 5,000 years", my: "နှစ်များ 5,000" } },
            ],
            answerOptionId: "eco-easy-1-b",
            why: { en: "Plastic can take centuries to break down.", my: "ပလတ်စတစ်တစ်ခုက တစ်ရက်မှာ ပြင်းထွက်လေသည်ဟု ခန့်မှန်းကြသည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-2",
            difficulty: 1,
            prompt: { en: "Which material can be recycled forever without losing quality?", my: "အရာတစ်ခုခုက အရည်အသွေး မပျက်စေဘဲ ထုတ်လုပ်နိုင်ခြေ ထက်ပိုကြာကြာ ပြန်လည်အသုံးချနိုင်သလား?" },
            options: [
              { id: "eco-easy-2-a", label: { en: "Paper", my: "စက္ကန့်" } },
              { id: "eco-easy-2-b", label: { en: "Plastic", my: "ပလတ်စတစ်" } },
              { id: "eco-easy-2-c", label: { en: "Aluminum", my: "သတ္တုကောက်" } },
            ],
            answerOptionId: "eco-easy-2-c",
            why: { en: "Aluminum is infinitely recyclable.", my: "သတ္တုကောက်သည် အမြဲကနောက်ကနေ ကနံ့သင့်သည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-3",
            difficulty: 1,
            prompt: { en: "What does the 'Reduce' in 'Reduce, Reuse, Recycle' mean?", my: "'Reduce, Reuse, Recycle' ထဲက 'Reduce' ဆိုတာဘာလဲ?" },
            options: [
              { id: "eco-easy-3-a", label: { en: "Using fewer resources", my: "အရည်အသွေးနည်းပါးသုံးခြင်း" } },
              { id: "eco-easy-3-b", label: { en: "Buying more", my: "ပိုများစွဲသုံးခြင်း" } },
              { id: "eco-easy-3-c", label: { en: "Selling old items", my: "အချို့ကို ရောင်းချခြင်း" } },
            ],
            answerOptionId: "eco-easy-3-a",
            why: { en: "Reduce means using fewer resources in the first place.", my: "Reduce ဆိုသည်မှာ အရည်အသွေးနည်းပါးသုံးခြင်းဖြစ်သည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-4",
            difficulty: 1,
            prompt: { en: "About what percent of energy is saved by recycling one aluminum can?", my: "သတ္တုကောက်တစ်ခုကို ပြန်လည်အသုံးချပြီးသောအချိန်အမြင့်မှ ဘယ်လောက်သွားသလဲ?" },
            options: [
              { id: "eco-easy-4-a", label: { en: "About 5%", my: "နှစ်မိုနှုန်း" } },
              { id: "eco-easy-4-b", label: { en: "About 95%", my: "နှစ်မိုနှုန်း 95" } },
              { id: "eco-easy-4-c", label: { en: "About 50%", my: "နှစ်မိုနှုန်း 50" } },
            ],
            answerOptionId: "eco-easy-4-b",
            why: { en: "Recycling aluminum saves about 95% of the energy needed to make new aluminum.", my: "သတ္တုကောက်ကို ပြန်လည်အသုံးချခြင်းဖြင့် အသစ်ထုတ်လုပ်ခြင်းထက် အချိန် 95 မှာ သွားသည်။" },
          },
          {
            kind: "choice",
            id: "eco-easy-5",
            difficulty: 1,
            prompt: { en: "What does composting turn food scraps into?", my: "Compost ဖြင့် အစားအစာအချို့ကို ဘာကြောင့် ပြုသလဲ?" },
            options: [
              { id: "eco-easy-5-a", label: { en: "Useful soil", my: "အသုပ်ကျသံဆေး" } },
              { id: "eco-easy-5-b", label: { en: "Plastic pellets", my: "ပလတ်စတစ်ပီလက်တစ်" } },
              { id: "eco-easy-5-c", label: { en: "Glass shards", my: "ဖန်လှော့စတာ" } },
            ],
            answerOptionId: "eco-easy-5-a",
            why: { en: "Composting turns scraps into nutrient-rich soil.", my: "Compost သည် အစားအစာအချို့ကို ပန်းကျွတ်သံဆေးထဲသို့ ပြုလုပ်သည်။" },
          },
        ],
      },
      {
        id: "eco-quiz-medium",
        index: 1,
        difficulty: 2,
        title: { en: "Waste Wisdom", my: "အမှိုက်ဆိုင်ရာ ပညာ" },
        subtitle: { en: "Sorting made simple", my: "စီမံရလွယ်ကူစေသော" },
        questions: [
          {
            kind: "choice",
            id: "eco-med-1",
            difficulty: 2,
            prompt: { en: "Where should a greasy pizza box go?", my: "Greasy pizza box က ဘယ်သို့သို့မှားရမလဲ?" },
            options: [
              { id: "eco-med-1-a", label: { en: "Recycle", my: "ပြန်လည်အသုံးချ" } },
              { id: "eco-med-1-b", label: { en: "Compost", my: "ပြုပြင်ခြင်း" } },
              { id: "eco-med-1-c", label: { en: "Trash", my: "အမှို" } },
            ],
            answerOptionId: "eco-med-1-c",
            why: { en: "Grease contaminates cardboard, so it belongs in trash.", my: "အဆီဓာတ်ကြောင်းကို ပြန်လည်အသုံးချနိုင်သော စက္ကန့်ကို ဆိုးရွားသည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-2",
            difficulty: 2,
            prompt: { en: "How many times can glass be recycled?", my: "Glass ကို ဘယ်ကြာကြာ ပြန်လည်အသုံးချနိုင်သလဲ?" },
            options: [
              { id: "eco-med-2-a", label: { en: "About 2 times", my: "နှစ်ကြိမ် ဝန်း" } },
              { id: "eco-med-2-b", label: { en: "About 10 times", my: "နှစ်ကြိမ် 10" } },
              { id: "eco-med-2-c", label: { en: "Infinitely", my: "အမြဲကနောက်ကနေ ကနံ့သင့်ပါတယ်" } },
            ],
            answerOptionId: "eco-med-2-c",
            why: { en: "Glass can be recycled infinitely.", my: "Glass ကို အမြဲကနောက်ကနေ ကနံ့သင့်သည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-3",
            difficulty: 2,
            prompt: { en: "Which item is biodegradable?", my: "ဘယ်သောအရာသည် ပုံမတီးနိုင်သလဲ?" },
            options: [
              { id: "eco-med-3-a", label: { en: "Banana peel", my: "ငါးကနံ့" } },
              { id: "eco-med-3-b", label: { en: "Plastic bottle", my: "ပလတ်စတစ်" } },
              { id: "eco-med-3-c", label: { en: "Aluminum can", my: "သတ္တုကောက်" } },
            ],
            answerOptionId: "eco-med-3-a",
            why: { en: "Banana peels break down naturally.", my: "ငါးကနံ့ကို သဘာဝအလိုအလျောက် ပြင်းပြင်းထွက်လေသည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-4",
            difficulty: 2,
            prompt: { en: "What valuable materials can e-waste recycling recover?", my: "E-waste ပြန်လည်အသုံးချခြင်းဖြင့် ဘာသာသင်များ ရရှိနိုင်သလဲ?" },
            options: [
              { id: "eco-med-4-a", label: { en: "Gold and copper", my: "ရွှေနှင့် ကန့်စတစ်" } },
              { id: "eco-med-4-b", label: { en: "Sand", my: "ကြားကောက်" } },
              { id: "eco-med-4-c", label: { en: "Plastic", my: "ပလတ်စတစ်" } },
            ],
            answerOptionId: "eco-med-4-a",
            why: { en: "E-waste recycling recovers precious metals.", my: "E-waste ပြန်လည်အသုံးချခြင်းဖြင့် ရွှေနှင့် ကန့်စတစ်တို့ကို ရရှိနိုင်သည်။" },
          },
          {
            kind: "choice",
            id: "eco-med-5",
            difficulty: 2,
            prompt: { en: "Why are plastic bags often not accepted in curbside recycling?", my: "ပလတ်စတစ်ကနကို ချိတ်ဆက်ထားသော ပစ္စည်းကြောင်းပြန်လည်အသုံးချခြင်းက ဘာကြောင့် မလ� 수용လဲ?" },
            options: [
              { id: "eco-med-5-a", label: { en: "They jam sorting machines", my: "စစ်ကူးစက်ကို ကျူးကျောက်သည်" } },
              { id: "eco-med-5-b", label: { en: "They melt too easily", my: "အမြဲမီးထွက်လို့ရသည်" } },
              { id: "eco-med-5-c", label: { en: "They are always toxic", my: "အမြဲသတ္တုဖြစ်သည်" } },
            ],
            answerOptionId: "eco-med-5-a",
            why: { en: "Plastic bags tangle sorting machines, so they are not recyclable curbside.", my: "ပလတ်စတစ်ကနကို စစ်ကူးစက်များကို ခြစ်တပ်သည်။" },
          },
        ],
      },
      {
        id: "eco-quiz-hard",
        index: 2,
        difficulty: 3,
        title: { en: "Eco Expert", my: "သဘာဝပညာရှင်" },
        subtitle: { en: "Master the planet", my: "ကမ္ဘာ့ကို ထိန်းချုပ်ပါ" },
        questions: [
          {
            kind: "choice",
            id: "eco-hard-1",
            difficulty: 3,
            prompt: { en: "About how much energy is saved by recycling one ton of paper?", my: "စက္ကန့်စုံတစ်ချက်ကို ပြန်လည်အသုံးချပြီးသောအချိန်အမြင့်မှ ဘယ်လောက်သွားသလဲ?" },
            options: [
              { id: "eco-hard-1-a", label: { en: "About 25%", my: "နှစ်မိုနှုန်း 25" } },
              { id: "eco-hard-1-b", label: { en: "About 60%", my: "နှစ်မိုနှုန်း 60" } },
              { id: "eco-hard-1-c", label: { en: "About 90%", my: "နှစ်မိုနှုန်း 90" } },
            ],
            answerOptionId: "eco-hard-1-b",
            why: { en: "Recycling paper saves about 60% of the energy of new paper.", my: "စက္ကန့်ကို ပြန်လည်အသုံးချခြင်းဖြင့် အသစ်ထုတ်လုပ်ခြင်းထက် အချိန် 60 မှာ သွားသည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-2",
            difficulty: 3,
            prompt: { en: "What does upcycling mean?", my: "Upcycling ဆိုသည်မှာ ဘာလဲ?" },
            options: [
              { id: "eco-hard-2-a", label: { en: "Making a new, better product", my: "အသစ်တစ်ခုကို ကောင်းမွန်တဲ့ ပစ္စည်းတစ်ခု ဖန်တီးခြင်း" } },
              { id: "eco-hard-2-b", label: { en: "Throwing waste away", my: "အမှိုက်ကို ပစ်ထားခြင်း" } },
              { id: "eco-hard-2-c", label: { en: "Buying new products", my: "အသစ်တစ်ခုကို ဝယ်ခြင်း" } },
            ],
            answerOptionId: "eco-hard-2-a",
            why: { en: "Upcycling turns waste into a new, higher-value product.", my: "Upcycling သည် အမှိုက်ကို အသစ်တစ်ခုဖြင့် ပိုမြင့်မားသော ပစ္စည်းတစ်ခုဖြစ်အောင် ပြုလုပ်သည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-3",
            difficulty: 3,
            prompt: { en: "Why are some plastics difficult to recycle?", my: "ဘဘောကြီးတဲ့ပလတ်စတစ်တွေ ပြန်လည်အသုံးချခြင်း ဘာကြောင့် မလွယ်ကူလဲ?" },
            options: [
              { id: "eco-hard-3-a", label: { en: "Mixed plastic types", my: "ပလတ်စတစ်အမျိုးအစားများ ရောထွေးခြင်း" } },
              { id: "eco-hard-3-b", label: { en: "Food waste", my: "အစားအစာမှို" } },
              { id: "eco-hard-3-c", label: { en: "Metal pieces", my: "သတ္တုအစိတ်အပိုင်း" } },
            ],
            answerOptionId: "eco-hard-3-a",
            why: { en: "Mixed plastics cannot be processed together.", my: "ပေါင်းစပ်ထားသောပလတ်စတစ်များကို တစ်စုံတစ်ရာက ပြင်ဆင်နိုင်သည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-4",
            difficulty: 3,
            prompt: { en: "Recycling aluminum saves about how much energy compared with making new aluminum?", my: "သတ္တုကောက်ကို ပြန်လည်အသုံးချပြီးသောအချိန်နှင့် အသစ်ထုတ်လုပ်ခြင်းနှစ်များ ဘယ်လောက်သွားသလဲ?" },
            options: [
              { id: "eco-hard-4-a", label: { en: "About 95%", my: "နှစ်မိုနှုန်း 95" } },
              { id: "eco-hard-4-b", label: { en: "About 45%", my: "နှစ်မိုနှုန်း 45" } },
              { id: "eco-hard-4-c", label: { en: "About 80%", my: "နှစ်မိုနှုန်း 80" } },
            ],
            answerOptionId: "eco-hard-4-a",
            why: { en: "Aluminum recycling saves about 95% of the energy of new aluminum.", my: "သတ္တုကောက်ကို ပြန်လည်အသုံးချခြင်းဖြင့် အသစ်ထုတ်လုပ်ခြင်းထက် အချိန် 95 မှာ သွားသည်။" },
          },
          {
            kind: "choice",
            id: "eco-hard-5",
            difficulty: 3,
            prompt: { en: "What happens to organic waste in composting?", my: "Composting တွင် အစားအစာမှိုဟာ ဘာဖြစ်သွားသလဲ?" },
            options: [
              { id: "eco-hard-5-a", label: { en: "It becomes soil", my: "သံဆေးဖြစ်သည်" } },
              { id: "eco-hard-5-b", label: { en: "It is burned", my: "မီးဖုတ်သည်" } },
              { id: "eco-hard-5-c", label: { en: "It is buried", my: "အမြင်ပြန်ထားသည်" } },
            ],
            answerOptionId: "eco-hard-5-a",
            why: { en: "Composting turns organic waste into soil.", my: "Composting သည် အစားအစာမှိုကို သံဆေးဖြစ်အောင် ပြုလုပ်သည်။" },
          },
        ],
      },
    ],
  },
  {
    id: "waste-sorter",
    title: { en: "Waste Sorter", my: "အမှိုက်ကို သင့်ခန်းစာများသုံးပါ" },
    tagline: { en: "Drag the right bin to each item", my: "ပစ္စည်းတစ်ခုချင်းစီအတွက် မှန်ကန်သော အမှိုက်ပစ္စည်းကို ရွေးပါ" },
    description: { en: "Sort everyday waste into the right bins with cute characters.", my: "ဂျက်မျိုးရိုးရှင်းသော ဂီတနှင့် ရွေးချယ်စရာများဖြင့် နေ့စဉ်အမှိုက်ကို စီမံစရာသင့်သည်။" },
    character: "bin",
    accent: "#d97706",
    levels: [
      {
        id: "waste-sorter-easy",
        index: 0,
        difficulty: 1,
        title: { en: "Sorting Basics", my: "စီမံစရာအခြေခံ" },
        subtitle: { en: "Small steps to big change", my: "ကြီးမားသော ပြောင်းလဲမှုအတွက် သေးငယ်သော အဆင့်များ" },
        questions: [
          { kind: "sort", id: "ws-easy-1", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Newspaper", my: "သတင်းကြောင်း" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-easy-2", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Apple peel", my: "ခေါက်ဆွဲ" }, answerStreamId: "compost", streams: quizStreams },
          { kind: "sort", id: "ws-easy-3", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Water bottle", my: "ရေကီကိုယ်" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-easy-4", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Bread", my: "အာလူး" }, answerStreamId: "compost", streams: quizStreams },
        ],
      },
      {
        id: "waste-sorter-medium",
        index: 1,
        difficulty: 2,
        title: { en: "Mixed Waste", my: "ရောစပ်ထားသော အမှိုက်" },
        subtitle: { en: "A little of everything", my: "အားလုံးအများအပြား ပါဝင်သည်" },
        questions: [
          { kind: "sort", id: "ws-med-1", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Cardboard box", my: "ကောက်တုံး" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-med-2", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Plastic wrapper", my: "ပလတ်စတစ်အိတ်" }, answerStreamId: "trash", streams: quizStreams },
          { kind: "sort", id: "ws-med-3", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Glass jar", my: "ဖန်ကိုယ်" }, answerStreamId: "recycle", streams: quizStreams },
          { kind: "sort", id: "ws-med-4", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Coffee grounds", my: "ကောက်မှုန့်" }, answerStreamId: "compost", streams: quizStreams },
        ],
      },
      {
        id: "waste-sorter-hard",
        index: 2,
        difficulty: 3,
        title: { en: "Tricky Trash", my: "မလိုအပ်သော အမှိုက်" },
        subtitle: { en: "Grease, toxins, and plastic", my: "အဆီဓာတ်၊ အာဟာရပစ္စည်းနှင့် ပလတ်စတစ်" },
        questions: [
          { kind: "sort", id: "ws-hard-1", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Greasy pizza box", my: "Greasy pizza box" }, answerStreamId: "trash", streams: quizStreams },
          { kind: "sort", id: "ws-hard-2", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Batteries", my: "မီးကိုယ်" }, answerStreamId: "hazardous", streams: quizStreams },
          { kind: "sort", id: "ws-hard-3", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Plastic straws", my: "ပလတ်စတစ်တောင်း" }, answerStreamId: "trash", streams: quizStreams },
          { kind: "sort", id: "ws-hard-4", prompt: { en: "Where should this go?", my: "ဤအရာက ဘယ်သို့သို့မှားရမလဲ?" }, item: { en: "Foam packaging", my: "ဖိုလ်ဖီ" }, answerStreamId: "trash", streams: quizStreams },
        ],
      },
    ],
  },
  {
    id: "recycle-match",
    title: { en: "Recycle Match", my: "ပြန်လည်အသုံးချ ကိစ္စ" },
    tagline: { en: "Pair every item with its right place", my: "ပစ္စည်းတစ်ခုချင်းစီနှင့် မှန်ကန်သော နေရာကို ကိစ္စခြင်းပါ" },
    description: { en: "Match waste items to the right disposal method.", my: "ပစ္စည်းနှင့် မှန်ကန်သော ပြန်လည်သုံးခြင်းနည်းကို ကိစ္စပါ။" },
    character: "leaf",
    accent: "#0891b2",
    levels: [
      {
        id: "recycle-match-easy",
        index: 0,
        difficulty: 1,
        title: { en: "First Pairs", my: "ပထမစီ ကိစ္စ" },
        subtitle: { en: "Small matches, big habits", my: "သေးငယ်သော ကိစ္စများ၊ ကြီးမားသော အလေ့အထ" },
        questions: [
          { kind: "match", id: "rm-easy-1", prompt: { en: "Match the pair", my: "ကိစ္စတစ်ခုကို ပစ္စည်းနှင့် မှန်ကန်သော နေရာကို ကိစ်ချပါ" }, pairs: [
            { id: "rm-easy-1-p1", item: { en: "Coffee grounds", my: "ကောက်မှုန့်" }, answerStreamId: "compost" },
            { id: "rm-easy-1-p2", item: { en: "Newspaper", my: "သတင်းကြောင်း" }, answerStreamId: "recycle" },
            { id: "rm-easy-1-p3", item: { en: "Apple core", my: "ခေါက်သာ" }, answerStreamId: "compost" },
            { id: "rm-easy-1-p4", item: { en: "Plastic bottle", my: "ပလတ်စတစ်" }, answerStreamId: "recycle" },
          ] },
        ],
      },
      {
        id: "recycle-match-medium",
        index: 1,
        difficulty: 2,
        title: { en: "Recycle Rush", my: "ပြန်လည်အသုံးချ ရွေးချယ်မှု" },
        subtitle: { en: "Faster than the bin", my: "အမှိုက်ထဲက ထွက်မြတ်မှုထက် မြန်ဆန်စေပါ" },
        questions: [
          { kind: "match", id: "rm-med-1", prompt: { en: "Match the pair", my: "ကိစ္စတစ်ခုကို ပစ္စည်းနှင့် မှန်ကန်သော နေရာကို ကိစ်ချပါ" }, pairs: [
            { id: "rm-med-1-p1", item: { en: "Glass jar", my: "ဖန်ကိုယ်" }, answerStreamId: "recycle" },
            { id: "rm-med-1-p2", item: { en: "Foam cup", my: "ဖိုလ်ဖီ" }, answerStreamId: "trash" },
            { id: "rm-med-1-p3", item: { en: "Banana peel", my: "ငါးကနံ့" }, answerStreamId: "compost" },
            { id: "rm-med-1-p4", item: { en: "Aluminum can", my: "သတ္တုကောက်" }, answerStreamId: "recycle" },
            { id: "rm-med-1-p5", item: { en: "Egg shell", my: "ကြက်ဥပြုတ်" }, answerStreamId: "compost" },
          ] },
        ],
      },
      {
        id: "recycle-match-hard",
        index: 2,
        difficulty: 3,
        title: { en: "Eco Challenge", my: "သဘာဝစစ်ဆေးမှု" },
        subtitle: { en: "No second chances", my: "နောက်ဆုံးကြိုးစားခြင်း" },
        questions: [
          { kind: "match", id: "rm-hard-1", prompt: { en: "Match the pair", my: "ကိစ္စတစ်ခုကို ပစ္စည်းနှင့် မှန်ကန်သော နေရာကို ကိစ်ချပါ" }, pairs: [
            { id: "rm-hard-1-p1", item: { en: "Greasy pizza box", my: "Greasy pizza box" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p2", item: { en: "Batteries", my: "မီးကိုယ်" }, answerStreamId: "hazardous" },
            { id: "rm-hard-1-p3", item: { en: "Plastic bag", my: "ပလတ်စတစ်ကနက" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p4", item: { en: "Plastic straw", my: "ပလတ်စတစ်တောင်း" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p5", item: { en: "Styrofoam", my: "Styrofoam" }, answerStreamId: "trash" },
            { id: "rm-hard-1-p6", item: { en: "Light bulb", my: "Light bulb" }, answerStreamId: "hazardous" },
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
  1: { en: "Easy", my: "လွယ်သော" },
  2: { en: "Medium", my: "အလယ်အလတ်" },
  3: { en: "Hard", my: "ခက်ခဲသော" },
};
