import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { EnvConfigService } from '@common/env/services/env-config.service';
import { UnauthorizedError } from '@shared/utils/errors.util';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: EnvConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getJwtSecret(),
    });
  }

  async validate(payload: any) {
    if (!payload) {
      throw new UnauthorizedError('Invalid token payload');
    }

    return { userId: payload.id, email: payload.email, roles: payload.roles ?? [] };
  }
}
