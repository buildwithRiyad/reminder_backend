// src/modules/auth/auth.service.ts

import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';

import * as bcrypt from 'bcrypt';

import { UserService } from '../user/user.service';
import { RegisterDto } from './dto/register.dto';
import { User } from '../user/entities/user.entity';


@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}


  async validateUser(
    email: string,
    password: string,
  ): Promise<User | null> {

    const user = await this.userService.findByEmail(email);

    if (user && (await bcrypt.compare(password, user.password))) {
      return user;
    }

    return null;
  }



  async register(
    registerDto: RegisterDto,
  ): Promise<Omit<User, 'password'>> {

    const existing = await this.userService.findByEmail(
      registerDto.email,
    );

    if (existing) {
      throw new ConflictException(
        'Email already exists',
      );
    }


    const hashedPassword = await bcrypt.hash(
      registerDto.password,
      10,
    );


    const user = await this.userService.create({
      ...registerDto,
      password: hashedPassword,
    });


    const { password, ...result } = user;

    return result;
  }



  async login(user: User) {

    const payload = {
      sub: user.id,
      email: user.email,
    };


    const accessToken = this.jwtService.sign(payload);



    const refreshToken = this.jwtService.sign(
      {
        sub: user.id,
      },
      {
        secret: this.configService.get<string>(
          'JWT_REFRESH_SECRET',
        )!,

        expiresIn:
          this.configService.get<string>(
            'JWT_REFRESH_EXPIRES_IN',
          )! as StringValue,
      },
    );



    const hashedRefreshToken = await bcrypt.hash(
      refreshToken,
      10,
    );


    await this.userService.updateRefreshToken(
      user.id,
      hashedRefreshToken,
    );


    return {

      accessToken,

      refreshToken,


      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },

    };
  }





  async refreshTokens(
    refreshToken: string,
  ) {

    let payload: {
      sub: number;
    };


    try {

      payload = this.jwtService.verify(
        refreshToken,
        {
          secret: this.configService.get<string>(
            'JWT_REFRESH_SECRET',
          )!,
        },
      );


    } catch {

      throw new UnauthorizedException(
        'Invalid refresh token',
      );

    }



    const user =
      await this.userService.findById(
        payload.sub,
      );



    if (
      !user ||
      !user.refreshToken
    ) {

      throw new UnauthorizedException(
        'User not found or no refresh token',
      );

    }




    const isMatch =
      await bcrypt.compare(
        refreshToken,
        user.refreshToken,
      );



    if (!isMatch) {

      throw new UnauthorizedException(
        'Refresh token mismatch',
      );

    }




    const newRefreshToken =
      this.jwtService.sign(
        {
          sub: user.id,
        },
        {

          secret:
            this.configService.get<string>(
              'JWT_REFRESH_SECRET',
            )!,


          expiresIn:
            this.configService.get<string>(
              'JWT_REFRESH_EXPIRES_IN',
            )! as StringValue,

        },
      );





    const hashedRefreshToken =
      await bcrypt.hash(
        newRefreshToken,
        10,
      );



    await this.userService.updateRefreshToken(
      user.id,
      hashedRefreshToken,
    );




    const newAccessToken =
      this.jwtService.sign({

        sub: user.id,

        email: user.email,

      });




    return {

      accessToken: newAccessToken,

      refreshToken: newRefreshToken,

    };

  }





  async logout(
    userId: number,
  ): Promise<void> {

    await this.userService.updateRefreshToken(
      userId,
      null,
    );

  }

}