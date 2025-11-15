// Simulated data generator for demo purposes
class DataGeneratorService {
  constructor() {
    this.platforms = [
      "twitter",
      "facebook",
      "instagram",
      "reddit",
      "news",
      "blog",
    ];
    this.authors = [
      { name: "John Doe", handle: "@johndoe", followers: 1500 },
      { name: "Tech Reviewer", handle: "@techrev", followers: 50000 },
      { name: "Sarah Smith", handle: "@sarahsmith", followers: 800 },
      { name: "News Daily", handle: "@newsdaily", followers: 100000 },
      { name: "Customer Voice", handle: "@custvoice", followers: 200 },
    ];

    this.templates = {
      positive: [
        "Love {brand}! Best product I've ever used. #satisfied",
        "Just got my {brand} order. Exceeded expectations! ⭐⭐⭐⭐⭐",
        "{brand} customer service is amazing. Solved my issue in minutes!",
        "Recommending {brand} to all my friends. Quality is outstanding.",
        "The new {brand} feature is a game-changer! #innovation",
      ],
      negative: [
        "Disappointed with {brand}. Product broke after 2 days.",
        "{brand} customer service is terrible. Still waiting for response.",
        "Switching from {brand} to competitor. Too many issues.",
        "Warning: {brand} quality has declined significantly.",
        "{brand} is overpriced for what you get. Not worth it.",
      ],
      neutral: [
        "Anyone tried {brand} products? Looking for reviews.",
        "{brand} announced new product line for Q2.",
        "Comparing {brand} with alternatives. What's your experience?",
        "Stock update: {brand} shares trading at new levels.",
        "{brand} opens new store in downtown area.",
      ],
    };
  }

  generateMention(brandName) {
    const platform =
      this.platforms[Math.floor(Math.random() * this.platforms.length)];
    const author =
      this.authors[Math.floor(Math.random() * this.authors.length)];
    const sentimentType = this.getRandomSentiment();
    const templates = this.templates[sentimentType];
    const template = templates[Math.floor(Math.random() * templates.length)];
    const content = template.replace(/{brand}/g, brandName);

    return {
      platform,
      content,
      author: {
        name: author.name,
        handle: author.handle,
        followerCount: author.followers,
      },
      engagement: {
        likes: Math.floor(Math.random() * author.followers * 0.1),
        shares: Math.floor(Math.random() * author.followers * 0.01),
        comments: Math.floor(Math.random() * author.followers * 0.05),
      },
      reach: author.followers,
      publishedAt: new Date(
        Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000
      ),
    };
  }

  getRandomSentiment() {
    const rand = Math.random();
    if (rand < 0.4) return "positive";
    if (rand < 0.7) return "neutral";
    return "negative";
  }

  generateBulkMentions(brandName, count = 10) {
    const mentions = [];
    for (let i = 0; i < count; i++) {
      mentions.push(this.generateMention(brandName));
    }
    return mentions;
  }
}

module.exports = new DataGeneratorService();
