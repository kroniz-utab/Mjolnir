# Mjolnir - Autonomous Meme Coin Trading Bot

An autonomous trading bot for Solana meme coins with LLM-powered analysis, Jupiter swap integration, and learning from past trades.

## Features

- **4-Agent Architecture**: Scouter (discovery), Oracle (analysis), Executioner (trades), Chronicler (learning)
- **Paper Trade Mode**: Test strategies without risking real money
- **Telegram Integration**: Monitor and control bot via Telegram
- **Strategy Customization**: Write your own trading logic in strategy.md
- **Learning System**: Bot learns from past trades using vector embeddings

## Prerequisites

- [Bun](https://bun.sh/) runtime
- [GMGN-CLI](https://github.com/gmgnai/gmgn-cli) installed
- Helius API key (for Solana RPC)
- OpenAI or Anthropic API key (for LLM)
- Telegram bot token (optional, for notifications)

## Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd mjolnir
   ```

2. Install dependencies:
   ```bash
   bun install
   ```

3. Copy environment template:
   ```bash
   cp .env.example .env
   ```

4. Edit `.env` with your API keys:
   ```
   OPENAI_API_KEY=your-key
   HELIUS_API_KEY=your-key
   TELEGRAM_BOT_TOKEN=your-token
   TELEGRAM_CHAT_ID=your-chat-id
   ```

5. Configure `config.yaml` with your trading parameters

## Configuration

### config.yaml

Main configuration file with trading parameters, risk management, and key metrics.

Key sections:
- `mode`: `paper` or `live`
- `llm`: LLM provider settings
- `risk`: Position size, SL/TP, max positions
- `key_metrics`: Which metrics to analyze
- `hard_filter`: Token filtering conditions
- `ranking`: Token ranking weights

### strategy.md

Custom trading logic template. Uses placeholders like `{{ token.profile }}` and `{{ similar_trades }}`.

## Running the Bot

### Paper Mode (Default)
```bash
bun run src/index.ts
```

### Live Mode
1. Set `mode: live` in config.yaml
2. Ensure wallet keyfile is configured
3. Run:
   ```bash
   bun run src/index.ts
   ```

## Telegram Commands

- `/status` - Bot status
- `/positions` - Open positions
- `/pnl` - Profit/loss summary
- `/paper` - Toggle paper mode
- `/pause` - Pause bot
- `/resume` - Resume bot
- `/help` - Show commands

## Strategy Customization

Edit `src/data/strategy.md` to customize trading logic:

1. Define your analysis criteria
2. Set confidence thresholds
3. Use placeholders for dynamic data
4. The LLM will follow your strategy

## Architecture

```
Scouter → Oracle → Executioner → Chronicler
  ↓         ↓         ↓           ↓
GMGN    LLM +      Jupiter    Embeddings
CLI     Similar     Swap      + LanceDB
        Trades
```

## Troubleshooting

### Bot won't start
- Check `.env` file has all required keys
- Verify `config.yaml` is valid YAML
- Run `bunx tsc --noEmit` to check for TypeScript errors

### No tokens discovered
- Check GMGN-CLI is installed and working
- Verify network connection
- Check hard_filter settings aren't too strict

### LLM errors
- Verify API key is valid
- Check rate limits
- Try different model

## License

MIT
