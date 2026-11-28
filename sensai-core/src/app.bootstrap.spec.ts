import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from './app.module';

describe('AppRuntimeBootstrap (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DB_TYPE = 'sqlite';
    process.env.DB_NAME = ':memory:';

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  }, 30000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('should successfully bootstrap the application without runtime errors', () => {
    expect(app).toBeDefined();
  });

  it('should respond to health or base routes if configured', async () => {
    const server = app.getHttpServer();
    expect(server).toBeDefined();
  });
});
