import { Module } from '@nestjs/common';
import { QueuesController } from './queues.controller';
import { QueuesService } from './queues.service';
import { QueuesGateway } from './queues.gateway';

@Module({
  controllers: [QueuesController],
  providers: [QueuesService, QueuesGateway],
  exports: [QueuesService],
})
export class QueuesModule {}
