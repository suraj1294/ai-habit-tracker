import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Request } from 'express';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @InjectModel(User.name) private userModel: Model<User>,
  ) {
    const cookieName = configService.get<string>('AUTH_COOKIE_NAME') || 'token';

    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request | undefined) => {
          const cookieHeader = req?.headers?.cookie;
          if (!cookieHeader) return null;

          const cookies = cookieHeader.split(';');
          for (const cookie of cookies) {
            const [rawName, ...rawValue] = cookie.trim().split('=');
            if (rawName === cookieName) {
              return decodeURIComponent(rawValue.join('='));
            }
          }

          return null;
        },
      ]),
      secretOrKey: configService.get<string>('JWT_SECRET'),
    });
  }

  async validate(payload: { id: string }) {
    const user = await this.userModel.findById(payload.id);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    return user;
  }
}
