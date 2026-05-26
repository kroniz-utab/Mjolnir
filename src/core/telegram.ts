import { Bot } from 'grammy';
import { Logger } from './logger.ts';

const logger = new Logger('Telegram');

export type CommandHandler = (ctx: any) => Promise<string | void>;

export class TelegramBot {
  private bot: Bot;
  private chatId: string;
  private commands: Map<string, CommandHandler> = new Map();
  private paused = false;

  constructor(token: string, chatId: string) {
    this.bot = new Bot(token);
    this.chatId = chatId;
    this.setupCommands();
  }

  private setupCommands(): void {
    this.commands.set('start', async () => 'Mjolnir bot started!');
    this.commands.set('pause', async () => {
      this.paused = true;
      return 'Bot paused';
    });
    this.commands.set('resume', async () => {
      this.paused = false;
      return 'Bot resumed';
    });
    this.commands.set('status', async () => {
      return `Status: ${this.paused ? 'Paused' : 'Running'}`;
    });
    this.commands.set('help', async () => {
      return 'Commands: /start, /pause, /resume, /status, /positions, /pnl, /paper, /daily, /help';
    });
  }

  onCommand(command: string, handler: CommandHandler): void {
    this.commands.set(command, handler);
  }

  async start(): Promise<void> {
    const registered = ['start', 'pause', 'resume', 'status', 'positions', 'pnl', 'paper', 'daily', 'help'];

    for (const cmd of registered) {
      this.bot.command(cmd, async (ctx) => {
        const handler = this.commands.get(cmd);
        if (handler) {
          const reply = await handler(ctx);
          if (reply) await ctx.reply(reply);
        }
      });
    }

    this.bot.start();
    logger.info('Telegram bot started');
  }

  async sendMessage(message: string): Promise<void> {
    try {
      await this.bot.api.sendMessage(this.chatId, message);
    } catch (error) {
      logger.error(`Failed to send message: ${error}`);
    }
  }

  isPaused(): boolean {
    return this.paused;
  }

  stop(): void {
    this.bot.stop();
    logger.info('Telegram bot stopped');
  }
}
