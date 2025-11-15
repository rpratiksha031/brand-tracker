const mongoose = require("mongoose");

const mentionSchema = new mongoose.Schema({
  brandId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Brand",
    required: true,
  },
  platform: {
    type: String,
    enum: [
      "twitter",
      "facebook",
      "instagram",
      "reddit",
      "news",
      "blog",
      "forum",
    ],
    required: true,
  },
  content: {
    type: String,
    required: true,
  },
  author: {
    name: String,
    handle: String,
    profileUrl: String,
    followerCount: Number,
  },
  url: String,
  sentiment: {
    score: Number,
    comparative: Number,
    label: {
      type: String,
      enum: ["positive", "negative", "neutral"],
      default: "neutral",
    },
  },
  topics: [String],
  engagement: {
    likes: { type: Number, default: 0 },
    shares: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
  },
  reach: Number,
  language: {
    type: String,
    default: "en",
  },
  location: {
    country: String,
    city: String,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  publishedAt: {
    type: Date,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

mentionSchema.index({ brandId: 1, publishedAt: -1 });
mentionSchema.index({ sentiment: 1 });
mentionSchema.index({ platform: 1 });

module.exports = mongoose.model("Mention", mentionSchema);
