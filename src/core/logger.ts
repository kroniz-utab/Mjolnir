import { existsSync, mkdirSync, createWriteStream, WriteStream } from 'fs';
import { join } from 'path';

type LogLevel = 'DEBUG' | 'INFO' | 'WARN' | 'ERROR';

const LOG_LEVELS: Record<LogLevel, number> = {
  'DEBUG': 0,
  'INFO': 1,
  'WARN': 2,
  'ERROR': 3,
};

class Logger {
  private name: string;
  private logDir: string;
  private currentLogFile = '';
  private fileStream: WriteStream | null = null;
  private minLevel: number;

  constructor(name: string, logDir: string = 'logs') {
    this.name = name;
    this.logDir = logDir;
    this.minLevel = LOG_LEVELS[process.env.LOG_LEVEL as LogLevel] ?? LOG_LEVELS['INFO'];
    this.ensureLogDir();
    this.rotateLogFile();
  }

  private ensureLogDir(): void {
    if (!existsSync(this.logDir)) {
      mkdirSync(this.logDir, { recursive: true });
    }
  }

  private rotateLogFile(): void {
    const today = new Date().toISOString().split('T')[0];
    const newLogFile = join(this.logDir, `${today}.log`);

    if (newLogFile !== this.currentLogFile) {
      if (this.fileStream) {
        this.fileStream.end();
      }
      this.currentLogFile = newLogFile;
      this.fileStream = createWriteStream(newLogFile, { flags: 'a' });
    }
  }

  private formatConsole(level: LogLevel, message: string): string {
    return `[${level}] [${this.name}] ${message}`;
  }

  private formatFile(level: LogLevel, message: string): string {
    const timestamp = new Date().toISOString();
    return `${timestamp} [${level}] [${this.name}] ${message}`;
  }

  private log(level: LogLevel, message: string): void {
    const levelNum = LOG_LEVELS[level];
    
    // Always write to file regardless of level
    this.rotateLogFile();
    this.fileStream?.write(this.formatFile(level, message) + '\n');
    
    // Only write to console if level >= minLevel
    if (levelNum >= this.minLevel) {
      console.log(this.formatConsole(level, message));
    }
  }

  debug(message: string): void { this.log('DEBUG', message); }
  info(message: string): void { this.log('INFO', message); }
  warn(message: string): void { this.log('WARN', message); }
  error(message: string): void { this.log('ERROR', message); }
}

export { Logger };
export type { LogLevel };
