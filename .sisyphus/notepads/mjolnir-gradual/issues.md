## 2026-05-26: Bot Testing Progress

### Completed
- ✅ Scouter pipeline works (60 tokens discovered, filtered to 2-6)
- ✅ Oracle analyzes tokens with LLM (parallel processing)
- ✅ LOG_LEVEL env var working (DEBUG/INFO/WARN/ERROR)
- ✅ Bot starts and runs without crashes
- ✅ Auto-restart on crash
- ✅ Telegram bot ready

### Blocked
- ❌ No BUY decisions from Oracle (all SKIP)
- ❌ No paper positions created
- ❌ No trades to record

### Root Cause
Oracle returns SKIP with confidence 60-85 for all tokens. This is because:
1. LLM analysis is conservative
2. Strategy.md might be too strict
3. min_confidence threshold might be too high

### Solutions (for user)
1. Edit `src/data/strategy.md` to be more aggressive
2. Lower `agents.oracle.min_confidence` in config.yaml (currently 60)
3. Adjust LLM prompt to encourage BUY decisions
4. Or add more tokens that meet aggressive criteria

### Key Learnings
- Jupiter API requires API key (x-api-key header)
- Anthropic SDK supports custom baseURL
- OpenAI SDK handles custom endpoints via baseURL
- Parallel Oracle processing significantly faster
- LOG_LEVEL env var controls console output (file always gets all logs)
