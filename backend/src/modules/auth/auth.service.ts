import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from './schemas/user.schema';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<User>,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private signToken(id: string): string {
    return this.jwtService.sign({ id });
  }

  private parseDurationToMs(value: string): number | undefined {
    if (!value) return undefined;
    if (/^\d+$/.test(value)) return Number(value) * 1000;

    const match = value.match(/^(\d+)([smhd])$/i);
    if (!match) return undefined;

    const amount = Number(match[1]);
    const unit = match[2]?.toLowerCase();

    const unitMap: Record<string, number> = {
      s: 1000,
      m: 60 * 1000,
      h: 60 * 60 * 1000,
      d: 24 * 60 * 60 * 1000,
    };

    const multiplier = unit ? unitMap[unit] : undefined;
    return multiplier ? amount * multiplier : undefined;
  }

  getAuthCookieName(): string {
    return this.configService.get<string>('AUTH_COOKIE_NAME') || 'token';
  }

  getAuthCookieOptions() {
    const maxAge = this.parseDurationToMs(
      this.configService.get<string>('JWT_EXPIRES_IN') || '30d',
    );

    return {
      httpOnly: true,
      sameSite: 'lax' as const,
      secure: this.configService.get<string>('NODE_ENV') === 'production',
      path: '/',
      ...(maxAge ? { maxAge } : {}),
    };
  }

  getClearAuthCookieOptions() {
    const { httpOnly, sameSite, secure, path } = this.getAuthCookieOptions();
    return { httpOnly, sameSite, secure, path };
  }

  async register(dto: RegisterDto) {
    const exists = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
    });
    if (exists) {
      throw new BadRequestException('Email already registered');
    }

    const user = await this.userModel.create({
      name: dto.name,
      email: dto.email.toLowerCase(),
      password: dto.password,
      avatar: dto.name.charAt(0).toUpperCase(),
    });

    const token = this.signToken(String(user._id));
    return { user, token };
  }

  async login(dto: LoginDto) {
    const user = await this.userModel.findOne({
      email: dto.email.toLowerCase(),
    });
    if (!user || !(await user.matchPassword(dto.password))) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const token = this.signToken(String(user._id));
    return { user, token };
  }

  async getProfile(user: UserDocument) {
    return { user };
  }

  async updateProfile(user: UserDocument, dto: UpdateProfileDto) {
    const updates: Record<string, unknown> = {};
    if (dto.name !== undefined) {
      updates.name = dto.name;
      updates.avatar = dto.name.charAt(0).toUpperCase();
    }
    if (dto.morningMotivation !== undefined) {
      updates.morningMotivation = dto.morningMotivation;
    }
    await this.userModel.updateOne({ _id: user._id }, { $set: updates });
    const updated = await this.userModel.findById(user._id);
    return { user: updated! };
  }
}
