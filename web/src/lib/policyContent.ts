import type { Localized } from '@/lib/content'

export interface PolicyPageContent {
  slug: 'privacy' | 'terms' | 'refund' | 'shipping'
  title: Localized
  paragraphs: Localized[]
}

// Templates for a typical Bangladeshi COD e-commerce store, drafted per
// data/content.json → footer._policyNote ("generate sensible BD e-commerce
// templates in both languages and mark them 'to be reviewed by client'").
// Pending Abrar IT / client legal review before go-live.
export const POLICY_PAGES: Record<PolicyPageContent['slug'], PolicyPageContent> = {
  privacy: {
    slug: 'privacy',
    title: { bn: 'প্রাইভেসি পলিসি', en: 'Privacy Policy' },
    paragraphs: [
      {
        bn: 'Mughal Tea আপনার ব্যক্তিগত তথ্যের গোপনীয়তাকে গুরুত্ব সহকারে দেখে। অর্ডার সম্পন্ন করার জন্য আমরা শুধুমাত্র আপনার নাম, মোবাইল নম্বর, ঠিকানা এবং অর্ডার সংক্রান্ত প্রয়োজনীয় তথ্য সংগ্রহ করি।',
        en: 'Mughal Tea takes the privacy of your personal information seriously. To complete your order, we collect only the information needed for that purpose — your name, mobile number, address, and order details.',
      },
      {
        bn: 'আপনার তথ্য শুধুমাত্র অর্ডার প্রক্রিয়াকরণ, ডেলিভারি এবং গ্রাহক সেবার জন্য ব্যবহার করা হয়। আপনার অনুমতি ছাড়া কোনো তৃতীয় পক্ষের কাছে আপনার তথ্য বিক্রি বা হস্তান্তর করা হয় না, কুরিয়ার পার্টনারকে ডেলিভারির জন্য প্রয়োজনীয় তথ্য দেওয়া ব্যতীত।',
        en: 'Your information is used only to process your order, arrange delivery, and provide customer support. We do not sell or share your data with third parties without your consent, except with our courier partner where necessary to deliver your order.',
      },
      {
        bn: 'আমাদের ওয়েবসাইটে পেমেন্ট তথ্য সরাসরি সংরক্ষণ করা হয় না — বিকাশ/নগদ লেনদেন সংশ্লিষ্ট প্রোভাইডারের মাধ্যমে সম্পন্ন হয়।',
        en: 'We do not store payment details directly on our website — bKash/Nagad transactions are completed through the respective provider.',
      },
      {
        bn: 'এই নীতিমালা সম্পর্কে কোনো প্রশ্ন থাকলে আমাদের হটলাইনে যোগাযোগ করুন।',
        en: 'If you have any questions about this policy, please contact us on our hotline.',
      },
    ],
  },
  terms: {
    slug: 'terms',
    title: { bn: 'শর্তাবলি', en: 'Terms & Conditions' },
    paragraphs: [
      {
        bn: 'Mughal Tea ওয়েবসাইট ব্যবহার করে অর্ডার করার মাধ্যমে আপনি নিচের শর্তাবলিতে সম্মত হচ্ছেন বলে গণ্য হবে।',
        en: 'By placing an order through the Mughal Tea website, you agree to the following terms.',
      },
      {
        bn: 'প্রোডাক্ট পেজে প্রদর্শিত দাম ও ছবি নির্দেশনামূলক; প্রকৃত প্যাকেজিং সামান্য ভিন্ন হতে পারে। দাম যেকোনো সময় পরিবর্তনের অধিকার সংরক্ষিত।',
        en: 'Prices and images shown on product pages are indicative; actual packaging may vary slightly. We reserve the right to change prices at any time.',
      },
      {
        bn: 'অর্ডার নিশ্চিত হওয়ার পর আমাদের প্রতিনিধি ফোনে যোগাযোগ করে অর্ডার নিশ্চিত করবেন। ভুল বা অসম্পূর্ণ তথ্যের কারণে অর্ডার বাতিল হতে পারে।',
        en: 'After you place an order, our representative will call to confirm it. Orders with incorrect or incomplete information may be cancelled.',
      },
      {
        bn: 'ক্যাশ অন ডেলিভারি অর্ডারে, ডেলিভারি নেওয়ার সময় সম্পূর্ণ মূল্য পরিশোধ করতে হবে। বারবার অর্ডার গ্রহণ না করলে সংশ্লিষ্ট নম্বর থেকে ভবিষ্যতে অর্ডার গ্রহণ সীমিত করা হতে পারে।',
        en: 'For Cash on Delivery orders, full payment is due at the time of delivery. Numbers that repeatedly refuse delivery may have future orders restricted.',
      },
    ],
  },
  refund: {
    slug: 'refund',
    title: { bn: 'রিফান্ড ও রিটার্ন', en: 'Refund & Return' },
    paragraphs: [
      {
        bn: 'পণ্য হাতে পাওয়ার সময় প্যাকেজ পরীক্ষা করে নিন। পণ্য ক্ষতিগ্রস্ত বা ভুল আইটেম পেলে ডেলিভারি নেওয়ার ২৪ ঘণ্টার মধ্যে আমাদের হটলাইনে জানান।',
        en: 'Please check the package at the time of delivery. If the product is damaged or the wrong item was delivered, let us know on our hotline within 24 hours of delivery.',
      },
      {
        bn: 'খাদ্যপণ্য হওয়ায়, প্যাকেট খোলা বা ব্যবহৃত অবস্থায় পণ্য ফেরত নেওয়া সম্ভব নয়, যদি না এতে প্রস্তুতকারক-জনিত ত্রুটি থাকে।',
        en: 'As this is a food product, opened or used packs cannot be returned unless there is a manufacturing defect.',
      },
      {
        bn: 'যাচাইয়ের পর সঠিক দাবির ক্ষেত্রে আমরা পণ্য প্রতিস্থাপন করব অথবা পরিশোধিত মূল্য ফেরত দেব। রিফান্ড সাধারণত ৭ কার্যদিবসের মধ্যে প্রক্রিয়া করা হয়।',
        en: 'Once verified, valid claims will be resolved with a replacement or a refund of the amount paid. Refunds are typically processed within 7 business days.',
      },
      {
        bn: 'ক্যাশ অন ডেলিভারির ক্ষেত্রে অর্ডার বাতিল হলে কোনো অর্থ পরিশোধের প্রয়োজন হয় না। অনলাইন পেমেন্টের ক্ষেত্রে, রিফান্ড একই পদ্ধতিতে ফেরত দেওয়া হবে।',
        en: 'For Cash on Delivery orders that are cancelled, no payment is required. For online payments, refunds are returned through the same method used to pay.',
      },
    ],
  },
  shipping: {
    slug: 'shipping',
    title: { bn: 'শিপিং পলিসি', en: 'Shipping Policy' },
    paragraphs: [
      {
        bn: 'আমরা কুরিয়ার সার্ভিসের মাধ্যমে সারা বাংলাদেশে ডেলিভারি দিয়ে থাকি। চট্টগ্রাম শহরের ভেতরে সাধারণত ১-২ কার্যদিবস, ঢাকায় ২-৩ কার্যদিবস এবং দেশের অন্যান্য স্থানে ৩-৫ কার্যদিবসে পণ্য পৌঁছে যায়।',
        en: 'We deliver across Bangladesh through courier partners. Delivery typically takes 1–2 business days within Chattogram city, 2–3 business days to Dhaka, and 3–5 business days elsewhere in the country.',
      },
      {
        bn: 'ডেলিভারি চার্জ এলাকাভেদে ভিন্ন হয় এবং চেকআউটে স্পষ্টভাবে দেখানো হয়। ১,৫০০ টাকার উপরে অর্ডারে ডেলিভারি সম্পূর্ণ ফ্রি।',
        en: 'Delivery charges vary by zone and are shown clearly at checkout. Delivery is completely free on orders above ৳1,500.',
      },
      {
        bn: 'প্রাকৃতিক দুর্যোগ, কুরিয়ার বিলম্ব বা অন্য অনিবার্য কারণে ডেলিভারির সময় কিছুটা বাড়তে পারে; এক্ষেত্রে আমরা আপনাকে ফোনে জানানোর চেষ্টা করব।',
        en: 'Delivery times may occasionally extend due to weather, courier delays, or other circumstances beyond our control; we will try to inform you by phone if this happens.',
      },
    ],
  },
}
