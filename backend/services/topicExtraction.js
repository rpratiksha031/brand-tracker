const natural = require("natural");
const TfIdf = natural.TfIdf;

function extractTopics(text, maxTopics = 3) {
  const tfidf = new TfIdf();
  tfidf.addDocument(text.toLowerCase());

  const topics = [];
  const items = tfidf.listTerms(0);

  // Common stop words to filter out
  const stopWords = [
    "the",
    "is",
    "at",
    "which",
    "on",
    "a",
    "an",
    "and",
    "or",
    "but",
    "in",
    "with",
    "to",
    "for",
    "of",
    "as",
    "by",
    "this",
    "that",
    "from",
  ];

  for (let i = 0; i < Math.min(maxTopics, items.length); i++) {
    const term = items[i].term;
    if (term.length > 3 && !stopWords.includes(term)) {
      topics.push(term);
    }
  }

  return topics;
}

module.exports = { extractTopics };
