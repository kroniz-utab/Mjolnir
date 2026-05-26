# Mjolnir Implementation Plan

## TL;DR

> **Quick Summary**: Build an autonomous meme coin trading bot on Solana with 4-agent architecture (Scouter, Oracle, Executioner, Chronicler), LLM-powered analysis, Jupiter swap integration, and learning system using embeddings.
>
> **Deliverables**:
> - Complete TypeScript + Bun project structure
> - 4 agent modules (Scouter, Oracle, Executioner, Chronicler)
> - Config system (config.yaml, .env.enc, strategy.md)
> - SQLite + LanceDB storage layer
> - Jupiter swap integration (Order & Execute API)
> - Helius WSS pool monitoring
> - Telegram bot with interactive commands
> - Paper trade mode
> - Logging system (console + daily file)
>
> **Estimated Effort**: XL
> **Parallel Execution**: YES - 5 waves
> **Critical Path**: Core Types → Config → Storage → Agents → Orchestrator

---

## Context

### Original Request
Build an autonomous meme coin trading bot on Solana that:
- Uses LLM as the brain for token analysis
- Discovers tokens via GMGN-CLI and Jupiter
- Executes swaps via Jupiter Meta-Aggregator
- Monitors positions via Helius RPC WSS
- Learns from past trades using embeddings
- Supports customizable strategy via strategy.md
- Has flexible configuration via config.yaml

### Interview Summary
**Key Discussions**:
- Tech Stack: TypeScript + Bun
- LLM: Multi-model (OpenAI/Anthropic/custom), configurable base URL
- Architecture: 4 Agent (Scouter, Oracle, Executioner, Chronicler)
- Storage: SQLite (structured) + LanceDB (vector)
- Mode: Live + Paper trade
- Logging: Console [level][name] + daily file rotation

**Research Findings**:
- GMGN-CLI provides token discovery, info, security, traders, holders
- Jupiter API provides token metadata and swap execution
- Helius RPC WSS for real-time pool monitoring
- Reference JSON structures documented in design spec

---

## Work Objectives

### Core Objective
Build a production-ready autonomous trading bot that discovers, analyzes, executes, and learns from meme coin trades on Solana.

### Concrete Deliverables
- `src/` directory with all agent modules
- `config.yaml` configuration file
- `strategy.md` template
- `package.json` with all dependencies
- `README.md` with setup instructions

### Definition of Done
- [ ] Bot starts without errors
- [ ] Scouter discovers tokens from GMGN
- [ ] Oracle analyzes tokens with LLM
- [ ] Executioner executes swaps via Jupiter
- [ ] Chronicler records and learns from trades
- [ ] Telegram bot responds to commands
- [ ] Paper trade mode works without on-chain transactions

### Must Have
- All 4 agents functional
- Config validation with Zod
- Encrypted keyfile support
- Paper trade mode
- Logging system
- Error handling per agent

### Must NOT Have (Guardrails)
- No web dashboard (v1)
- No multi-chain support
- No multiple wallet support
- No backtesting with historical data

---

## Verification Strategy

### Test Decision
- **Infrastructure exists**: NO
- **Automated tests**: Tests after implementation
- **Framework**: bun test

### QA Policy
Every task includes agent-executed QA scenarios.
Evidence saved to `.sisyphus/evidence/task-{N}-{scenario-slug}.{ext}`.

---

## Execution Strategy

### Parallel Execution Waves

```
Wave 1 (Foundation - Start Immediately):
├── Task 1: Project Setup + Dependencies [quick]
├── Task 2: TypeScript Types + Interfaces [quick]
├── Task 3: Config Manager + Zod Validation [unspecified-high]
├── Task 4: Logger Module [quick]
└── Task 5: SQLite Database Schema + Connection [unspecified-high]

Wave 2 (Core Infrastructure - After Wave 1):
├── Task 6: Wallet Manager (encrypted keyfile) [unspecified-high]
├── Task 7: Vector Store (LanceDB) [unspecified-high]
├── Task 8: Telegram Bot Core [unspecified-high]
└── Task 9: GMGN CLI Wrapper [unspecified-high]

Wave 3 (Agents - After Wave 2):
├── Task 10: Scouter Agent [deep]
├── Task 11: Oracle Agent [deep]
├── Task 12: Executioner Agent [deep]
└── Task 13: Chronicler Agent [deep]

Wave 4 (Integration - After Wave 3):
├── Task 14: Main Orchestrator + Scheduler [deep]
├── Task 15: Strategy Engine (strategy.md rendering) [unspecified-high]
└── Task 16: Telegram Commands Integration [unspecified-high]

Wave 5 (Polish - After Wave 4):
├── Task 17: Paper Trade Mode [unspecified-high]
├── Task 18: Error Handling + Recovery [unspecified-high]
└── Task 19: README + Setup Instructions [writing]

Wave FINAL (Verification):
├── F1: Plan Compliance Audit [oracle]
├── F2: Code Quality Review [unspecified-high]
├── F3: Manual QA [unspecified-high]
└── F4: Scope Fidelity Check [deep]
-> Present results -> Get explicit user okay
```

### Dependency Matrix

- **1**: - - 2,3,4,5
- **2**: 1 - 10,11,12,13
- **3**: 1 - 10,11,12,13,14
- **4**: 1 - 10,11,12,13
- **5**: 1 - 7,10,11,12,13
- **6**: 1 - 12
- **7**: 1 - 11,13
- **8**: 1 - 14,16
- **9**: 1 - 10
- **10**: 2,3,4,5,9 - 14
- **11**: 2,3,4,5,7 - 14
- **12**: 2,3,4,5,6 - 14
- **13**: 2,3,4,5,7 - 14
- **14**: 8,10,11,12,13 - 15,16,17
- **15**: 3,14 - 17
- **16**: 8,14 - 17
- **17**: 14,15,16 - 18
- **18**: 17 - 19
- **19**: 18 - F1-F4

### Agent Dispatch Summary

- **Wave 1**: 5 tasks → T1-T5 `quick`
- **Wave 2**: 4 tasks → T6-T9 `unspecified-high`
- **Wave 3**: 4 tasks → T10-T13 `deep`
- **Wave 4**: 3 tasks → T14 `deep`, T15-T16 `unspecified-high`
- **Wave 5**: 3 tasks → T17-T18 `unspecified-high`, T19 `writing`
- **FINAL**: 4 tasks → F1 `oracle`, F2-F3 `unspecified-high`, F4 `deep`

---

## TODOs

- [ ] 1. Project Setup + Dependencies

  **What to do**:
  - Initialize Bun project: `bun init`
  - Create `package.json` with dependencies
  - Create `tsconfig.json` with strict TypeScript
  - Create directory structure: `src/agents/`, `src/core/`, `src/data/`, `runs/`, `logs/`
  - Install dependencies: `@solana/web3.js`, `@lancedb/lancedb`, `yaml`, `zod`, `grammy`
  - Create `.env.example` with required variables
  - Create `.gitignore`

  **Must NOT do**:
  - No actual implementation yet
  - No config files (those come in Task 3)

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple setup task, no complex logic
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 2,3,4,5)
  - **Blocks**: Tasks 2,3,4,5
  - **Blocked By**: None

  **References**:

  **Pattern References**:
  - None (new project)

  **API/Type References**:
  - Design Spec Section 11: Dependencies list

  **External References**:
  - Bun docs: https://bun.sh/docs
  - Solana web3.js: https://solana-labs.github.io/solana-web3.js/

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Project initializes without errors
    Tool: Bash
    Preconditions: None
    Steps:
      1. Run `bun install` in project root
      2. Run `bun run --version`
    Expected Result: Dependencies install successfully, bun version displays
    Failure Indicators: npm install errors, missing packages
    Evidence: .sisyphus/evidence/task-1-project-init.txt

  Scenario: TypeScript compiles
    Tool: Bash
    Preconditions: Task 1 complete
    Steps:
      1. Run `bunx tsc --noEmit`
    Expected Result: No TypeScript errors
    Failure Indicators: Type errors, missing types
    Evidence: .sisyphus/evidence/task-1-tsc-check.txt
  ```

  **Commit**: YES
  - Message: `chore: initialize project structure and dependencies`
  - Files: `package.json`, `tsconfig.json`, `.env.example`, `.gitignore`, directory structure

---

- [ ] 2. TypeScript Types + Interfaces

  **What to do**:
  - Create `src/core/types.ts` with all interfaces from Design Spec Section 4
  - Include: GmgnTrenchesToken, GmgnTrendingToken, GmgnTokenInfo, GmgnTokenSecurity
  - Include: JupiterToken, JupiterOrderResponse, JupiterExecuteResponse
  - Include: KeyMetrics, HardFilterCondition, RankingConfig
  - Include: OracleDecision, SimilarTrade, Position, TradeRecord
  - Include: ScouterRunOutput, MjolnirConfig
  - Export all types

  **Must NOT do**:
  - No implementation, only type definitions
  - No runtime code

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Type definitions only, no logic
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1,3,4,5)
  - **Blocks**: Tasks 10,11,12,13
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - Design Spec Section 4: All data models

  **API/Type References**:
  - `references/gmgn/market-trenches.json` - Trenches token structure
  - `references/gmgn/market-trending.json` - Trending token structure
  - `references/gmgn/token-info.json` - Token info structure
  - `references/gmgn/token-security.json` - Security structure
  - `references/jupiter/jupiter-token.json` - Jupiter token structure
  - `references/jupiter/jupiter-order-swap.json` - Order response
  - `references/jupiter/jupiter-exec-swap.json` - Execute response

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Types compile without errors
    Tool: Bash
    Preconditions: Task 1 complete
    Steps:
      1. Create src/core/types.ts with all interfaces
      2. Run `bunx tsc --noEmit`
    Expected Result: No TypeScript errors
    Failure Indicators: Type errors, missing exports
    Evidence: .sisyphus/evidence/task-2-types-compile.txt

  Scenario: Types match reference JSON structure
    Tool: Bash
    Preconditions: Task 2 complete
    Steps:
      1. Import types in test file
      2. Assign reference JSON data to typed variables
      3. Run `bunx tsc --noEmit`
    Expected Result: Reference data matches types without errors
    Failure Indicators: Type mismatch errors
    Evidence: .sisyphus/evidence/task-2-types-match.json
  ```

  **Commit**: YES
  - Message: `feat: add TypeScript types and interfaces`
  - Files: `src/core/types.ts`

---

- [ ] 3. Config Manager + Zod Validation

  **What to do**:
  - Create `src/core/config.ts`
  - Implement `loadConfig()` function that reads `config.yaml`
  - Define Zod schemas for all config sections
  - Validate config on load, throw clear errors if invalid
  - Support environment variable interpolation (e.g., `${HELIUS_API_KEY}`)
  - Export `MjolnirConfig` type

  **Must NOT do**:
  - No .env.enc handling (that's Task 6)
  - No config file creation

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Complex validation logic, environment variable handling
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1,2,4,5)
  - **Blocks**: Tasks 10,11,12,13,14
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - Design Spec Section 7: Config Architecture
  - Design Spec Section 7.2: config.yaml structure

  **API/Type References**:
  - `src/core/types.ts`: MjolnirConfig interface

  **External References**:
  - Zod docs: https://zod.dev/
  - yaml package: https://www.npmjs.com/package/yaml

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Valid config loads successfully
    Tool: Bash
    Preconditions: config.yaml exists with valid values
    Steps:
      1. Create test config.yaml
      2. Run loadConfig()
      3. Verify config object matches expected structure
    Expected Result: Config loads without errors, all fields present
    Failure Indicators: Validation errors, missing fields
    Evidence: .sisyphus/evidence/task-3-config-load.txt

  Scenario: Invalid config throws clear error
    Tool: Bash
    Preconditions: config.yaml with invalid values
    Steps:
      1. Create config.yaml with missing required fields
      2. Run loadConfig()
    Expected Result: Throws ZodError with clear message about what's wrong
    Failure Indicators: Generic error, unclear message
    Evidence: .sisyphus/evidence/task-3-config-validation-error.txt

  Scenario: Environment variables interpolated
    Tool: Bash
    Preconditions: .env with HELIUS_API_KEY=test123
    Steps:
      1. Create config.yaml with ${HELIUS_API_KEY}
      2. Run loadConfig()
    Expected Result: Config contains "test123", not "${HELIUS_API_KEY}"
    Failure Indicators: Literal ${...} in config
    Evidence: .sisyphus/evidence/task-3-env-interpolation.txt
  ```

  **Commit**: YES
  - Message: `feat: add config manager with Zod validation`
  - Files: `src/core/config.ts`

---

- [ ] 4. Logger Module

  **What to do**:
  - Create `src/core/logger.ts`
  - Implement `Logger` class with constructor(name)
  - Console output: `[LEVEL] [name] message`
  - File output: `logs/YYYY-MM-DD.log` with full timestamp
  - Log levels: DEBUG, INFO, WARN, ERROR
  - Daily rotation at midnight
  - Export Logger class

  **Must NOT do**:
  - No external logging libraries
  - No complex configuration

  **Recommended Agent Profile**:
  - **Category**: `quick`
    - Reason: Simple module, clear requirements
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1,2,3,5)
  - **Blocks**: Tasks 10,11,12,13
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - Design Spec Section 10: Logging

  **API/Type References**:
  - None

  **External References**:
  - Node.js fs module: https://nodejs.org/api/fs.html

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Console output format correct
    Tool: Bash
    Preconditions: Logger created with name "Test"
    Steps:
      1. Create logger: new Logger("Test")
      2. Call logger.info("Hello")
      3. Capture console output
    Expected Result: Output is "[INFO] [Test] Hello"
    Failure Indicators: Wrong format, missing brackets
    Evidence: .sisyphus/evidence/task-4-console-format.txt

  Scenario: File output created
    Tool: Bash
    Preconditions: logs/ directory exists
    Steps:
      1. Create logger with name "Test"
      2. Call logger.info("Test message")
      3. Check logs/ directory for today's file
    Expected Result: File exists with timestamped log entry
    Failure Indicators: No file, wrong format
    Evidence: .sisyphus/evidence/task-4-file-output.txt

  Scenario: Daily rotation works
    Tool: Bash
    Preconditions: Logger running
    Steps:
      1. Create logger
      2. Simulate date change (mock Date)
      3. Call logger.info("New day")
    Expected Result: New log file created for new date
    Failure Indicators: Same file used, no rotation
    Evidence: .sisyphus/evidence/task-4-daily-rotation.txt
  ```

  **Commit**: YES
  - Message: `feat: add logger with console and daily file output`
  - Files: `src/core/logger.ts`

---

- [ ] 5. SQLite Database Schema + Connection

  **What to do**:
  - Create `src/core/database.ts`
  - Implement `Database` class with init() method
  - Create tables: positions, trade_records, daily_stats
  - Use `bun:sqlite` (built-in)
  - Enable WAL mode
  - Export Database class

  **Must NOT do**:
  - No ORMs
  - No migration system (simple CREATE TABLE IF NOT EXISTS)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Database schema design, SQLite configuration
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 1 (with Tasks 1,2,3,4)
  - **Blocks**: Tasks 7,10,11,12,13
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - Design Spec Section 6.1: SQLite Schema

  **API/Type References**:
  - `src/core/types.ts`: Position, TradeRecord interfaces

  **External References**:
  - bun:sqlite: https://bun.sh/docs/api/sqlite

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Database initializes without errors
    Tool: Bash
    Preconditions: None
    Steps:
      1. Create Database instance
      2. Call db.init()
      3. Check for database file
    Expected Result: Database file created, tables exist
    Failure Indicators: SQLite errors, missing tables
    Evidence: .sisyphus/evidence/task-5-db-init.txt

  Scenario: WAL mode enabled
    Tool: Bash
    Preconditions: Database initialized
    Steps:
      1. Query: PRAGMA journal_mode
      2. Check result
    Expected Result: journal_mode is "wal"
    Failure Indicators: journal_mode is "delete" or other
    Evidence: .sisyphus/evidence/task-5-wal-mode.txt

  Scenario: Can insert and query positions
    Tool: Bash
    Preconditions: Database initialized
    Steps:
      1. Insert test position
      2. Query positions table
      3. Verify data matches
    Expected Result: Position inserted and retrieved correctly
    Failure Indicators: SQL errors, data mismatch
    Evidence: .sisyphus/evidence/task-5-crud-test.txt
  ```

  **Commit**: YES
  - Message: `feat: add SQLite database with schema`
  - Files: `src/core/database.ts`

---

- [ ] 6. Wallet Manager (encrypted keyfile)

  **What to do**:
  - Create `src/core/wallet.ts`
  - Implement `WalletManager` class
  - Load encrypted keyfile from path in config
  - Decrypt with password from .env
  - Return Keypair for signing
  - Support both base58 and file format

  **Must NOT do**:
  - No plaintext key storage
  - No key generation

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Security-critical, encryption handling
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 7,8,9)
  - **Blocks**: Task 12
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - Design Spec Section 7: Config Architecture (.env.enc)

  **API/Type References**:
  - `@solana/web3.js` Keypair

  **External References**:
  - Solana Keypair: https://solana-labs.github.io/solana-web3.js/classes/Keypair.html

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Load wallet from encrypted keyfile
    Tool: Bash
    Preconditions: Encrypted keyfile exists, password in .env
    Steps:
      1. Create WalletManager
      2. Call wallet.load()
      3. Verify Keypair returned
    Expected Result: Keypair loaded successfully
    Failure Indicators: Decryption error, invalid key
    Evidence: .sisyphus/evidence/task-6-wallet-load.txt

  Scenario: Wrong password fails gracefully
    Tool: Bash
    Preconditions: Encrypted keyfile exists
    Steps:
      1. Set wrong password in .env
      2. Call wallet.load()
    Expected Result: Clear error message about wrong password
    Failure Indicators: Generic error, crash
    Evidence: .sisyphus/evidence/task-6-wrong-password.txt
  ```

  **Commit**: YES
  - Message: `feat: add wallet manager with encrypted keyfile support`
  - Files: `src/core/wallet.ts`

---

- [ ] 7. Vector Store (LanceDB)

  **What to do**:
  - Create `src/core/vector-store.ts`
  - Implement `VectorStore` class
  - Initialize LanceDB connection
  - Create trade_records table with vector column
  - Implement storeTrade() method
  - Implement findSimilar() method with cosine similarity
  - Export VectorStore class

  **Must NOT do**:
  - No external vector DB services
  - No complex indexing (basic LanceDB is sufficient)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: New technology (LanceDB), vector operations
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 6,8,9)
  - **Blocks**: Tasks 11,13
  - **Blocked By**: Task 5

  **References**:

  **Pattern References**:
  - Design Spec Section 6.2: LanceDB Schema

  **API/Type References**:
  - `src/core/types.ts`: LanceTradeRecord, SimilarTrade

  **External References**:
  - LanceDB docs: https://lancedb.github.io/lancedb/

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: LanceDB initializes
    Tool: Bash
    Preconditions: None
    Steps:
      1. Create VectorStore instance
      2. Call vs.init()
      3. Check for database directory
    Expected Result: LanceDB directory created, table exists
    Failure Indicators: Initialization error
    Evidence: .sisyphus/evidence/task-7-lancedb-init.txt

  Scenario: Store and retrieve trade
    Tool: Bash
    Preconditions: VectorStore initialized
    Steps:
      1. Create test trade with embedding
      2. Call vs.storeTrade()
      3. Query similar trades
    Expected Result: Trade stored and retrievable
    Failure Indicators: Storage error, query failure
    Evidence: .sisyphus/evidence/task-7-store-retrieve.txt

  Scenario: Similarity search works
    Tool: Bash
    Preconditions: Multiple trades stored
    Steps:
      1. Store 3 trades with different embeddings
      2. Query with embedding similar to trade #1
      3. Check results
    Expected Result: Most similar trade returned first
    Failure Indicators: Wrong order, no results
    Evidence: .sisyphus/evidence/task-7-similarity-search.txt
  ```

  **Commit**: YES
  - Message: `feat: add LanceDB vector store for trade embeddings`
  - Files: `src/core/vector-store.ts`

---

- [ ] 8. Telegram Bot Core

  **What to do**:
  - Create `src/core/telegram.ts`
  - Implement `TelegramBot` class using grammy
  - Register command handlers: /pause, /resume, /status, /positions, /pnl, /paper
  - Implement sendMessage() for notifications
  - Handle errors gracefully
  - Export TelegramBot class

  **Must NOT do**:
  - No complex state management
  - No inline keyboards (v1)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Bot framework, command handling
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 6,7,9)
  - **Blocks**: Tasks 14,16
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - PRD Section 3.7: Telegram Bot

  **API/Type References**:
  - grammy docs: https://grammy.dev/

  **External References**:
  - Telegram Bot API: https://core.telegram.org/bots/api

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Bot starts without errors
    Tool: Bash
    Preconditions: Bot token in .env
    Steps:
      1. Create TelegramBot instance
      2. Call bot.start()
      3. Check for errors
    Expected Result: Bot starts, no errors
    Failure Indicators: Connection error, invalid token
    Evidence: .sisyphus/evidence/task-8-bot-start.txt

  Scenario: Commands registered
    Tool: Bash
    Preconditions: Bot started
    Steps:
      1. Check registered commands
      2. Verify /pause, /resume, /status exist
    Expected Result: All commands registered
    Failure Indicators: Missing commands
    Evidence: .sisyphus/evidence/task-8-commands.txt
  ```

  **Commit**: YES
  - Message: `feat: add Telegram bot with command handlers`
  - Files: `src/core/telegram.ts`

---

- [ ] 9. GMGN CLI Wrapper

  **What to do**:
  - Create `src/agents/scouter/gmgn-cli.ts`
  - Implement functions: discoverTrending(), discoverTrenches()
  - Implement functions: enrichTokenInfo(), enrichTokenSecurity()
  - Implement functions: enrichTraders(), enrichHolders()
  - Use Bun.spawn() to call gmgn-cli
  - Parse JSON output
  - Implement retry with exponential backoff

  **Must NOT do**:
  - No rate limiting (use backoff on errors)
  - No caching

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: CLI spawning, JSON parsing, error handling
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 2 (with Tasks 6,7,8)
  - **Blocks**: Task 10
  - **Blocked By**: Task 1

  **References**:

  **Pattern References**:
  - Design Spec Section 5.1.1: Discovery
  - Design Spec Section 5.1.2: Enrichment

  **API/Type References**:
  - `references/gmgn/market-trenches.json`
  - `references/gmgn/market-trending.json`
  - `references/gmgn/token-info.json`
  - `references/gmgn/token-security.json`

  **External References**:
  - Bun.spawn: https://bun.sh/docs/api/spawn

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Discover trending tokens
    Tool: Bash
    Preconditions: gmgn-cli installed
    Steps:
      1. Call discoverTrending()
      2. Check returned array
    Expected Result: Array of GmgnTrendingToken returned
    Failure Indicators: CLI error, parse error
    Evidence: .sisyphus/evidence/task-9-trending.txt

  Scenario: Enrich token info
    Tool: Bash
    Preconditions: gmgn-cli installed, valid token address
    Steps:
      1. Call enrichTokenInfo(address)
      2. Check returned object
    Expected Result: GmgnTokenInfo returned with all fields
    Failure Indicators: CLI error, missing fields
    Evidence: .sisyphus/evidence/task-9-enrich-info.txt

  Scenario: Retry on failure
    Tool: Bash
    Preconditions: gmgn-cli will fail first time
    Steps:
      1. Mock CLI to fail first call
      2. Call function
      3. Check retry count
    Expected Result: Retries with backoff, succeeds on retry
    Failure Indicators: No retry, immediate failure
    Evidence: .sisyphus/evidence/task-9-retry.txt
  ```

  **Commit**: YES
  - Message: `feat: add GMGN CLI wrapper with retry`
  - Files: `src/agents/scouter/gmgn-cli.ts`

---

- [ ] 10. Scouter Agent

  **What to do**:
  - Create `src/agents/scouter/index.ts`
  - Implement full Scouter pipeline:
    1. Discovery (GMGN CLI)
    2. Enrichment (token info, security, Jupiter)
    3. Key Metrics extraction
    4. Hard Filter application
    5. Ranking (weighted composite score)
    6. Top-N selection
    7. Output to JSON file
  - Implement `key-metrics.ts`, `hard-filter.ts`, `ranking.ts`
  - Implement `enrichment.ts` for Jupiter API calls

  **Must NOT do**:
  - No Oracle integration (that's Task 11)
  - No database writes

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Complex pipeline, multiple modules, data processing
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 11,12,13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 2,3,4,5,9

  **References**:

  **Pattern References**:
  - Design Spec Section 5.1: Scouter Implementation
  - Design Spec Section 5.1.3: Key Metrics Extraction
  - Design Spec Section 5.1.4: Hard Filter
  - Design Spec Section 5.1.5: Ranking

  **API/Type References**:
  - `src/core/types.ts`: KeyMetrics, HardFilterCondition, RankingConfig
  - `src/agents/scouter/gmgn-cli.ts`: All GMGN functions

  **External References**:
  - Jupiter Token API: https://api.jup.ag/tokens/v2/search

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Full Scouter pipeline executes
    Tool: Bash
    Preconditions: Config valid, gmgn-cli working
    Steps:
      1. Run Scouter pipeline
      2. Check runs/ directory for output file
    Expected Result: JSON file with token candidates created
    Failure Indicators: Pipeline error, no output
    Evidence: .sisyphus/evidence/task-10-pipeline.txt

  Scenario: Key metrics extracted correctly
    Tool: Bash
    Preconditions: Raw token data available
    Steps:
      1. Run extractKeyMetrics() with test data
      2. Verify only whitelisted fields present
    Expected Result: Only configured metrics in output
    Failure Indicators: Extra fields, missing fields
    Evidence: .sisyphus/evidence/task-10-key-metrics.txt

  Scenario: Hard filter removes invalid tokens
    Tool: Bash
    Preconditions: Tokens with various metrics
    Steps:
      1. Apply hard filter to test tokens
      2. Verify tokens below thresholds removed
    Expected Result: Only valid tokens pass filter
    Failure Indicators: Invalid tokens pass, valid tokens removed
    Evidence: .sisyphus/evidence/task-10-hard-filter.txt

  Scenario: Ranking orders by score
    Tool: Bash
    Preconditions: Multiple tokens with different metrics
    Steps:
      1. Run rankTokens()
      2. Check order
    Expected Result: Tokens ordered by weighted composite score
    Failure Indicators: Wrong order, score calculation error
    Evidence: .sisyphus/evidence/task-10-ranking.txt
  ```

  **Commit**: YES
  - Message: `feat: implement Scouter agent with full pipeline`
  - Files: `src/agents/scouter/index.ts`, `key-metrics.ts`, `hard-filter.ts`, `ranking.ts`, `enrichment.ts`

---

- [ ] 11. Oracle Agent

  **What to do**:
  - Create `src/agents/oracle/index.ts`
  - Implement full Oracle pipeline:
    1. Read token candidates from Scouter output
    2. Render token profile to human-readable text
    3. Search LanceDB for similar trades
    4. Render strategy.md template
    5. Send to LLM
    6. Parse response to BUY/SKIP decision
    7. Store decision in SQLite
  - Implement `profile-renderer.ts`
  - Implement `strategy-engine.ts`
  - Implement `llm-client.ts`
  - Implement `similarity.ts`

  **Must NOT do**:
  - No swap execution (that's Task 12)
  - No position management

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: LLM integration, template rendering, similarity search
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 10,12,13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 2,3,4,5,7

  **References**:

  **Pattern References**:
  - Design Spec Section 5.2: Oracle Implementation
  - Design Spec Section 5.2.1: Profile Renderer
  - Design Spec Section 5.2.2: Strategy Engine
  - Design Spec Section 5.2.3: LLM Client
  - Design Spec Section 5.2.4: Similarity Search

  **API/Type References**:
  - `src/core/types.ts`: OracleDecision, SimilarTrade
  - `src/core/vector-store.ts`: findSimilar()

  **External References**:
  - OpenAI API: https://platform.openai.com/docs/api-reference
  - Anthropic API: https://docs.anthropic.com/claude/reference

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Token profile rendered correctly
    Tool: Bash
    Preconditions: Key metrics available
    Steps:
      1. Call renderTokenProfile(metrics)
      2. Check output format
    Expected Result: Human-readable text with all metrics
    Failure Indicators: Missing data, wrong format
    Evidence: .sisyphus/evidence/task-11-profile-render.txt

  Scenario: Strategy template rendered
    Tool: Bash
    Preconditions: strategy.md exists, metrics available
    Steps:
      1. Call renderStrategy(template, metrics, similarTrades)
      2. Check output
    Expected Result: Template with placeholders filled
    Failure Indicators: Unfilled placeholders, wrong data
    Evidence: .sisyphus/evidence/task-11-strategy-render.txt

  Scenario: LLM returns valid decision
    Tool: Bash
    Preconditions: LLM API key valid
    Steps:
      1. Send test prompt to LLM
      2. Parse response
    Expected Result: BUY/SKIP decision with confidence
    Failure Indicators: API error, unparseable response
    Evidence: .sisyphus/evidence/task-11-llm-decision.txt

  Scenario: Similar trades found
    Tool: Bash
    Preconditions: Trades in LanceDB
    Steps:
      1. Embed test token profile
      2. Search for similar trades
    Expected Result: Similar trades returned with scores
    Failure Indicators: No results, wrong similarity
    Evidence: .sisyphus/evidence/task-11-similar-trades.txt
  ```

  **Commit**: YES
  - Message: `feat: implement Oracle agent with LLM analysis`
  - Files: `src/agents/oracle/index.ts`, `profile-renderer.ts`, `strategy-engine.ts`, `llm-client.ts`, `similarity.ts`

---

- [ ] 12. Executioner Agent

  **What to do**:
  - Create `src/agents/executioner/index.ts`
  - Implement full Executioner pipeline:
    1. Receive BUY decision from Oracle
    2. Get Jupiter order
    3. Sign transaction
    4. Execute swap (or simulate for paper)
    5. Record position in SQLite
    6. Monitor pool via Helius WSS
    7. Execute exit on SL/TP/TS
    8. Record trade result
  - Implement `jupiter-order.ts`
  - Implement `jupiter-execute.ts`
  - Implement `pool-monitor.ts`
  - Implement `exit-strategy.ts`
  - Implement `position-manager.ts`

  **Must NOT do**:
  - No learning (that's Task 13)
  - No Telegram commands (that's Task 16)

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Blockchain interaction, WebSocket, real-time monitoring
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 10,11,13)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 2,3,4,5,6

  **References**:

  **Pattern References**:
  - Design Spec Section 5.3: Executioner Implementation
  - Design Spec Section 8: Jupiter Swap Flow

  **API/Type References**:
  - `src/core/types.ts`: JupiterOrderResponse, JupiterExecuteResponse, Position
  - `src/core/wallet.ts`: loadKeypair()
  - `src/core/database.ts`: Position CRUD

  **External References**:
  - Jupiter Swap API: https://developers.jup.ag/docs/swap/order-and-execute
  - Helius WSS: https://docs.helius.dev/

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Jupiter order obtained
    Tool: Bash
    Preconditions: Valid token pair, wallet funded
    Steps:
      1. Call getJupiterOrder(params)
      2. Check response
    Expected Result: OrderResponse with transaction
    Failure Indicators: API error, insufficient liquidity
    Evidence: .sisyphus/evidence/task-12-jupiter-order.txt

  Scenario: Transaction signed
    Tool: Bash
    Preconditions: OrderResponse available, wallet loaded
    Steps:
      1. Call executeSwap(order, keypair)
      2. Check signature
    Expected Result: Transaction signed and submitted
    Failure Indicators: Signing error, serialization error
    Evidence: .sisyphus/evidence/task-12-sign-tx.txt

  Scenario: Pool monitoring works
    Tool: Bash
    Preconditions: Helius WSS connected
    Steps:
      1. Subscribe to pool
      2. Wait for price update
      3. Check callback called
    Expected Result: Price updates received
    Failure Indicators: No updates, connection error
    Evidence: .sisyphus/evidence/task-12-pool-monitor.txt

  Scenario: Stop loss triggers
    Tool: Bash
    Preconditions: Position open, price dropping
    Steps:
      1. Set stop loss at -20%
      2. Simulate price drop to -25%
      3. Check exit triggered
    Expected Result: Exit executed at stop loss
    Failure Indicators: No exit, wrong exit price
    Evidence: .sisyphus/evidence/task-12-stop-loss.txt

  Scenario: Paper trade simulates correctly
    Tool: Bash
    Preconditions: Paper mode enabled
    Steps:
      1. Execute paper trade
      2. Check no on-chain transaction
      3. Check position recorded
    Expected Result: Position recorded with simulated data
    Failure Indicators: Real transaction, missing record
    Evidence: .sisyphus/evidence/task-12-paper-trade.txt
  ```

  **Commit**: YES
  - Message: `feat: implement Executioner agent with Jupiter swap`
  - Files: `src/agents/executioner/index.ts`, `jupiter-order.ts`, `jupiter-execute.ts`, `pool-monitor.ts`, `exit-strategy.ts`, `position-manager.ts`

---

- [ ] 13. Chronicler Agent

  **What to do**:
  - Create `src/agents/chronicler/index.ts`
  - Implement full Chronicler pipeline:
    1. Receive trade result from Executioner
    2. Generate trade summary text
    3. Embed trade summary
    4. Store in LanceDB
    5. Store in SQLite
    6. Generate lessons learned
  - Implement `trade-summary.ts`
  - Implement `embedding.ts`
  - Implement `knowledge-store.ts`
  - Implement `evaluator.ts`

  **Must NOT do**:
  - No pattern analysis (P2, skip for v1)

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Embedding generation, vector storage, evaluation logic
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 3 (with Tasks 10,11,12)
  - **Blocks**: Task 14
  - **Blocked By**: Tasks 2,3,4,5,7

  **References**:

  **Pattern References**:
  - Design Spec Section 5.4: Chronicler Implementation
  - Design Spec Section 5.4.1: Trade Summary Renderer
  - Design Spec Section 5.4.2: Embedding Service
  - Design Spec Section 5.4.3: Knowledge Store

  **API/Type References**:
  - `src/core/types.ts`: TradeRecord, LanceTradeRecord
  - `src/core/vector-store.ts`: storeTrade()

  **External References**:
  - OpenAI Embeddings: https://platform.openai.com/docs/api-reference/embeddings

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Trade summary rendered
    Tool: Bash
    Preconditions: Trade result available
    Steps:
      1. Call renderTradeSummary(trade)
      2. Check output
    Expected Result: Human-readable trade summary with lesson
    Failure Indicators: Missing data, wrong format
    Evidence: .sisyphus/evidence/task-13-summary-render.txt

  Scenario: Embedding generated
    Tool: Bash
    Preconditions: Embedding API key valid
    Steps:
      1. Call embeddingService.embed(text)
      2. Check vector
    Expected Result: Vector with correct dimensions
    Failure Indicators: API error, wrong dimensions
    Evidence: .sisyphus/evidence/task-13-embedding.txt

  Scenario: Trade stored in LanceDB
    Tool: Bash
    Preconditions: VectorStore initialized
    Steps:
      1. Store trade with embedding
      2. Query to verify
    Expected Result: Trade stored and retrievable
    Failure Indicators: Storage error, query failure
    Evidence: .sisyphus/evidence/task-13-store.txt
  ```

  **Commit**: YES
  - Message: `feat: implement Chronicler agent with learning`
  - Files: `src/agents/chronicler/index.ts`, `trade-summary.ts`, `embedding.ts`, `knowledge-store.ts`, `evaluator.ts`

---

- [ ] 14. Main Orchestrator + Scheduler

  **What to do**:
  - Create `src/index.ts` (main entry point)
  - Implement Orchestrator class that:
    1. Loads config
    2. Initializes all agents
    3. Runs Scouter on schedule
    4. Passes results to Oracle
    5. Passes decisions to Executioner
    6. Passes results to Chronicler
    7. Handles errors per agent
    8. Manages graceful shutdown
  - Implement `src/core/scheduler.ts` for periodic tasks
  - Auto-restart on crash

  **Must NOT do**:
  - No web server
  - No API endpoints

  **Recommended Agent Profile**:
  - **Category**: `deep`
    - Reason: Complex orchestration, error handling, lifecycle management
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 4 (sequential)
  - **Blocks**: Tasks 15,16,17
  - **Blocked By**: Tasks 8,10,11,12,13

  **References**:

  **Pattern References**:
  - Design Spec Section 1.1: High-Level Architecture
  - Design Spec Section 1.2: Inter-Agent Communication

  **API/Type References**:
  - All agent modules (Scouter, Oracle, Executioner, Chronicler)
  - `src/core/config.ts`: loadConfig()
  - `src/core/database.ts`: Database
  - `src/core/telegram.ts`: TelegramBot

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Bot starts and runs pipeline
    Tool: Bash
    Preconditions: Config valid, all agents implemented
    Steps:
      1. Run `bun run src/index.ts`
      2. Wait for one Scouter cycle
      3. Check logs
    Expected Result: Pipeline executes, logs show activity
    Failure Indicators: Startup error, agent crash
    Evidence: .sisyphus/evidence/task-14-bot-start.txt

  Scenario: Auto-restart on crash
    Tool: Bash
    Preconditions: Bot running
    Steps:
      1. Simulate agent crash
      2. Check if bot restarts
    Expected Result: Bot restarts, resumes from last state
    Failure Indicators: Bot stops, no restart
    Evidence: .sisyphus/evidence/task-14-auto-restart.txt

  Scenario: Graceful shutdown
    Tool: Bash
    Preconditions: Bot running
    Steps:
      1. Send SIGINT
      2. Check cleanup
    Expected Result: Bot shuts down cleanly, resources released
    Failure Indicators: Hanging process, data loss
    Evidence: .sisyphus/evidence/task-14-graceful-shutdown.txt
  ```

  **Commit**: YES
  - Message: `feat: implement main orchestrator and scheduler`
  - Files: `src/index.ts`, `src/core/scheduler.ts`

---

- [ ] 15. Strategy Engine (strategy.md rendering)

  **What to do**:
  - Create `src/data/strategy.md` template
  - Enhance strategy-engine.ts with full Jinja-like rendering
  - Support placeholders: {{ token.* }}, {{ similar_trades }}, {{ config.* }}
  - Support conditionals: {{#if}}, {{else}}, {{/if}}
  - Support loops: {{#each}}
  - Include example strategy

  **Must NOT do**:
  - No full Jinja implementation (only needed features)
  - No user-defined functions

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Template engine, string processing
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 14,16)
  - **Blocks**: Task 17
  - **Blocked By**: Tasks 3,14

  **References**:

  **Pattern References**:
  - Design Spec Section 7.3: strategy.md Template
  - PRD Section 3.8: Strategy Customization

  **API/Type References**:
  - `src/core/types.ts`: KeyMetrics, SimilarTrade

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Basic placeholders render
    Tool: Bash
    Preconditions: strategy.md template, test metrics
    Steps:
      1. Create template with {{ token.name }}
      2. Call renderStrategy()
      3. Check output
    Expected Result: Placeholder replaced with actual value
    Failure Indicators: Unfilled placeholder, wrong value
    Evidence: .sisyphus/evidence/task-15-basic-placeholders.txt

  Scenario: Conditionals work
    Tool: Bash
    Preconditions: Template with {{#if}}
    Steps:
      1. Create template with conditional
      2. Render with true condition
      3. Render with false condition
    Expected Result: Conditional blocks included/excluded correctly
    Failure Indicators: Wrong block included, syntax error
    Evidence: .sisyphus/evidence/task-15-conditionals.txt

  Scenario: Similar trades injected
    Tool: Bash
    Preconditions: Similar trades available
    Steps:
      1. Create template with {{ similar_trades }}
      2. Render with test trades
    Expected Result: Trades formatted and included
    Failure Indicators: Missing trades, wrong format
    Evidence: .sisyphus/evidence/task-15-similar-trades.txt
  ```

  **Commit**: YES
  - Message: `feat: implement strategy engine with template rendering`
  - Files: `src/data/strategy.md`, `src/agents/oracle/strategy-engine.ts`

---

- [ ] 16. Telegram Commands Integration

  **What to do**:
  - Connect Telegram bot to Orchestrator
  - Implement /pause - pause all agents
  - Implement /resume - resume all agents
  - Implement /status - show bot status
  - Implement /positions - show open positions
  - Implement /pnl - show PnL summary
  - Implement /paper - toggle paper mode
  - Add notification on trade executed
  - Add notification on trade closed
  - Add notification on error

  **Must NOT do**:
  - No inline keyboards
  - No complex state management

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Integration, command handling
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: YES
  - **Parallel Group**: Wave 4 (with Tasks 14,15)
  - **Blocks**: Task 17
  - **Blocked By**: Tasks 8,14

  **References**:

  **Pattern References**:
  - PRD Section 3.7: Telegram Bot
  - PRD Section 4.6: Telegram Requirements

  **API/Type References**:
  - `src/core/telegram.ts`: TelegramBot
  - `src/core/database.ts`: Position queries

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: /pause stops bot
    Tool: Bash
    Preconditions: Bot running
    Steps:
      1. Send /pause command
      2. Check bot status
    Expected Result: Bot pauses, no new trades
    Failure Indicators: Bot continues, error
    Evidence: .sisyphus/evidence/task-16-pause.txt

  Scenario: /resume starts bot
    Tool: Bash
    Preconditions: Bot paused
    Steps:
      1. Send /resume command
      2. Check bot status
    Expected Result: Bot resumes, pipeline active
    Failure Indicators: Bot stays paused, error
    Evidence: .sisyphus/evidence/task-16-resume.txt

  Scenario: /positions shows open positions
    Tool: Bash
    Preconditions: Positions in database
    Steps:
      1. Send /positions command
      2. Check response
    Expected Result: List of open positions with PnL
    Failure Indicators: Empty list, wrong data
    Evidence: .sisyphus/evidence/task-16-positions.txt

  Scenario: Trade notification sent
    Tool: Bash
    Preconditions: Trade executed
    Steps:
      1. Execute trade
      2. Check Telegram for notification
    Expected Result: Notification with trade details
    Failure Indicators: No notification, wrong details
    Evidence: .sisyphus/evidence/task-16-notification.txt
  ```

  **Commit**: YES
  - Message: `feat: integrate Telegram commands with orchestrator`
  - Files: `src/core/telegram.ts`, `src/index.ts`

---

- [ ] 17. Paper Trade Mode

  **What to do**:
  - Update Executioner to support paper mode
  - When paper mode:
    - Still get Jupiter order (real quote)
    - Skip signing and execution
    - Simulate entry from quote
    - Still monitor pool (real data)
    - Simulate exit on SL/TP/TS
  - Add is_paper flag to all records
  - Update config to support mode toggle

  **Must NOT do**:
  - No on-chain transactions in paper mode
  - No wallet required for paper mode

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Mode switching, simulation logic
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 5 (sequential)
  - **Blocks**: Task 18
  - **Blocked By**: Tasks 14,15,16

  **References**:

  **Pattern References**:
  - Design Spec Section 8.3: Paper Trade Mode
  - PRD Section 3.6: Paper Trade Mode

  **API/Type References**:
  - `src/agents/executioner/jupiter-execute.ts`: simulateSwap()
  - `src/core/types.ts`: Position.is_paper

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Paper trade doesn't execute on-chain
    Tool: Bash
    Preconditions: Paper mode enabled
    Steps:
      1. Run paper trade
      2. Check blockchain for transaction
    Expected Result: No on-chain transaction
    Failure Indicators: Real transaction found
    Evidence: .sisyphus/evidence/task-17-no-onchain.txt

  Scenario: Paper trade recorded correctly
    Tool: Bash
    Preconditions: Paper mode enabled
    Steps:
      1. Run paper trade
      2. Check database
    Expected Result: Position recorded with is_paper=true
    Failure Indicators: No record, is_paper=false
    Evidence: .sisyphus/evidence/task-17-paper-record.txt

  Scenario: Paper trades in learning
    Tool: Bash
    Preconditions: Paper trades in database
    Steps:
      1. Run Chronicler on paper trade
      2. Check LanceDB
    Expected Result: Paper trade embedded and searchable
    Failure Indicators: Not in LanceDB, not searchable
    Evidence: .sisyphus/evidence/task-17-paper-learning.txt
  ```

  **Commit**: YES
  - Message: `feat: implement paper trade mode`
  - Files: `src/agents/executioner/index.ts`, `src/agents/executioner/jupiter-execute.ts`

---

- [ ] 18. Error Handling + Recovery

  **What to do**:
  - Add try-catch to all agent main loops
  - Implement error logging with context
  - Implement Telegram error notifications
  - Implement state recovery on startup
  - Implement position re-subscription
  - Add exponential backoff for API calls

  **Must NOT do**:
  - No complex retry queues
  - No circuit breakers (v1)

  **Recommended Agent Profile**:
  - **Category**: `unspecified-high`
    - Reason: Error handling patterns, recovery logic
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 5 (sequential)
  - **Blocks**: Task 19
  - **Blocked By**: Task 17

  **References**:

  **Pattern References**:
  - Design Spec Section 9: Error Handling
  - PRD Section 5.2: Reliability Requirements

  **API/Type References**:
  - `src/core/logger.ts`: Logger.error()
  - `src/core/telegram.ts`: sendMessage()

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: Agent error doesn't stop pipeline
    Tool: Bash
    Preconditions: Bot running
    Steps:
      1. Simulate Scouter error
      2. Check if Oracle still runs
    Expected Result: Pipeline continues, error logged
    Failure Indicators: Bot stops, pipeline broken
    Evidence: .sisyphus/evidence/task-18-agent-error.txt

  Scenario: Error notification sent
    Tool: Bash
    Preconditions: Error occurs
    Steps:
      1. Trigger error
      2. Check Telegram
    Expected Result: Error notification received
    Failure Indicators: No notification, wrong details
    Evidence: .sisyphus/evidence/task-18-error-notification.txt

  Scenario: State recovery on startup
    Tool: Bash
    Preconditions: Bot crashed with open positions
    Steps:
      1. Restart bot
      2. Check position recovery
    Expected Result: Open positions re-subscribed to monitoring
    Failure Indicators: Positions lost, no monitoring
    Evidence: .sisyphus/evidence/task-18-state-recovery.txt
  ```

  **Commit**: YES
  - Message: `feat: add error handling and state recovery`
  - Files: All agent index.ts files, `src/index.ts`

---

- [ ] 19. README + Setup Instructions

  **What to do**:
  - Create README.md with:
    - Project overview
    - Prerequisites (Bun, GMGN-CLI, Helius API key)
    - Installation steps
    - Configuration guide
    - Running the bot
    - Telegram commands
    - Strategy customization
    - Paper trade mode
    - Troubleshooting

  **Must NOT do**:
  - No API documentation (code is self-documenting)
  - No contribution guide (single developer)

  **Recommended Agent Profile**:
  - **Category**: `writing`
    - Reason: Documentation writing
  - **Skills**: []

  **Parallelization**:
  - **Can Run In Parallel**: NO
  - **Parallel Group**: Wave 5 (sequential)
  - **Blocks**: F1-F4
  - **Blocked By**: Task 18

  **References**:

  **Pattern References**:
  - PRD: All sections
  - Design Spec: All sections

  **API/Type References**:
  - None

  **Acceptance Criteria**:

  **QA Scenarios**:

  ```
  Scenario: README is complete
    Tool: Bash
    Preconditions: README.md exists
    Steps:
      1. Read README.md
      2. Check all sections present
    Expected Result: All required sections present
    Failure Indicators: Missing sections, incomplete instructions
    Evidence: .sisyphus/evidence/task-19-readme-complete.txt

  Scenario: Setup instructions work
    Tool: Bash
    Preconditions: Fresh environment
    Steps:
      1. Follow README setup steps
      2. Run bot
    Expected Result: Bot starts successfully
    Failure Indicators: Missing steps, wrong commands
    Evidence: .sisyphus/evidence/task-19-setup-test.txt
  ```

  **Commit**: YES
  - Message: `docs: add README with setup instructions`
  - Files: `README.md`

---

## Final Verification Wave

- [ ] F1. Plan Compliance Audit — `oracle`
  Read the plan end-to-end. For each "Must Have": verify implementation exists. For each "Must NOT Have": search codebase for forbidden patterns. Check evidence files exist. Compare deliverables against plan.
  Output: `Must Have [N/N] | Must NOT Have [N/N] | Tasks [N/N] | VERDICT: APPROVE/REJECT`

- [ ] F2. Code Quality Review — `unspecified-high`
  Run `bunx tsc --noEmit`. Review all changed files for: `as any`, empty catches, console.log in prod, unused imports. Check AI slop.
  Output: `Build [PASS/FAIL] | Files [N clean/N issues] | VERDICT`

- [ ] F3. Real Manual QA — `unspecified-high`
  Start from clean state. Execute EVERY QA scenario from EVERY task. Test cross-task integration. Save to `.sisyphus/evidence/final-qa/`.
  Output: `Scenarios [N/N pass] | Integration [N/N] | VERDICT`

- [ ] F4. Scope Fidelity Check — `deep`
  For each task: read "What to do", read actual code. Verify 1:1 — everything in spec was built, nothing beyond spec. Check "Must NOT do" compliance. Flag unaccounted changes.
  Output: `Tasks [N/N compliant] | Unaccounted [CLEAN/N files] | VERDICT`

---

## Commit Strategy

- **Wave 1**: `feat: add project foundation` - types, config, logger, database
- **Wave 2**: `feat: add core infrastructure` - wallet, vector store, telegram, gmgn-cli
- **Wave 3**: `feat: implement all agents` - scouter, oracle, executioner, chronicler
- **Wave 4**: `feat: add orchestrator and integration` - main, strategy, telegram commands
- **Wave 5**: `feat: add paper trade and polish` - paper mode, error handling, docs

---

## Success Criteria

### Verification Commands
```bash
bun install                    # Expected: Dependencies install
bunx tsc --noEmit              # Expected: No TypeScript errors
bun run src/index.ts           # Expected: Bot starts
```

### Final Checklist
- [ ] All "Must Have" present
- [ ] All "Must NOT Have" absent
- [ ] All 19 tasks completed
- [ ] All QA scenarios pass
- [ ] Bot runs in paper mode
- [ ] Bot runs in live mode
- [ ] Telegram commands work
- [ ] README is complete
