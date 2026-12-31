// Rise: My Heroine Journey — Google Apps Script (Code.gs)
// Free daily RSS + Gemini Flash simplifier served as JSONP.

const FEEDS = {
  Karnataka: "https://www.thehindu.com/news/national/karnataka/feeder/default.rss",
  India: "https://www.thehindu.com/news/national/feeder/default.rss",
  World: "https://www.thehindu.com/news/international/feeder/default.rss",
  Technology: "https://www.thehindu.com/sci-tech/technology/feeder/default.rss"
};

const CACHE_PROP_KEY = "RISE_LATEST_NEWS_JSON";

function doGet(e) {
  const callback = (e && e.parameter && e.parameter.callback) ? String(e.parameter.callback) : "";
  const safeCallback = /^[a-zA-Z0-9_$.]+$/.test(callback) ? callback : "";
  const props = PropertiesService.getScriptProperties();
  const stored = props.getProperty(CACHE_PROP_KEY);
  const payload = stored || JSON.stringify({
    dateKey: Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd"),
    updatedOn: "Not generated yet",
    sections: { Karnataka: [], India: [], World: [], Technology: [] },
    generalKnowledge: []
  });

  if (safeCallback) {
    return ContentService
      .createTextOutput(`${safeCallback}(${payload});`)
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService
    .createTextOutput(payload)
    .setMimeType(ContentService.MimeType.JSON);
}

function runDailyNewsJob() {
  const tz = Session.getScriptTimeZone() || "Asia/Kolkata";
  const now = new Date();
  const cutoff = now.getTime() - 24 * 60 * 60 * 1000;
  const dateKey = Utilities.formatDate(now, tz, "yyyy-MM-dd");

  const sections = {};
  Object.keys(FEEDS).forEach(sec => {
    sections[sec] = fetchTopFeedStories_(FEEDS[sec], cutoff, 3);
  });

  const simplified = simplifyWithGemini_(sections);
  const edition = {
    dateKey: dateKey,
    updatedOn: Utilities.formatDate(now, tz, "yyyy-MM-dd HH:mm z"),
    sections: simplified.sections,
    generalKnowledge: simplified.generalKnowledge
  };

  PropertiesService.getScriptProperties().setProperty(CACHE_PROP_KEY, JSON.stringify(edition));
}

function fetchTopFeedStories_(url, cutoffMs, limit) {
  const resp = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) return [];
  const xml = XmlService.parse(resp.getContentText());
  const root = xml.getRootElement();
  const channel = root.getChild("channel");
  if (!channel) return [];
  const items = channel.getChildren("item") || [];
  const stories = [];

  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const title = textOrEmpty_(it.getChild("title"));
    const link = textOrEmpty_(it.getChild("link"));
    const pubDateStr = textOrEmpty_(it.getChild("pubDate"));
    const desc = stripTags_(textOrEmpty_(it.getChild("description")));
    const pubMs = Date.parse(pubDateStr);
    if (!isNaN(pubMs) && pubMs < cutoffMs) continue;
    stories.push({
      title: title,
      source: "The Hindu",
      pubDate: pubDateStr,
      link: link,
      snippet: desc.slice(0, 400)
    });
    if (stories.length >= limit) break;
  }
  return stories;
}

function simplifyWithGemini_(sections) {
  const props = PropertiesService.getScriptProperties();
  const apiKey = props.getProperty("GEMINI_API_KEY");
  const model = props.getProperty("GEMINI_MODEL") || "gemini-2.5-flash";

  const fallbackSections = {};
  Object.keys(sections).forEach(k => {
    fallbackSections[k] = (sections[k] || []).map(st => ({
      title: st.title,
      source: st.source,
      pubDate: st.pubDate,
      link: st.link,
      simpleHeadline: st.title,
      simpleSummary: st.snippet ? st.snippet.slice(0, 220) : "Original headline available via link.",
      whyItMatters: "",
      difficultWords: []
    }));
  });

  if (!apiKey) {
    return { sections: fallbackSections, generalKnowledge: [] };
  }

  const prompt = [
    "You explain news for a complete beginner in simple English.",
    "Use ONLY facts present in the provided feed items. Never guess or invent facts.",
    "For each story, return simpleHeadline, simpleSummary (2-3 short sentences, or shorter if snippet is short), whyItMatters, and up to 2 difficultWords [{word, meaning}].",
    "Also return 3 generalKnowledge strings explaining background concepts from today's stories.",
    "Return strict JSON matching: {"sections": {"Karnataka":[...],"India":[...],"World":[...],"Technology":[...]}, "generalKnowledge": [...]}.",
    JSON.stringify(sections)
  ].join("\n");

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = UrlFetchApp.fetch(endpoint, {
      method: "post",
      contentType: "application/json",
      muteHttpExceptions: true,
      payload: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" }
      })
    });
    if (res.getResponseCode() !== 200) return { sections: fallbackSections, generalKnowledge: [] };
    const body = JSON.parse(res.getContentText());
    const rawText = (((body.candidates || [])[0] || {}).content || {}).parts?.[0]?.text || "";
    const parsed = JSON.parse(rawText);

    const out = {};
    Object.keys(sections).forEach(k => {
      const origList = sections[k] || [];
      const aiList = (parsed.sections && parsed.sections[k]) || [];
      out[k] = origList.map((st, idx) => {
        const ai = aiList[idx] || {};
        return {
          title: st.title,
          source: st.source,
          pubDate: st.pubDate,
          link: st.link,
          simpleHeadline: ai.simpleHeadline || st.title,
          simpleSummary: ai.simpleSummary || st.snippet || "",
          whyItMatters: ai.whyItMatters || "",
          difficultWords: Array.isArray(ai.difficultWords) ? ai.difficultWords.slice(0, 2) : []
        };
      });
    });
    return {
      sections: out,
      generalKnowledge: Array.isArray(parsed.generalKnowledge) ? parsed.generalKnowledge.slice(0, 3) : []
    };
  } catch (_) {
    return { sections: fallbackSections, generalKnowledge: [] };
  }
}

function textOrEmpty_(el) { return el ? String(el.getText() || "").trim() : ""; }
function stripTags_(s) { return String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }
