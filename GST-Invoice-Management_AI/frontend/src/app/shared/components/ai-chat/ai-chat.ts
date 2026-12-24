import {
  Component,
  inject,
  signal,
  input,
  DestroyRef,
  ElementRef,
  viewChild,
  afterRenderEffect
} from '@angular/core';

import {
  computed
} from '@angular/core';

import { CommonModule } from '@angular/common';

import { FormsModule } from '@angular/forms';

import { finalize } from 'rxjs';

import {
  takeUntilDestroyed
} from '@angular/core/rxjs-interop';

import {
  AIService
} from '../../../core/services/ai.service';

import {
  ChatMessage,
  AIChatMode
} from '../../../core/models/ai.model';


@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './ai-chat.html',
  styleUrl: './ai-chat.scss'
})

export class AiChat {

  private aiService = inject(AIService);

  private destroyRef = inject(DestroyRef);

  private messageId = 0;


  // Component configuration

  mode = input<AIChatMode>('general');

  compact = input(false);


  // Chat state

  question = '';

  loading = signal(false);

  errorMessage = signal('');

  messages = signal<ChatMessage[]>([]);


  // Scroll container

  chatContainer =
    viewChild<ElementRef<HTMLDivElement>>(
      'chatContainer'
    );


  suggestedQuestions = computed(() => {

  if (this.mode() === 'business') {

    return [

      'Analyze my monthly sales.',

      'Which products are selling the most?',

      'Which products need restocking?',

      'Show my monthly GST summary.',

      'What is my pending invoice value?',

      'How can I improve my business performance?'

    ];

  }

  return [

    'What is GST?',

    'Explain CGST, SGST and IGST.',

    'How do I calculate GST?',

    'What should a GST invoice contain?',

    'How can I improve inventory management?',

    'How can I manage pending invoices?'

  ];

});


  constructor() {

    this.resetChat();

    afterRenderEffect(() => {

      this.messages();

      this.loading();

      const container =
        this.chatContainer()?.nativeElement;

      if (container) {

        container.scrollTop =
          container.scrollHeight;

      }

    });

  }


  private createMessage(
    role: 'user' | 'assistant',
    content: string
  ): ChatMessage {

    return {

      id: ++this.messageId,

      role: role,

      content: content,

      timestamp: new Date()

    };

  }


  sendMessage(
    suggestedQuestion?: string
  ): void {

    if (this.loading()) {
      return;
    }

    const text = (
      suggestedQuestion ?? this.question
    ).trim();

    if (text.length < 2) {
      return;
    }

    if (text.length > 2000) {

      this.errorMessage.set(
        'Question cannot exceed 2000 characters.'
      );

      return;

    }

    this.errorMessage.set('');

    this.messages.update(messages => [

      ...messages,

      this.createMessage('user', text)

    ]);

    this.question = '';

    this.loading.set(true);


    this.aiService.sendMessage(
      text,
      this.mode()
    )
    .pipe(

      takeUntilDestroyed(this.destroyRef),

      finalize(() => {

        this.loading.set(false);

      })

    )
    .subscribe({

      next: response => {

        this.messages.update(messages => [

          ...messages,

          this.createMessage(
            'assistant',
            response.answer
          )

        ]);

      },

      error: error => {

        if (error.status === 429) {

          this.errorMessage.set(
            'AI usage limit reached. Please try again later.'
          );

        } else if (error.status === 401) {

          this.errorMessage.set(
            'Please log in to use this feature.'
          );

        } else if (error.status === 403) {

          this.errorMessage.set(
            'You do not have permission to use this feature.'
          );

        } else if (error.status === 0) {

          this.errorMessage.set(
            'Unable to connect to the backend server.'
          );

        } else {

          this.errorMessage.set(
            typeof error.error?.detail === 'string'
              ? error.error.detail
              : 'Unable to get an AI response.'
          );

        }

      }

    });

  }


  resetChat(): void {

  if (this.loading()) {
    return;
  }

  const greeting = this.mode() === 'business'

    ? 'Hello! I am your AI Business Analyst. ' +
      'Ask me about your actual sales, GST, ' +
      'invoices or inventory.'

    : 'Hello! I am your AI Assistant. ' +
      'Ask me general questions about GST, ' +
      'invoices or business management.';


  this.messages.set([

    this.createMessage(
      'assistant',
      greeting
    )

  ]);

  this.question = '';

  this.errorMessage.set('');

}


  handleEnter(event: Event): void {

  if (!(event instanceof KeyboardEvent)) {
    return;
  }

  if (
    event.key === 'Enter' &&
    !event.shiftKey &&
    !event.isComposing
  ) {

    event.preventDefault();

    this.sendMessage();

  }

}

}