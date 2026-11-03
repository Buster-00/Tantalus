---
name: nestjs-backend
description: Create NestJS backend modules (controller, service, module) following the eros project patterns — Prisma + Neon, JWT auth, bcrypt, Vercel deployment.
---

# NestJS Backend (eros 项目风格)

当用户要求创建 NestJS 后端代码（模块、控制器、服务、认证、数据库操作等）时，遵循以下模式。

## 技术栈

| 类别 | 工具 |
|------|------|
| 框架 | `@nestjs/common` `@nestjs/core` `@nestjs/platform-express` ^11.x |
| 数据库 | `@prisma/client` ^7.x + `@prisma/adapter-neon` (PostgreSQL) |
| 认证 | `@nestjs/jwt` `@nestjs/passport` `passport` `passport-jwt` |
| 密码 | `bcrypt` ^6.x |
| 配置 | `@nestjs/config` |
| 部署 | Vercel Serverless (`@vercel/node`) |

## 项目结构

```
eros/
├── api/
│   └── index.ts              # Vercel Serverless 入口
├── prisma/
│   ├── schema.prisma          # 数据模型
│   └── migrations/            # 数据库迁移
├── prisma.config.ts           # Prisma CLI 配置
├── src/
│   ├── main.ts                # 本地开发入口
│   ├── app.module.ts          # 根模块
│   ├── app.controller.ts      # 根控制器（可选）
│   ├── app.service.ts         # 根服务（可选）
│   ├── prisma/
│   │   ├── prisma.module.ts   # 数据库模块
│   │   └── prisma.service.ts  # Prisma 服务（Neon adapter）
│   ├── users/
│   │   ├── users.module.ts
│   │   └── users.service.ts
│   └── auth/
│       ├── auth.module.ts
│       ├── auth.controller.ts
│       ├── auth.service.ts
│       ├── jwt.strategy.ts
│       └── jwt-auth.guard.ts
├── vercel.json                # Vercel 部署配置
├── nest-cli.json
├── tsconfig.json
└── package.json
```

## 核心模式

### 1. 根模块 (`AppModule`)

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
// 引入其他模块...

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    // 注册模块...
  ],
})
export class AppModule {}
```

- `ConfigModule.forRoot({ isGlobal: true })` — 全局可用，无需在每个模块重复导入
- 所有模块在 `imports` 中注册

### 2. Prisma 数据库模块

**`prisma.service.ts`** — 使用 `@prisma/adapter-neon` 连接 PostgreSQL：

```typescript
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error('DATABASE_URL environment variable is required');
    }
    const adapter = new PrismaNeon({ connectionString });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }
}
```

**`prisma.module.ts`** — 导出 `PrismaService` 供其他模块使用：

```typescript
import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

### 3. 数据模型 (`prisma/schema.prisma`)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  password  String
  name      String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

- 主键使用 `cuid()` (不是 UUID 也不是自增)
- 敏感字段无选择器，通过 Service 层控制返回

### 4. 功能模块 (用户模块示例)

**`users.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

**`users.service.ts`:**

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async create(email: string, password: string, name?: string) {
    const hashedPassword = await bcrypt.hash(password, 10);
    return this.prisma.user.create({
      data: { email, password: hashedPassword, name },
    });
  }

  async validatePassword(plainPassword: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}
```

- 通过依赖注入引入 `PrismaService`
- 密码用 `bcrypt.hash(password, 10)` 加密
- 模块导出 `UsersService` 供其他模块使用

### 5. 认证模块 (JWT)

**`auth.module.ts`:**

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [
    UsersModule,
    PassportModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [AuthService, JwtStrategy],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}
```

- JWT 密钥从环境变量 `JWT_SECRET` 读取
- Token 有效期 7 天

**`auth.controller.ts`:**

```typescript
import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  async register(
    @Body('email') email: string,
    @Body('password') password: string,
    @Body('name') name?: string,
  ) {
    const user = await this.authService.register(email, password, name);
    return { message: '注册成功', user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body('email') email: string, @Body('password') password: string) {
    const user = await this.authService.validateUser(email, password);
    return this.authService.login(user);
  }

  @UseGuards(JwtAuthGuard)
  @Post('profile')
  async getProfile(@Request() req: any) {
    return req.user;
  }
}
```

- 路由不带 `/api` 前缀（Vercel rewrites 或 Vite proxy 会处理前缀）
- 登录用 `@HttpCode(HttpStatus.OK)` — NestJS 默认 POST 返回 201
- `/auth/profile` 受 `JwtAuthGuard` 保护

**`auth.service.ts`:**

```typescript
import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async register(email: string, password: string, name?: string) {
    const existingUser = await this.usersService.findByEmail(email);
    if (existingUser) {
      throw new ConflictException('该邮箱已被注册');
    }
    const user = await this.usersService.create(email, password, name);
    const { password: _, ...result } = user;
    void _;
    return result;
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    const isValid = await this.usersService.validatePassword(password, user.password);
    if (!isValid) {
      throw new UnauthorizedException('用户名或密码错误');
    }
    const { password: _, ...result } = user;
    void _;
    return result;
  }

  async login(user: any) {
    const payload = { email: user.email, sub: user.id };
    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}
```

- 登录返回 `{ access_token, user }` 结构（不是 `{ token, user }`）
- 注册返回 `{ message, user }`（不包含 token）
- 用解构排除密码字段：`const { password: _, ...result } = user; void _;`

**`jwt.strategy.ts`:**

```typescript
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is required');
    }
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: { sub: string; email: string }) {
    return { userId: payload.sub, email: payload.email };
  }
}
```

**`jwt-auth.guard.ts`:**

```typescript
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest(err: any, user: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('请先登录');
    }
    return user;
  }
}
```

### 6. Vercel Serverless 入口 (`api/index.ts`)

```typescript
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import type { Request, Response } from 'express';

let app;

async function bootstrap() {
  if (!app) {
    app = await NestFactory.create(AppModule);
    app.init();
  }
  return app;
}

export default async function handler(req: Request, res: Response) {
  const nestApp = await bootstrap();
  const expressInstance = nestApp.getHttpAdapter().getInstance();
  return expressInstance(req, res);
}
```

- 全局变量缓存 NestJS 实例，冷启动后复用
- `vercel.json` 中所有路由指向此文件

### 7. 环境变量 (`.env`)

```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
```

- 通过 `@nestjs/config` 读取，全局可用
- `DATABASE_URL` 使用 Neon (PostgreSQL) 连接串

## 创建新模块的步骤

1. **Prisma Schema**: 在 `prisma/schema.prisma` 中添加 model
2. **Prisma Migrate**: 运行 `npx prisma migrate dev --name <描述>`
3. **生成 Prisma Client**: 运行 `npx prisma generate`
4. **创建 Service**: 在 `src/<module>/` 下创建 `<name>.service.ts`，注入 `PrismaService`
5. **创建 Module**: 在 `src/<module>/` 下创建 `<name>.module.ts`，导入 `PrismaModule`，导出 Service
6. **注册到 AppModule**: 在 `src/app.module.ts` 的 `imports` 中添加新模块
7. **Controller** (如需暴露 API): 创建 `<name>.controller.ts`，注册到 Module 的 `controllers`

## 与前端通信约定

- 所有请求通过 Vite proxy 或 Vercel rewrites 添加 `/api` 前缀
- 后端路由不包含 `/api`，例如 `POST /auth/login`
- 字段名：后端返回 `access_token`（不是 `token`）
- 认证方式：`Authorization: Bearer <token>`
