export { computeAIScore, getPriorityFromScore } from "./models/lead-scoring";
export { buildWasteForecast } from "./models/waste-forecasting";
export {
  askGeminiWithRag,
  buildPlatformKnowledgeBase,
  exportTrainingJsonl,
  generateLocalRagAnswer,
  retrieveRelevantDocs,
  type KnowledgeBaseInput,
  type RagDocument,
  type RagSearchResult,
} from "./rag/rag-engine";
