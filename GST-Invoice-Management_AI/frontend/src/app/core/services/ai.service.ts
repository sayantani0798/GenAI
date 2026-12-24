import {
  Injectable,
  inject
} from '@angular/core';

import {
  HttpClient
} from '@angular/common/http';

import { Observable } from 'rxjs';

import {
  environment
} from '../../../environments/environment';

import {
  AIChatRequest,
  AIChatResponse,
  AIChatMode
} from '../models/ai.model';


@Injectable({
  providedIn: 'root'
})
export class AIService {

  private http = inject(HttpClient);

  private apiUrl =
    `${environment.apiUrl}/ai`;


  sendMessage(
  question: string,
  mode: AIChatMode = 'general'
): Observable<AIChatResponse> {

  const request: AIChatRequest = {
    question: question
  };

  const endpoint = mode === 'business'
    ? 'business-chat'
    : 'chat';

  return this.http.post<AIChatResponse>(
    `${this.apiUrl}/${endpoint}`,
    request
  );

}

}