# Facebook + Instagram ডেটা অটো আনার সেটআপ (Meta Graph API)

Facebook আর Instagram-এর ফলোয়ার সংখ্যা লগইন ছাড়া আনা যায় না। তবে Meta-র অফিশিয়াল **Graph API** দিয়ে নিজের পেজের ডেটা ফ্রিতে আনা যায়। সেটআপ একবার করলেই হয়, ১৫–২০ মিনিট লাগে। আপনার নিজের পেজের জন্য অ্যাপটা "Development" মোডেই চলবে, Meta-র রিভিউ লাগবে না।

> 🔒 Access token আপনার পাসওয়ার্ডের মতো। কাউকে দেবেন না, চ্যাটেও পেস্ট করবেন না। শুধু নিচের ফাইলে নিজে বসাবেন।

## ধাপ ১: Meta Developer অ্যাপ বানান
1. https://developers.facebook.com এ যান, আপনার Facebook দিয়ে লগইন করুন। প্রথমবার হলে "Get Started" দিয়ে ডেভেলপার অ্যাকাউন্ট চালু করুন।
2. **My Apps → Create App**। Use case-এ "Other" বেছে নিন, তারপর টাইপ **Business**।
3. নাম দিন, যেমন `Content Journey`। আপনার Business Portfolio সিলেক্ট করুন।

## ধাপ ২: টোকেন নিন
1. https://developers.facebook.com/tools/explorer এ **Graph API Explorer** খুলুন।
2. ডানে **Meta App**-এ আপনার নতুন অ্যাপ বেছে নিন।
3. **Permissions**-এ এগুলো যোগ করুন: `pages_show_list`, `pages_read_engagement`, `read_insights`, `instagram_basic`, `instagram_manage_insights`, `business_management`।
4. **Generate Access Token** চাপুন। পপআপে আপনার পেজ আর Instagram অ্যাকাউন্ট সিলেক্ট করে অনুমতি দিন।
5. এই টোকেন মাত্র ১–২ ঘণ্টা টেকে। লম্বা মেয়াদের করতে https://developers.facebook.com/tools/debug/accesstoken এ টোকেনটা পেস্ট করুন, নিচে **Extend Access Token** চাপুন, নতুন টোকেনটা কপি করুন।
6. Explorer-এ ফিরে টোকেনের ঘরে এই নতুন টোকেন বসান, আর রিকোয়েস্টে লিখুন: `me/accounts` → **Submit**।
7. ফলাফলে আপনার পেজের নিচে দুটো জিনিস পাবেন:
   - `access_token`: এটাই **পেজ টোকেন**, যার মেয়াদ সাধারণত শেষ হয় না।
   - `id`: এটা **Page ID**। Business Suite লিঙ্কের `asset_id` এর সাথে মিলিয়ে দেখবেন।

## ধাপ ৩: পোর্টালে বসান
`data\secrets.json` নামে একটা ফাইল বানিয়ে লিখুন:

```json
{
  "meta_page_id": "এখানে Page ID",
  "meta_token": "এখানে পেজ টোকেন",
  "graph_version": "v23.0"
}
```

তারপর পোর্টালের **📊 অ্যানালাইসিস** ট্যাবে **🔄 এখন আপডেট** চাপুন। Facebook আর Instagram কার্ডে "অটো" ট্যাগ দেখা গেলেই সেটআপ শেষ।

## সমস্যা হলে
- কার্ডের উপরে লাল লেখায় Meta-র এরর দেখাবে। "expired" লেখা এলে ধাপ ২ আবার করুন।
- "Unsupported get request" বা "version" নিয়ে এরর এলে `graph_version` বদলে নতুনটা দিন। Explorer-এর উপরে বর্তমান ভার্সন লেখা থাকে।
- Instagram না এলে দেখুন Instagram অ্যাকাউন্টটা **Professional (Business/Creator)** কিনা, আর Facebook পেজের সাথে কানেক্ট করা আছে কিনা।

## TikTok নিয়ে
TikTok-এর অফিশিয়াল API ব্যবহার করতে TikTok-এর অনুমোদন লাগে। আপনার পাবলিক প্রোফাইল থেকে ফলোয়ার, লাইক আর ভিডিও সংখ্যা এমনিতেই আসছে, তাই আপাতত আলাদা কিছু করার দরকার নেই।
