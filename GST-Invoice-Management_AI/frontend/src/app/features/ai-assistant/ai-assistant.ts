import {
  Component,
  signal
} from '@angular/core';

import {
  AiChat
} from '../../shared/components/ai-chat/ai-chat';

import {
  AIChatMode
} from '../../core/models/ai.model';


@Component({

  selector: 'app-ai-assistant',

  standalone: true,

  imports: [
    AiChat
  ],

  templateUrl: './ai-assistant.html',

  styleUrl: './ai-assistant.scss'

})
export class AiAssistant {

  activeMode = signal<AIChatMode>('general');


  setMode(mode: AIChatMode): void {

    this.activeMode.set(mode);

  }

}