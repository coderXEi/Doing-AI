import { Module, forwardRef } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthStrategy } from './auth.strategy';
import { AuthHooksService } from './auth-hooks.service';
import { auth } from './auth';

import { AccountEntity } from './entities/account.entity';
import { SessionEntity } from './entities/session.entity';
import { VerificationEntity } from './entities/verification.entity';
import { SysDeptEntity } from '../dept/entities/dept.entity';
import { AuthModule as BetterAuth } from '@thallesp/nestjs-better-auth';
import { SysConfigModule } from '../config/config.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([AccountEntity, SessionEntity, VerificationEntity, SysDeptEntity]),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('jwt.secretkey'),
        signOptions: { expiresIn: configService.get('jwt.expiresin') },
      }),
      inject: [ConfigService],
    }),
    SysConfigModule,
    BetterAuth.forRoot({
      auth,
      disableGlobalAuthGuard: true,
    }),
    // BetterAuth.forRootAsync({
    //   imports: [forwardRef(() => AuthModule)],
    //   useFactory: (configService: ConfigService, authHooksService: AuthHooksService) => {
    //     return {
    //       auth: createAuthInstance(authHooksService),
    //       disableGlobalAuthGuard: true,
    //     };
    //   },
    //   inject: [ConfigService, AuthHooksService],
    // }),
  ],
  providers: [AuthStrategy, AuthHooksService],
  exports: [PassportModule, AuthHooksService],
})
export class AuthModule {}
