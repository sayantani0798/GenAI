import {
  Component,
  signal
} from '@angular/core';

import {
  AiChat
} from '../ai-chat/ai-chat';

@Component({
  selector: 'app-ai-widget',
  standalone: true,
  imports: [AiChat],
  templateUrl: './ai-widget.html',
  styleUrl: './ai-widget.scss'
})
export class AiWidget {

  isOpen = signal(false);

  toggleChat(): void {
    this.isOpen.update(value => !value);
  }

  closeChat(): void {
    this.isOpen.set(false);
  }

}