var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var import_genai = require("@google/genai");
var import_dotenv = __toESM(require("dotenv"), 1);
import_dotenv.default.config();
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json({ limit: "20mb" }));
app.use(import_express.default.urlencoded({ extended: true, limit: "20mb" }));
var aiClient = null;
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("[Gemini] GEMINI_API_KEY is not set. Mock/smart fallback will be used if needed.");
    return null;
  }
  if (!aiClient) {
    aiClient = new import_genai.GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "KAORI API", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
});
app.post("/api/verify-mission", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/jpeg", missionId, missionName, targetKeyword } = req.body;
    if (!imageBase64) {
      return res.status(400).json({
        isMatch: false,
        detectedObject: "\u753B\u50CF\u306A\u3057",
        confidence: "low",
        comment: "\u5199\u771F\u30C7\u30FC\u30BF\u304C\u9078\u629E\u3055\u308C\u3066\u3044\u306A\u3044\u3088\u3046\u3067\u3059\u3002\u3082\u3046\u4E00\u5EA6\u64AE\u5F71\u3057\u3066\u307F\u3066\u306D\uFF01"
      });
    }
    const cleanBase64 = imageBase64.replace(/^data:image\/[a-zA-Z0-9+]+;base64,/, "");
    const ai = getGeminiClient();
    if (!ai) {
      console.log("[Gemini Verification] Fallback evaluation (no API key configured). Accepting for trial.");
      return res.json({
        isMatch: true,
        detectedObject: missionName || "\u304A\u98A8\u5442\u30B0\u30C3\u30BA",
        confidence: "high",
        comment: `${missionName}\u3092\u767A\u898B\u3057\u307E\u3057\u305F\uFF01\u6C17\u6301\u3061\u3088\u304F\u304A\u98A8\u5442\u306B\u5165\u308C\u3066\u7D20\u6674\u3089\u3057\u3044\u3067\u3059\u2728`,
        reasoning: "Fallback mode verification."
      });
    }
    const prompt = `\u3042\u306A\u305F\u306F\u300C\u304A\u98A8\u5442\u306B\u5165\u308A\u305F\u304F\u306A\u308B\u80B2\u6210\u30B2\u30FC\u30E0\u30A2\u30D7\u30EA KAORI\u300D\u306E\u512A\u3057\u3044AI\u5BE9\u5224\u3067\u3059\u3002
\u30E6\u30FC\u30B6\u30FC\u304C\u304A\u98A8\u5442\u306B\u5165\u3063\u305F\u8A3C\u660E\u3068\u3057\u3066\u5199\u771F\u3092\u63D0\u51FA\u3057\u307E\u3057\u305F\u3002

\u3010\u4ECA\u53D7\u3051\u3066\u3044\u308B\u30DF\u30C3\u30B7\u30E7\u30F3\u3011
- \u5BFE\u8C61\u30A2\u30A4\u30C6\u30E0: \u300C${missionName}\u300D (${targetKeyword})
- \u30DF\u30C3\u30B7\u30E7\u30F3ID: ${missionId}

\u3010\u5224\u5B9A\u57FA\u6E96\u3011
1. \u5199\u771F\u306E\u4E2D\u306B\u3001\u6307\u5B9A\u3055\u308C\u305F\u300C${missionName}\u300D\uFF08\u307E\u305F\u306F\u305D\u308C\u306B\u8A72\u5F53\u3059\u308B\u4E00\u822C\u7684\u306A\u304A\u98A8\u5442\u30FB\u6D17\u9762\u7528\u54C1\u3001\u5165\u6D74\u5264\u30FB\u30D0\u30B9\u30DC\u30E0\u30FB\u30D0\u30B9\u30BD\u30EB\u30C8\u306E\u30D1\u30C3\u30B1\u30FC\u30B8\u3084\u6E6F\u306B\u5165\u308C\u305F\u69D8\u5B50\u3001\u6E6F\u8239\u30FB\u304A\u6E6F\u304C\u5F35\u3089\u308C\u305F\u6D74\u69FD\u3001\u304A\u98A8\u5442\u7528\u30A2\u30D2\u30EB\u3084\u304A\u3082\u3061\u3083\u30FB\u6E6F\u6876\u3001\u30B7\u30E3\u30F3\u30D7\u30FC\u30FB\u30DC\u30C7\u30A3\u30BD\u30FC\u30D7\u30FB\u77F3\u9E78\u306E\u30DC\u30C8\u30EB\u3084\u30C1\u30E5\u30FC\u30D6\u3001\u30BF\u30AA\u30EB\u3001\u30C9\u30E9\u30A4\u30E4\u30FC\u306A\u3069\uFF09\u304C\u5199\u3063\u3066\u3044\u308B\u304B\u3092\u5224\u65AD\u3057\u3066\u304F\u3060\u3055\u3044\u3002
2. \u591A\u5C11\u6697\u304B\u3063\u305F\u308A\u3001\u659C\u3081\u3067\u3042\u3063\u305F\u308A\u3001\u8A70\u3081\u66FF\u3048\u7528\u3084\u4E00\u90E8\u306E\u753B\u89D2\u3001\u4F7F\u7528\u4E2D\u306E\u72B6\u614B\u3067\u3042\u3063\u3066\u3082\u3001\u5BFE\u8C61\u7269\u3068\u5408\u7406\u7684\u306B\u5224\u65AD\u3067\u304D\u308C\u3070\u5BDB\u5BB9\u306B isMatch = true \u3068\u3057\u3066\u304F\u3060\u3055\u3044\u3002\u7279\u306B\u300C\u5165\u6D74\u5264\u300D\u306F\u500B\u5305\u88C5\u888B\u3001\u7BB1\u3001\u30D0\u30B9\u30DC\u30E0\u672C\u4F53\u3001\u30D0\u30B9\u30BD\u30EB\u30C8\u5BB9\u5668\u3001\u307E\u305F\u306F\u8272\u3065\u3044\u305F\u6E6F\u8239\u306A\u3069\u3067\u3082OK\u3067\u3059\u3002
3. \u5168\u304F\u95A2\u4FC2\u306E\u306A\u3044\u3082\u306E\uFF08\u4F8B: \u30D1\u30BD\u30B3\u30F3\u753B\u9762\u3001\u673A\u306E\u4E0A\u306E\u66F8\u985E\u3001\u30DA\u30C3\u30C8\u3001\u5916\u306E\u98A8\u666F\u3001\u30DA\u30C3\u30C8\u30DC\u30C8\u30EB\u3084\u6587\u623F\u5177\u306A\u3069\u660E\u3089\u304B\u306B\u8A72\u5F53\u3057\u306A\u3044\u3082\u306E\uFF09\u3084\u3001\u771F\u3063\u6697\u30FB\u771F\u3063\u767D\u3067\u4F55\u3082\u5224\u5225\u4E0D\u80FD\u306A\u5834\u5408\u306E\u307F isMatch = false \u3068\u3057\u3066\u304F\u3060\u3055\u3044\u3002
4. \u30E6\u30FC\u30B6\u30FC\u3092\u8CAC\u3081\u306A\u3044\u6E29\u304B\u304F\u53EF\u611B\u3044\u30C8\u30FC\u30F3\u3067\u77ED\u3044\u65E5\u672C\u8A9E\u306E\u30B3\u30E1\u30F3\u30C8\uFF08comment\uFF09\u3092\u8FD4\u3057\u3066\u304F\u3060\u3055\u3044\u3002
5. \u5199\u771F\u306E\u4E2D\u3067\u898B\u3064\u304B\u3063\u305F\u4E3B\u306A\u7269\u4F53\u540D\u3092\u300CdetectedObject\u300D\uFF08\u4F8B: \u300C\u70AD\u9178\u5165\u6D74\u5264\u306E\u30D1\u30C3\u30B1\u30FC\u30B8\u300D\u300C\u304A\u6E6F\u304C\u5F35\u3089\u308C\u305F\u6E6F\u8239\u300D\u300C\u9EC4\u8272\u3044\u30E9\u30D0\u30FC\u30C0\u30C3\u30AF\u300D\u300C\u30B7\u30E3\u30F3\u30D7\u30FC\u30DC\u30C8\u30EB\u300D\u300C\u56FA\u5F62\u77F3\u9E78\u3068\u6CE1\u7ACB\u3066\u30CD\u30C3\u30C8\u300D\u300C\u30D8\u30A2\u30C9\u30E9\u30A4\u30E4\u30FC\u300D\u300C\u3075\u3093\u308F\u308A\u30D0\u30B9\u30BF\u30AA\u30EB\u300D\u300C\u6D17\u9854\u30D5\u30A9\u30FC\u30E0\u300D\u306A\u3069\uFF09\u306B\u8A18\u8F09\u3057\u3066\u304F\u3060\u3055\u3044\u3002
6. \u306A\u305C\u305D\u306E\u5224\u5B9A\u306B\u81F3\u3063\u305F\u304B\u306E\u5177\u4F53\u7684\u306A\u7406\u7531\uFF08reason\uFF09\u3092\u7C21\u6F54\u306B\u8A18\u8F09\u3057\u3066\u304F\u3060\u3055\u3044\uFF08\u4F8B: \u300C\u753B\u50CF\u306B\u5165\u6D74\u5264\u306E\u30D1\u30C3\u30B1\u30FC\u30B8\u3092\u78BA\u8A8D\u3057\u307E\u3057\u305F\u3002\u3044\u3044\u9999\u308A\u3067\u7652\u3084\u3055\u308C\u305D\u3046\u3067\u3059\u306D\uFF01\u300D\u300C\u753B\u50CF\u306B\u304A\u6E6F\u304C\u5F35\u3089\u308C\u305F\u6E6F\u8239\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\u300D\u300C\u753B\u50CF\u306B\u5199\u3063\u3066\u3044\u308B\u306E\u306F\u7B46\u8A18\u7528\u5177\u3067\u3001\u5165\u6D74\u5264\u306F\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u300D\u306A\u3069\uFF09\u3002

\u5FC5\u305A\u6307\u5B9A\u3055\u308C\u305FJSON\u30D5\u30A9\u30FC\u30DE\u30C3\u30C8\u306E\u307F\u3067\u56DE\u7B54\u3057\u3066\u304F\u3060\u3055\u3044\u3002`;
    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: {
        parts: [
          {
            inlineData: {
              data: cleanBase64,
              mimeType
            }
          },
          {
            text: prompt
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: import_genai.Type.OBJECT,
          properties: {
            isMatch: {
              type: import_genai.Type.BOOLEAN,
              description: "True if the target bath item is identified in the photo, false otherwise"
            },
            detectedObject: {
              type: import_genai.Type.STRING,
              description: "The primary object recognized in the picture (in Japanese)"
            },
            confidence: {
              type: import_genai.Type.STRING,
              description: "Confidence level: high, medium, or low"
            },
            reason: {
              type: import_genai.Type.STRING,
              description: "Specific reason for the judgment in Japanese"
            },
            comment: {
              type: import_genai.Type.STRING,
              description: "Encouraging and gentle comment in Japanese for the user"
            }
          },
          required: ["isMatch", "detectedObject", "confidence", "comment", "reason"]
        }
      }
    });
    const responseText = response.text ? response.text.trim() : "";
    let parsedResult;
    try {
      parsedResult = JSON.parse(responseText);
    } catch (parseErr) {
      console.error("Failed to parse Gemini response as JSON:", responseText, parseErr);
      const isMatch = !responseText.toLowerCase().includes("false") && !responseText.includes("\u898B\u3064\u304B\u308A\u307E\u305B\u3093");
      parsedResult = {
        isMatch,
        detectedObject: isMatch ? `${missionName}` : "\u78BA\u8A8D\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F",
        confidence: "medium",
        comment: isMatch ? `${missionName}\u3092\u78BA\u8A8D\u3067\u304D\u307E\u3057\u305F\uFF01\u304A\u98A8\u5442\u30BF\u30A4\u30E0\u304A\u75B2\u308C\u69D8\u3067\u3057\u305F\uFF01` : `${missionName}\u304C\u898B\u3064\u304B\u3089\u306A\u304B\u3063\u305F\u307F\u305F\u3044\u3002\u3082\u3046\u4E00\u5EA6\u64AE\u3063\u3066\u307F\u3088\u3046\uFF01`
      };
    }
    return res.json(parsedResult);
  } catch (error) {
    console.error("Error during Gemini photo verification:", error);
    return res.status(500).json({
      isMatch: false,
      detectedObject: "\u30A8\u30E9\u30FC",
      confidence: "low",
      comment: "\u901A\u4FE1\u307E\u305F\u306FAI\u89E3\u6790\u3067\u30A8\u30E9\u30FC\u304C\u767A\u751F\u3057\u307E\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u8A66\u3057\u3066\u307F\u3066\u306D\uFF01",
      error: error.message
    });
  }
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`\u{1F338} KAORI Server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
