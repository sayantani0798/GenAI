import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';


import {
  AiWidget
} from './shared/components/ai-widget/ai-widget';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    RouterOutlet,
    AiWidget
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {

}