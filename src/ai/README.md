# Green Intelligence AI & Models (`src/ai/`)

All AI scoring, waste forecasting, and Retrieval-Augmented Generation (RAG) modules live in this folder:

- **`src/ai/models/lead-scoring.ts`** — Weighted commercial opportunity scoring model (`computeAIScore`, `getPriorityFromScore`) using Business Type (25%), Business Size (15%), Waste Compatibility (30%), Depot Distance (15%), and Collection Potential (15%).
- **`src/ai/models/waste-forecasting.ts`** — Time-series waste volume and What-If scenario forecasting model (`buildWasteForecast`).
- **`src/ai/rag/rag-engine.ts`** — In-memory RAG indexer & retriever (`buildPlatformKnowledgeBase`, `retrieveRelevantDocs`, `generateLocalRagAnswer`), optional **Google Gemini 2.0 Flash** free-tier API grounding (`askGeminiWithRag`), and `.jsonl` training dataset export (`exportTrainingJsonl`).
- **`src/ai/index.ts`** — Public barrel export for `@/ai`.
