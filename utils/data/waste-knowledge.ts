/**
 * Curated RAG knowledge base for Waste to Wealth (W2W AI).
 *
 * Each entry is a self-contained "chunk" that can be retrieved by keyword /
 * embedding similarity and injected into the local Gemma prompt. Content is
 * deliberately short, kid-friendly and bilingual (English + Burmese) so it
 * works for both UI languages without extra translation at inference time.
 */
export type KnowledgeChunk = {
  id: string;
  material: string;
  title: string;
  keywords: string[];
  content: string;
};

export const WASTE_KNOWLEDGE: KnowledgeChunk[] = [
  {
    id: "paper-01",
    material: "Paper",
    title: "Old newspapers and magazines",
    keywords: ["newspaper", "magazine", "paper", "စက္ကူ", "သတင်းစာ", "မဂ္ဂဇင်း"],
    content:
      "Old newspapers and magazines can become seed pots, gift wrap, or papier-mache bowls. Roll paper tubes into seedling pots, wrap gifts with the printed pages, or soak strips in flour paste to make a strong bowl. Keep paper dry and clean before reuse. Recycling paper saves trees and water. သတင်းစာဟောင်းနဲ့ မဂ္ဂဇင်းတွေကို အပင်စိုက်အိုး၊ လက်ဆောင်ထုပ်စက္ကူ၊ စက္ကူပန်းကန်လုံးတွေ ပြန်လုပ်လို့ရပါတယ်။",
  },
  {
    id: "paper-02",
    material: "Paper",
    title: "Cardboard boxes",
    keywords: ["cardboard", "box", "carton", "paper", "ကတ်ထူ", "ဘူး", "သေတ္တာ"],
    content:
      "Cardboard boxes make great organizers, compost bins, and kids' play houses. Cut and fold a box into drawer dividers, line it with a bag for compost, or decorate a big box as a play castle. Remove tape and staples first. Flatten boxes before taking them to recycling. ကတ်ထူသေတ္တာတွေကို အံဆွဲခွဲစိတ်၊ မြေစေးဘူး၊ ကလေးကစားအိမ်တွေအဖြစ် ပြန်သုံးနိုင်ပါတယ်။",
  },
  {
    id: "plastic-01",
    material: "Plastic",
    title: "Plastic bottles",
    keywords: ["bottle", "plastic", "planter", "ပုလင်း", "ပလတ်စတစ်", "အပင်စိုက်အိုး"],
    content:
      "Plastic bottles are perfect for planters, bird feeders, and storage. Cut a bottle in half, fill the bottom with soil, and hang it as a planter, or poke holes and hang it upside down as a bird feeder. Wash the bottle and remove the label first. Avoid using bottles that held chemicals. ပလတ်စတစ်ပုလင်းတွေကို အပင်စိုက်အိုး၊ ငှက်အစာကျွေးစင်၊ သိမ်းဆည်းဘူးတွေအဖြစ် ပြန်သုံးနိုင်ပါတယ်။",
  },
  {
    id: "plastic-02",
    material: "Plastic",
    title: "Plastic bags and takeout containers",
    keywords: ["bag", "container", "plastic", "အိတ်", "ဘူး", "ပလတ်စတစ်"],
    content:
      "Plastic bags can be reused as bin liners or woven into rope. Clean takeout containers can store leftovers or small parts. Reuse bags until they tear, then take them to a store drop-off. Never leave plastic bags in water or near small children. ပလတ်စတစ်အိတ်တွေကို အမှိုက်အိတ်အဖြစ် ပြန်သုံးနိုင်ပြီး ကြိုးယက်လို့လည်းရပါတယ်။",
  },
  {
    id: "wood-01",
    material: "Wood",
    title: "Wood scraps and pallets",
    keywords: ["wood", "pallet", "shelf", "scrap", "သစ်သား", "စာအုပ်စင်", "ပါလက်"],
    content:
      "Wood scraps and old pallets can become shelves, pencil holders, planters, and small stools. Sand the wood smooth, then nail or glue pieces together. A simple bookshelf can be made from three boards and two supports. Use gloves and ask an adult for help with cutting. သစ်သားအစွန်းတွေနဲ့ ပါလက်တွေကို စာအုပ်စင်၊ ခဲတံထည့်စင်၊ အပင်စိုက်အိုးတွေ ပြန်လုပ်နိုင်ပါတယ်။",
  },
  {
    id: "wood-02",
    material: "Wood",
    title: "Old furniture",
    keywords: ["furniture", "chair", "table", "ပရိဘောဂ", "ကုလားထိုင်", "စားပွဲ"],
    content:
      "Old furniture gets a second life with a coat of paint or new handles. A tired chair can become a plant stand, and a drawer can become a wall shelf. Fix loose joints with wood glue and sand rough spots before painting. Give furniture to a friend or list it on the W2W marketplace instead of throwing it away. ပရိဘောဂဟောင်းတွေကို ဆေးသုတ်၊ ကိုင်တွဲပြောင်းပြီး အသစ်လို ပြန်သုံးနိုင်ပါတယ်။",
  },
  {
    id: "metal-01",
    material: "Metal",
    title: "Metal cans and tins",
    keywords: ["can", "tin", "metal", "pencil", "သတ္တု", "ဘူး", "ခဲတံ"],
    content:
      "Clean metal cans make pencil cups, herb planters, and lanterns. Punch small drainage holes in the bottom before adding soil. Smooth any sharp edges with a file or ask an adult to help. Aluminum cans are valuable recycling material, so keep them separate from other waste. သတ္တုဘူးတွေကို ခဲတံထည့်ခွက်၊ ဟင်းသီးဟင်းရွက်စိုက်အိုး၊ မီးအိမ်တွေအဖြစ် ပြန်သုံးနိုင်ပါတယ်။",
  },
  {
    id: "metal-02",
    material: "Metal",
    title: "Scrap metal and wire",
    keywords: ["wire", "scrap", "metal", "ဝါယာ", "သတ္တုအစွန်း"],
    content:
      "Scrap wire and metal can be bent into hooks, frames, and garden markers. Twist copper wire into a ring for a keychain or shape it into a plant label. Wear gloves: cut metal edges are sharp. Take larger scrap metal to a recycling center rather than household bins. သတ္တုနဲ့ ဝါယာအစွန်းတွေကို ချိတ်၊ ဘောင်နဲ့ သီးနှံအမှတ်အသားတွေ ပြန်လုပ်နိုင်ပါတယ်။",
  },
  {
    id: "glass-01",
    material: "Glass",
    title: "Glass jars and bottles",
    keywords: ["glass", "jar", "bottle", "vase", "lamp", "ဖန်", "အိုး", "ပန်းအိုး", "မီးအိမ်"],
    content:
      "Glass jars and bottles become vases, lamps, and pantry storage. A bottle with a candle inside makes a pretty lantern, and a jar can hold rice, beans, or buttons. Wash thoroughly and peel off labels. Glass breaks easily, so children should ask an adult before cutting or drilling it. ဖန်အိုးနဲ့ ပုလင်းတွေကို ပန်းအိုး၊ မီးအိမ်၊ အစားအသောက်သိမ်းအိုးတွေအဖြစ် ပြန်သုံးနိုင်ပါတယ်။",
  },
  {
    id: "glass-02",
    material: "Glass",
    title: "Broken glass safety",
    keywords: ["broken", "glass", "safety", "ကွဲ", "ဖန်", "ဘေးကင်း"],
    content:
      "Never pick up broken glass with bare hands. Use a broom and dustpan, wrap the pieces in thick paper, and label the parcel 'broken glass'. Small broken pieces cannot go in most household recycling bins. When in doubt, ask an adult or your local recycling center. ကွဲနေတဲ့ဖန်ကို လက်ဗလာနဲ့ မကိုင်ပါနဲ့။ စာရွက်ထူထဲပတ်ပြီး 'ဖန်ကွဲ' လို့ တံဆိပ်တပ်ပါ။",
  },
  {
    id: "tire-01",
    material: "Tire",
    title: "Old tires",
    keywords: ["tire", "tyre", "planter", "garden", "တာယာ", "ဘီး", "အပင်စိုက်အိုး"],
    content:
      "Old tires make colorful garden planters, ottomans, and playground steps. Clean the tire, paint it with outdoor paint, fill it with soil, and plant flowers. Cut tires only with adult help and proper tools. Tires should not be burned because they release harmful smoke. တာယာဟောင်းတွေကို အရောင်သုတ်ပြီး ဥယျာဉ်အိုး၊ ထိုင်ခုံ၊ လှေကားထစ်တွေအဖြစ် ပြန်သုံးနိုင်ပါတယ်။ မီးမရှို့ပါနဲ့။",
  },
  {
    id: "fabric-01",
    material: "Other",
    title: "Old clothes and fabric scraps",
    keywords: ["cloth", "fabric", "tote", "bag", "shirt", "အဝတ်", "အိတ်", "အင်္ကျီ"],
    content:
      "Old clothes can become tote bags, cleaning rags, or woven rugs. Cut an old shirt into strips and braid them into a rope or bag handle. Denim makes especially strong bags. Donate wearable clothes first; only upcycle pieces that are torn or stained. အဝတ်ဟောင်းတွေကို အဝတ်အိတ်၊ သန့်ရှင်းရေးအဝတ်၊ ယက်လုပ်ဖျာတွေ ပြန်လုပ်နိုင်ပါတယ်။",
  },
  {
    id: "general-01",
    material: "Other",
    title: "How W2W points work",
    keywords: ["points", "coins", "earn", "reward", "ပွိုင့်", "ရမှတ်", "ဆု"],
    content:
      "In Waste to Wealth you earn points by listing reusable items, posting projects, and getting likes, comments, and shares on your posts. Spend points in the marketplace on upcycled goods. Bigger engagement gives more points: 10 likes earns 5 points, 25 likes earns 10 more, 50 likes earns 20 more, and 100 likes earns 40 more. Comments and shares have their own reward tiers. Waste to Wealth မှာ ပစ္စည်းတင်ခြင်း၊ ပို့စ်တင်ခြင်း၊ လိုင်း/မှတ်ချက်/မျှဝေမှုတွေကနေ ပွိုင့်ရပါတယ်။",
  },
  {
    id: "general-02",
    material: "Other",
    title: "Reduce, reuse, recycle",
    keywords: ["reduce", "reuse", "recycle", "eco", "circular", "လျှော့ချ", "ပြန်သုံး", "ပြန်လည်အသုံးပြု"],
    content:
      "The best order is: reduce what you buy, reuse what you have, then recycle what you cannot reuse. Reusing an item saves more energy than recycling it. Fix things before replacing them, share or sell items you no longer need, and sort recycling correctly. ဝယ်ယူမှုလျှော့ချ၊ ရှိပြီးသားကို ပြန်သုံး၊ ပြန်သုံးလို့မရမှ ပြန်လည်အသုံးပြု (recycle) လုပ်ပါ။",
  },
  {
    id: "general-03",
    material: "Other",
    title: "Safety rules for upcycling",
    keywords: ["safety", "sharp", "adult", "gloves", "ဘေးကင်း", "ဓား", "လက်အိတ်"],
    content:
      "Always ask an adult before cutting, drilling, or using glue guns. Wear gloves when handling metal, glass, or wire. Wash all found items with soap and water before reusing them. Never use containers that held chemicals or medicine for food storage. Work in a well-lit, tidy space. ဖြတ်တောက်ခြင်း၊ အပေါက်ဖောက်ခြင်းတွေမလုပ်ခင် လူကြီးမိဘကို မေးပါ။ သတ္တု၊ ဖန်၊ ဝါယာတွေကိုင်ရင် လက်အိတ်ဝတ်ပါ။",
  },
  {
    id: "points-01",
    material: "Points",
    title: "Earning and buying points",
    keywords: ["points", "buy points", "top up", "telegram", "bot", "reward", "like", "comment", "share", "ပွိုင့်", "ပွိုင့်ဝယ်", "လိုက်", "မှတ်ချက်", "မျှဝေ"],
    content:
      "You earn points automatically when your community post is liked, commented on, or shared by other accounts: 10 = +5 points, 25 = +10, 50 = +20, 100 = +40, and every higher milestone pays again. You can also buy points: open Exchange points, choose Buy points, connect the Telegram bot @waste2wealth_bot, pick a package, pay, and send the receipt photo in the bot chat. An admin checks the receipt and approves it, then the points are added to your balance and shown in your History. သင့်ပို့စ်ကို သူများက လိုက်/မှတ်ချက်/မျှဝေ လုပ်တိုင်း ပွိုင့်အလိုအလျောက် ရပါသည် — ၁၀ = ၅၊ ၂၅ = ၁၀၊ ၅၀ = ၂၀၊ ၁၀၀ = ၄၀ ပွိုင့်။ Telegram bot မှတစ်ဆင့် ပွိုင့်ဝယ်နိုင်ပြီး Admin အတည်ပြုပါက အလိုအလျောက် ဝင်ပါမည်။",
  },
];

/** Simple BM25-style lexical scoring over keywords, title and content. */
export function searchKnowledge(query: string, limit = 4): KnowledgeChunk[] {
  const terms = query
    .toLowerCase()
    .split(/[^a-z0-9\u1000-\u109f]+/)
    .filter((t) => t.length > 1);

  if (!terms.length) return [];

  return WASTE_KNOWLEDGE.map((chunk) => {
    const haystack = `${chunk.title} ${chunk.material} ${chunk.keywords.join(" ")} ${chunk.content}`.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (haystack.includes(term)) {
        score += 1;
        if (chunk.keywords.some((k) => k.toLowerCase().includes(term))) score += 2;
        if (chunk.title.toLowerCase().includes(term)) score += 1;
      }
    }
    return { chunk, score };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((r) => r.chunk);
}

export function buildRagContext(query: string): string {
  const hits = searchKnowledge(query);
  if (!hits.length) return "";
  return hits
    .map((h) => `[${h.material} / ${h.title}]\n${h.content}`)
    .join("\n\n");
}
