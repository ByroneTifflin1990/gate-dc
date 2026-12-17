// Fixed facts about the church, taken from randolphbarnwell.com/gate-ministries.
// Things the team changes often (giving details, YouTube channel, notices) live in
// Admin > Settings instead.

export const church = {
  name: "Gate Ministries Durban Central",
  short: "Gate DC",
  founded: "September 2005",
  renamed: "September 2013",
  formerName: "Eternal Sound Ministries",
  leaders: [
    {
      name: "Randolph Barnwell",
      role: "Senior elder",
      bio: "Randolph has served the Lord since 1982 and in active ministry since 1990. A teacher by training, he taught high school for seventeen years before planting the church in 2005. His gift is primarily teaching, with an apostolic-prophetic emphasis, and he writes study manuals, books, series teachings and music that set principles from God's Word to song. He also gives spiritual oversight to a few churches internationally.",
    },
    {
      name: "Rene Barnwell",
      role: "Co-founder",
      bio: "Rene and Randolph have been married since September 1990 and planted the church together. They have three sons and a daughter, and two grandsons.",
    },
  ],
  oversight: {
    name: "Thamo Naidoo",
    church: "Gate Ministries Sandton",
    url: "https://gatesandton.com",
  },
  service: {
    day: "Sunday",
    time: "9:00am",
    venue: "UNITE Building",
    place: "Howard College, University of KwaZulu-Natal",
    note: "At the back of the Howard College campus.",
    mapQuery: "UKZN Howard College, Durban",
    directionsPdf: "https://randolphbarnwell.com/images/DIRECTIONS%20TO%20GATE%20MINISTRIES.pdf",
  },
  houseChurches: {
    rhythm: "Every second Wednesday at 7pm",
    areas: ["Durban Central", "Durban North", "Westville / Pinetown", "Bluff", "Wentworth", "Merebank"],
    note: "We'll gladly look at starting a house church in a new area.",
  },
  values: [
    { name: "Love", text: "The family of God is built on love that is shown, not only spoken." },
    { name: "Covenant", text: "We walk with one another in committed, lasting relationship." },
    { name: "Integrity", text: "What we teach on Sunday, we live out from Monday." },
    { name: "Righteousness", text: "Right standing with God, worked out in right living." },
  ],
  mandate: [
    "Reconciling people to God through Jesus Christ.",
    "Bringing believers to maturity, to the full stature of Christ.",
    "Reflecting the image and glory of God in the earth.",
    "Advancing God's eternal purposes through the Church.",
    "Reconciling all things in Christ.",
  ],
  contact: {
    phones: ["083 272 9579", "078 921 3930"],
    email: "info@gatedc.co.za",
    postal: "P.O. Box 44013, Bluff, 4036",
  },
  social: {
    facebook: "https://www.facebook.com/GateMinistriesDurbanCentral",
    pastorSite: "https://randolphbarnwell.com",
    resources: "https://randolphbarnwell.com/gate-resources/",
  },
  scripture: {
    text: "This gate of the LORD, into which the righteous shall enter.",
    ref: "Psalm 118:20 (KJV)",
  },
};

export const defaultSettings = {
  // Gate Ministries Durban Central on YouTube (@GateMinistriesDurbanCentral)
  youtubeChannelId: "UCBpQ9IAukyZlWeSV8EQlKMg",
  liveNow: false,
  noticeBanner: "",
  // As published by the church on its YouTube channel.
  givingBank: "ABSA, Bluff Hillside Mall",
  givingAccountName: "Gate Ministries Durban Central",
  givingAccountNumber: "4064526307",
  givingBranchCode: "632005",
  givingSwiftCode: "ABSAZAJJ",
  givingReference: "Your name",
  paypalUrl: "https://paypal.me/RandolphBarnwell",
};
