import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Transport, MicroserviceOptions } from '@nestjs/microservices';
import { Logger, ValidationPipe } from '@nestjs/common';
import { envVars } from './config/envs.validator';

async function bootstrap() {
  const logger = new Logger('MS-Patients');
  
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      transport: Transport.NATS,
      options: {
        servers: [envVars.NATS_SERVER],
        name: 'patients-ms',
      }
    }
  );

  // Habilitamos las validaciones globales
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
  }));

  await app.listen();

  logger.log(`Microservicio Patients-MS ejecutándose en NATS SERVER: ${envVars.NATS_SERVER}`);
}

bootstrap();
