import { Logger } from './logger.ts';

const logger = new Logger('Scheduler');

export type ScheduledFunction = () => Promise<void>;

interface ScheduledTask {
  name: string;
  fn: ScheduledFunction;
  intervalMs: number;
  timer?: ReturnType<typeof setInterval>;
}

export class Scheduler {
  private tasks: Map<string, ScheduledTask> = new Map();
  private running = false;

  schedule(name: string, fn: ScheduledFunction, intervalMinutes: number): void {
    this.tasks.set(name, {
      name,
      fn,
      intervalMs: intervalMinutes * 60 * 1000,
    });
    logger.info(`Scheduled: ${name} (every ${intervalMinutes} min)`);
  }

  start(): void {
    if (this.running) return;
    this.running = true;

    for (const [name, task] of this.tasks) {
      task.timer = setInterval(async () => {
        try {
          await task.fn();
        } catch (error) {
          logger.error(`Task ${name} failed: ${error}`);
        }
      }, task.intervalMs);
      logger.info(`Started: ${name}`);
    }
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;

    for (const [name, task] of this.tasks) {
      if (task.timer) {
        clearInterval(task.timer);
        task.timer = undefined;
      }
      logger.info(`Stopped: ${name}`);
    }
  }

  async runOnce(name: string): Promise<void> {
    const task = this.tasks.get(name);
    if (task) {
      try {
        await task.fn();
      } catch (error) {
        logger.error(`Task ${name} failed: ${error}`);
      }
    }
  }
}
