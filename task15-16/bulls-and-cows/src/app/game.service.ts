
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  generateSecret(): string {
    const digits = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

    for (let i = digits.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [digits[i], digits[j]] = [digits[j], digits[i]];
    }

    if (digits[0] === '0') {
      const index = digits.findIndex((digit) => digit !== '0');
      [digits[0], digits[index]] = [digits[index], digits[0]];
    }

    return digits.slice(0, 4).join('');
  }

  checkGuess(secret: string, guess: string): { bulls: number; cows: number } {
    let bulls = 0;
    let cows = 0;

    for (let i = 0; i < 4; i++) {
      if (secret[i] === guess[i]) {
        bulls++;
      } else if (secret.includes(guess[i])) {
        cows++;
      }
    }

    return { bulls, cows };
  }
}
