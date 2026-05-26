import { Logger } from "../../core/logger.ts";
import { VectorStore } from "../../core/vector-store.ts";
import { EmbeddingService } from "../chronicler/embedding.ts";
import { renderTokenProfile } from "./profile-renderer.ts";
import { renderStrategy } from "./strategy-engine.ts";
import { LLMClient } from "./llm-client.ts";
import { join } from "path";
import type {
  MjolnirConfig,
  KeyMetrics,
  OracleDecision,
  ScouterRunOutput,
  SimilarTrade,
} from "../../core/types.ts";

export class Oracle {
  private config: MjolnirConfig;
  private logger: Logger;
  private llmClient: LLMClient;
  private strategyPath: string;
  private vectorStore: VectorStore;
  private embeddingService: EmbeddingService;

  constructor(config: MjolnirConfig) {
    this.config = config;
    this.logger = new Logger("Oracle");
    this.llmClient = new LLMClient(config.llm);
    this.strategyPath = join(process.cwd(), "src/data/strategy.md");
    this.vectorStore = new VectorStore();
    this.embeddingService = new EmbeddingService(config.embedding);
  }

  async init(): Promise<void> {
    await this.vectorStore.init();
    this.logger.info("Oracle initialized with vector store");
  }

  async run(scouterOutput: ScouterRunOutput): Promise<OracleDecision[]> {
    this.logger.info(`Processing ${scouterOutput.tokens.length} candidates...`);

    const analysisPromises = scouterOutput.tokens.map(async (token) => {
      try {
        const decision = await this.analyzeToken(
          token.address,
          token.key_metrics,
        );

        if (
          decision.decision === "BUY" &&
          decision.confidence >= this.config.agents.oracle.min_confidence
        ) {
          this.logger.info(
            `BUY ${token.address} (confidence: ${decision.confidence})`,
          );
        } else {
          this.logger.debug(
            `SKIP ${token.address} (confidence: ${decision.confidence})`,
          );
        }

        return decision;
      } catch (error) {
        this.logger.error(`Failed to analyze ${token.address}: ${error}`);
        return null;
      }
    });

    const results = await Promise.all(analysisPromises);
    const decisions = results.filter((d): d is OracleDecision => d !== null);

    this.logger.info(
      `Analysis complete: ${decisions.filter((d) => d.decision === "BUY").length} BUY, ${decisions.filter((d) => d.decision === "SKIP").length} SKIP`,
    );
    return decisions;
  }

  private async analyzeToken(
    address: string,
    metrics: KeyMetrics,
  ): Promise<OracleDecision> {
    const tokenName = (metrics["info.name"] as string) || "Unknown";
    const tokenSymbol = (metrics["info.symbol"] as string) || "???";
    const profile = renderTokenProfile(metrics, tokenName, tokenSymbol);

    let similarTrades: SimilarTrade[] = [];
    try {
      const embedding = await this.embeddingService.embed(profile);
      const results = await this.vectorStore.findSimilar(embedding, 3, 0.7);
      similarTrades = results.map((r) => ({
        token_address: r.token_address,
        token_name: r.token_name,
        token_symbol: r.token_symbol,
        decision: "BUY" as const,
        confidence: 0,
        reasoning: "",
        outcome: r.outcome,
        pnl_percent: r.pnl_percent,
        lesson_learned: r.lesson_learned,
        similarity_score: r.similarity_score,
      }));
    } catch (error) {
      this.logger.debug(`Similarity search failed: ${error}`);
    }

    let similarContext = "";
    if (similarTrades.length > 0) {
      similarContext =
        "\n\n## Similar Past Trades\n" +
        similarTrades
          .map(
            (t) =>
              `- ${t.token_symbol}: ${t.outcome} (${t.pnl_percent}%)\n  Lesson: ${t.lesson_learned}`,
          )
          .join("\n");
    }

    const strategy = renderStrategy(
      this.strategyPath,
      profile,
      metrics,
      tokenName,
      tokenSymbol,
    );

    const strategyWithSimilar = strategy + similarContext;

    const llmDecision = await this.llmClient.analyze(strategyWithSimilar);

    return {
      token_address: address,
      token_name: tokenName,
      token_symbol: tokenSymbol,
      decision: llmDecision.decision,
      confidence: llmDecision.confidence,
      reasoning: llmDecision.reasoning,
      key_metrics: metrics,
      similar_trades: similarTrades,
      strategy_rendered: strategyWithSimilar,
      timestamp: new Date(),
    };
  }
}
