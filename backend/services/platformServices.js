/**
 * Twitter Service - Stub for Twitter API v2 Integration
 * To use: npm install twitter-api-v2
 */
class TwitterService {
  constructor() {
    this.isConfigured = !!(
      process.env.TWITTER_API_KEY && process.env.TWITTER_API_SECRET
    );

    if (this.isConfigured) {
      try {
        const { TwitterApi } = require("twitter-api-v2");
        this.client = new TwitterApi({
          appKey: process.env.TWITTER_API_KEY,
          appSecret: process.env.TWITTER_API_SECRET,
          accessToken: process.env.TWITTER_ACCESS_TOKEN,
          accessSecret: process.env.TWITTER_ACCESS_SECRET,
        });
        this.rwClient = this.client.readWrite;
      } catch (error) {
        console.log("Twitter API not available. Using demo mode.");
        this.isConfigured = false;
      }
    }
  }

  async searchMentions(brand, keywords = [], options = {}) {
    if (!this.isConfigured) {
      return this.generateDemoMentions(brand, keywords);
    }

    try {
      const searchTerms = [brand, ...keywords].filter(Boolean).join(" OR ");
      const tweets = await this.rwClient.v2.search(searchTerms, {
        max_results: options.maxResults || 100,
        "tweet.fields": ["created_at", "author_id", "public_metrics", "lang"],
        "user.fields": ["username", "public_metrics", "verified"],
      });

      return (tweets.data || []).map((tweet) => ({
        id: tweet.id,
        content: tweet.text,
        platform: "twitter",
        author: tweet.author_id,
        url: `https://twitter.com/i/web/status/${tweet.id}`,
        engagement: {
          likes: tweet.public_metrics?.like_count || 0,
          retweets: tweet.public_metrics?.retweet_count || 0,
          replies: tweet.public_metrics?.reply_count || 0,
        },
        publishedAt: new Date(tweet.created_at),
        raw: tweet,
      }));
    } catch (error) {
      console.error("Twitter search error:", error);
      throw new Error(`Twitter API Error: ${error.message}`);
    }
  }

  generateDemoMentions(brand, keywords) {
    // Demo data generation when API is not configured
    return [
      {
        content: `Just switched to ${brand}! Best decision ever 🎉`,
        platform: "twitter",
        author: "demo_user_1",
        url: "https://twitter.com/demo",
        engagement: { likes: 45, retweets: 12, replies: 5 },
        publishedAt: new Date(),
      },
    ];
  }
}

/**
 * Reddit Service - Stub for Reddit API Integration
 * To use: npm install snoowrap
 */
class RedditService {
  constructor() {
    this.isConfigured = !!(
      process.env.REDDIT_CLIENT_ID && process.env.REDDIT_CLIENT_SECRET
    );

    if (this.isConfigured) {
      try {
        const Snoowrap = require("snoowrap");
        // Support both refreshToken and username/password auth
        const config = {
          userAgent: process.env.REDDIT_USER_AGENT || "BrandTracker/1.0",
          clientId: process.env.REDDIT_CLIENT_ID,
          clientSecret: process.env.REDDIT_CLIENT_SECRET,
        };

        if (process.env.REDDIT_REFRESH_TOKEN) {
          config.refreshToken = process.env.REDDIT_REFRESH_TOKEN;
        } else if (process.env.REDDIT_USERNAME && process.env.REDDIT_PASSWORD) {
          config.username = process.env.REDDIT_USERNAME;
          config.password = process.env.REDDIT_PASSWORD;
        }

        this.reddit = new Snoowrap(config);
      } catch (error) {
        console.log("Reddit API not available. Using demo mode.");
        this.isConfigured = false;
      }
    }
  }

  async searchMentions(brand, keywords = [], options = {}) {
    if (!this.isConfigured) {
      return this.generateDemoMentions(brand);
    }

    try {
      const searchQuery = [brand, ...keywords].filter(Boolean).join(" OR ");
      const results = await this.reddit.search({
        query: searchQuery,
        time: options.time || "week",
        sort: options.sort || "top",
        limit: options.maxResults || 50,
      });

      return results.map((post) => ({
        id: post.id,
        content: post.title,
        body: post.selftext,
        platform: "reddit",
        author: post.author?.name,
        url: `https://reddit.com${post.permalink}`,
        engagement: {
          upvotes: post.ups,
          downvotes: post.downs,
          comments: post.num_comments,
        },
        subreddit: post.subreddit_name_prefixed,
        publishedAt: new Date(post.created_utc * 1000),
      }));
    } catch (error) {
      console.error("Reddit search error:", error);
      throw new Error(`Reddit API Error: ${error.message}`);
    }
  }

  generateDemoMentions(brand) {
    return [
      {
        content: `Discussion: ${brand} Product Review`,
        platform: "reddit",
        author: "demo_redditor",
        url: "https://reddit.com/r/products/demo",
        engagement: { upvotes: 234, downvotes: 12, comments: 45 },
        subreddit: "r/products",
        publishedAt: new Date(),
      },
    ];
  }
}

/**
 * Google News Service - Stub for Google News Integration
 * To use: npm install google-news-json
 */
class GoogleNewsService {
  constructor() {
    this.isConfigured = !!process.env.GOOGLE_NEWS_API_KEY;
  }

  async searchMentions(brand, keywords = [], options = {}) {
    if (!this.isConfigured) {
      return this.generateDemoMentions(brand);
    }

    try {
      // Implementation would use NewsAPI or similar
      // This is a stub showing the interface
      return [];
    } catch (error) {
      console.error("Google News error:", error);
      throw new Error(`Google News Error: ${error.message}`);
    }
  }

  generateDemoMentions(brand) {
    return [
      {
        content: `${brand} Announces Major Partnership`,
        platform: "news",
        author: "News Daily",
        url: "https://newsdaily.com/article",
        source: "News Daily",
        publishedAt: new Date(),
      },
    ];
  }
}

module.exports = {
  TwitterService,
  RedditService,
  GoogleNewsService,
};
