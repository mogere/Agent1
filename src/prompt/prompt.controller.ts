import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { Observable, Subject } from 'rxjs';
import { PromptService } from './prompt.service';
import { PromptRequest, ResponseChunk } from '../proto/prompt.pb'; // Generated from proto

@Controller()
export class PromptController {
  constructor(private readonly promptService: PromptService) {}

  @GrpcMethod('PromptService', 'GenerateResponse')
  generateResponse(data: PromptRequest): Observable<ResponseChunk> {
    const subject = new Subject<ResponseChunk>();

    this.promptService
      .processPrompt(data)
      .then(async (stream) => {
        for await (const chunk of stream) {
          subject.next({ content: chunk.content || '' });
        }
        subject.complete();
      })
      .catch((err) => subject.error(err));

    return subject.asObservable();
  }
}
