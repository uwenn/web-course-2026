
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GameService } from './game.service';

interface Attempt {
  number: string;
  bulls: number;
  cows: number;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  guess = '';
  attempts: Attempt[] = [];
  gameOver = false;
  message = '';
  messageType = '';

  private secret: string;

  constructor(private gameService: GameService) {
    this.secret = this.gameService.generateSecret();
  }

  get reversedAttempts(): Attempt[] {
    return [...this.attempts].reverse();
  }

  checkGuess(): void {
    if (this.gameOver) return;

    const value = this.guess.trim();

    if (!/^\d{4}$/.test(value)) {
      this.showMessage('Нужно ровно 4 цифры', 'error');
      return;
    }

    if (new Set(value).size !== 4) {
      this.showMessage('Цифры не должны повторяться', 'error');
      return;
    }

    const result = this.gameService.checkGuess(value, this.secret);

    this.attempts.push({
      number: value,
      bulls: result.bulls,
      cows: result.cows
    });

    this.guess = '';
    this.showMessage('');

    if (result.bulls === 4) {
      this.gameOver = true;
      this.showMessage(
        `Победа! Угадано за ${this.attempts.length} попыток`,
        'win'
      );
    }
  }

  newGame(): void {
    this.secret = this.gameService.generateSecret();
    this.guess = '';
    this.attempts = [];
    this.gameOver = false;
    this.showMessage('');
  }

  private showMessage(text: string, type = ''): void {
    this.message = text;
    this.messageType = type;
  }
}
