import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';
import { MagneticDirective } from '../../directives/magnetic.directive';

@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [CommonModule, MagneticDirective],
  template: `
    <button
      type="button"
      class="lang-terminal-btn"
      (click)="toggleLanguage()"
      [attr.aria-label]="
        currentLang === 'en' ? 'Switch language to Japanese' : 'Switch language to English'
      "
      [title]="currentLang === 'en' ? 'Switch to 日本語 (JP)' : 'Switch to English (EN)'"
      appMagnetic
    >
      <span class="lang-key">lang:</span>
      <span class="lang-active">{{ currentLang === 'en' ? 'EN' : 'JP' }}</span>
      <span class="lang-sep" aria-hidden="true">⇄</span>
      <span class="lang-alt">{{ currentLang === 'en' ? 'JP' : 'EN' }}</span>
    </button>
  `,
  styles: [
    `
      .lang-terminal-btn {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        background: rgba(0, 212, 170, 0.06);
        border: 1px solid rgba(0, 212, 170, 0.28);
        color: var(--text-secondary, #94a3b8);
        font-family: var(--font-mono, 'JetBrains Mono', monospace);
        font-size: 0.78rem;
        padding: 7px 12px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      }
      .lang-terminal-btn:hover {
        border-color: var(--accent-teal, #00d4aa);
        background: rgba(0, 212, 170, 0.12);
        box-shadow: 0 0 16px rgba(0, 212, 170, 0.18);
      }
      .lang-key {
        color: var(--text-secondary, #94a3b8);
      }
      .lang-active {
        color: var(--accent-teal, #00d4aa);
        font-weight: 600;
      }
      .lang-sep,
      .lang-alt {
        color: rgba(148, 163, 184, 0.6);
      }
      .lang-terminal-btn:hover .lang-alt {
        color: var(--text-primary, #f1f5f9);
      }
    `,
  ],
})
export class LanguageSwitcherComponent {
  constructor(private readonly translate: TranslateService) {}

  get currentLang(): string {
    return this.translate.currentLang || 'en';
  }

  toggleLanguage() {
    const next = this.currentLang === 'en' ? 'jpn' : 'en';
    this.switchLanguage(next);
  }

  switchLanguage(lang: string) {
    this.translate.use(lang);
    try {
      localStorage.setItem('portfolio_lang', lang);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }
}
