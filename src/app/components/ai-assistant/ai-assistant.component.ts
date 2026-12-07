import { Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';

interface IntentRule {
  key: string;
  patterns: RegExp[];
}

const INTENT_RULES: IntentRule[] = [
  {
    key: 'AI_ASSISTANT.HELP_RES',
    patterns: [/\b(help|menu|options|what can (you|i) (do|ask)|topics)\b/i, /ヘルプ|何ができる|何を聞け/],
  },
  {
    key: 'AI_ASSISTANT.CURRENT_RES',
    patterns: [
      /\b(doing|current|currently|now|today|present|working on)\b/i,
      /what are you doing|what is vijay doing|where do you work/i,
      /今何|現在の仕事|今やって/,
    ],
  },
  {
    key: 'AI_ASSISTANT.TENDORA_RES',
    patterns: [
      /\b(tendora|fitflow|fitness|nutrition|calorie|food recognition|voice meal|play\s*store|google\s*play)\b/i,
      /フィットネス|栄養|Google Play/i,
    ],
  },
  {
    key: 'AI_ASSISTANT.FINFORZ_PROJECTS_RES',
    patterns: [
      /\b(rhb|hrforz|cimb|ringgitpay|ascertain|softpos|bkr|mbsb|banking|hrms)\b/i,
    ],
  },
  {
    key: 'AI_ASSISTANT.ACADEMIC_PROJECTS_RES',
    patterns: [/\b(parking|greenhouse|raspberry|iot|soil|ph)\b/i, /パーキング|温室/],
  },
  {
    key: 'AI_ASSISTANT.PROJECTS_RES',
    patterns: [/\b(project|projects|portfolio|work|works|built|build)\b/i, /プロジェクト|実績|作品/],
  },
  {
    key: 'AI_ASSISTANT.EXPERIENCE_RES',
    patterns: [
      /\b(experience|intern|internship|career|finforz|job|role|work\s*history|years)\b/i,
      /経歴|インターン|職歴/,
    ],
  },
  {
    key: 'AI_ASSISTANT.MOBILE_RES',
    patterns: [/\b(mobile|android|capacitor|apk|aab)\b/i, /モバイル/],
  },
  {
    key: 'AI_ASSISTANT.AI_ML_RES',
    patterns: [
      /\b(ai|ml|machine learning|deep learning|tensorflow|keras|bi-?lstm|cnn|nlp|gemini|scikit)\b/i,
      /機械学習|深層学習/,
    ],
  },
  {
    key: 'AI_ASSISTANT.FRONTEND_RES',
    patterns: [
      /\b(frontend|front-end|ui|ux|figma|storybook|angular|react|next\.?js|tailwind|rxjs|css|design system)\b/i,
      /フロントエンド|デザイン/,
    ],
  },
  {
    key: 'AI_ASSISTANT.BACKEND_RES',
    patterns: [
      /\b(backend|back-end|fastapi|node\.?js|express|postgres|postgresql|mysql|mongodb|redis|docker|pytest|playwright|vitest|jwt|rbac|rest|api|pyqt5)\b/i,
      /バックエンド|データベース/,
    ],
  },
  {
    key: 'AI_ASSISTANT.SKILLS_RES',
    patterns: [
      /\b(skill|skills|tech|stack|tools|programming|typescript|javascript|python|java|sql)\b/i,
      /スキル|技術|スタック/,
    ],
  },
  {
    key: 'AI_ASSISTANT.EDUCATION_RES',
    patterns: [
      /\b(education|degree|college|university|mtech|m\.tech|be|b\.e|cgpa|gpa|ceg|anna|krce|study|studied)\b/i,
      /学歴|大学|修士|学士/,
    ],
  },
  {
    key: 'AI_ASSISTANT.CERTS_RES',
    patterns: [
      /\b(cert|certifications?|award|awards|hackathon|sih|wipro|j2ee|achievement)\b/i,
      /資格|受賞|ハッカソン/,
    ],
  },
  {
    key: 'AI_ASSISTANT.LANGUAGES_RES',
    patterns: [
      /\b(language|languages|speak|tamil|english|japanese)\b/i,
      /言語|日本語|英語|タミル/,
    ],
  },
  {
    key: 'AI_ASSISTANT.AVAILABILITY_RES',
    patterns: [
      /\b(available|availability|open to|hiring|hire|freelance|opportunity|opportunities)\b/i,
      /採用|募集|転職/,
    ],
  },
  {
    key: 'AI_ASSISTANT.RESUME_RES',
    patterns: [/\b(resume|cv|pdf|download)\b/i, /履歴書/],
  },
  {
    key: 'AI_ASSISTANT.CONTACT_RES',
    patterns: [
      /\b(contact|email|mail|phone|call|reach|connect|linkedin|github|location|where)\b/i,
      /連絡|メール|問い合わせ/,
    ],
  },
  {
    key: 'AI_ASSISTANT.WHO_RES',
    patterns: [
      /\b(who|about|vijay|introduce|summary|bio)\b/i,
      /ビジャイとは|自己紹介|プロフィール/,
    ],
  },
  {
    key: 'AI_ASSISTANT.THANKS_RES',
    patterns: [/\b(thank|thanks|thx|bye|goodbye|cool|awesome|great|nice)\b/i, /ありがとう/],
  },
  {
    key: 'AI_ASSISTANT.GREETING_RES',
    patterns: [
      /^(hi|hello|hey|yo|hola|namaste|vanakkam|good\s*(morning|afternoon|evening)|how are you)[!?. ]*$/i,
      /こんにちは|こんばんは|おはよう/,
    ],
  },
];

@Component({
  selector: 'app-ai-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './ai-assistant.component.html',
  styleUrl: './ai-assistant.component.css',
})
export class AiAssistantComponent implements OnDestroy {
  @ViewChild('messagesContainer') private messagesContainer?: ElementRef<HTMLDivElement>;

  isOpen = false;
  userInput = '';
  messages: { role: 'user' | 'assistant'; content: string }[] = [];
  private fallbackIndex = 0;
  private langSub: Subscription;

  readonly quickPrompts = [
    { labelKey: 'AI_ASSISTANT.QUICK.CURRENT', query: 'What is Vijay doing right now?' },
    { labelKey: 'AI_ASSISTANT.QUICK.TENDORA', query: 'Tell me about Tendora app' },
    { labelKey: 'AI_ASSISTANT.QUICK.SKILLS', query: 'What is his tech stack?' },
    { labelKey: 'AI_ASSISTANT.QUICK.EXPERIENCE', query: 'Tell me about his experience' },
    { labelKey: 'AI_ASSISTANT.QUICK.EDUCATION', query: 'What is his education?' },
    { labelKey: 'AI_ASSISTANT.QUICK.CONTACT', query: 'How can I contact Vijay?' },
  ];

  constructor(private readonly translate: TranslateService) {
    this.setWelcomeMessage();
    this.langSub = this.translate.onLangChange.subscribe(() => {
      this.setWelcomeMessage();
    });
  }

  ngOnDestroy() {
    this.langSub.unsubscribe();
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.scrollToBottom();
    }
  }

  askQuick(query: string) {
    this.userInput = query;
    this.sendMessage();
  }

  sendMessage() {
    const trimmed = this.userInput.trim();
    if (!trimmed) return;

    this.messages.push({ role: 'user', content: trimmed });
    this.userInput = '';
    this.scrollToBottom();

    const matchedRule = INTENT_RULES.find((rule) =>
      rule.patterns.some((pattern) => pattern.test(trimmed))
    );

    setTimeout(() => {
      if (matchedRule) {
        this.translate.get(matchedRule.key).subscribe((res) => {
          this.messages.push({ role: 'assistant', content: res });
          this.scrollToBottom();
        });
        return;
      }

      this.translate.get('AI_ASSISTANT.FALLBACKS').subscribe((fallbacks: string[] | string) => {
        const options = Array.isArray(fallbacks) ? fallbacks : [String(fallbacks)];
        const reply = options[this.fallbackIndex % options.length];
        this.fallbackIndex += 1;
        this.messages.push({ role: 'assistant', content: reply });
        this.scrollToBottom();
      });
    }, 350);
  }

  private setWelcomeMessage() {
    this.translate.get('AI_ASSISTANT.WELCOME').subscribe((res) => {
      if (this.messages.length === 0) {
        this.messages.push({ role: 'assistant', content: res });
      } else if (this.messages[0].role === 'assistant') {
        this.messages[0] = { role: 'assistant', content: res };
      }
    });
  }

  private scrollToBottom() {
    setTimeout(() => {
      const el = this.messagesContainer?.nativeElement;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }, 0);
  }
}
