import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CurrentUser } from './current-user.decorator';
import { AuthService } from './auth.service';
import { LoginDto, SignupDto, UpdatePasswordDto } from './dto';

@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('signup')
  signup(@Body() dto: SignupDto) {
    return this.auth.signup(dto);
  }

  @Post('register')
  register(@Body() dto: SignupDto) {
    return this.auth.signup(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @Get('me')
  @UseGuards(AuthGuard('jwt'))
  me(@CurrentUser() user: { id: string }) {
    return user;
  }

  @Patch('password')
  @UseGuards(AuthGuard('jwt'))
  updatePassword(@CurrentUser() user: { id: string }, @Body() dto: UpdatePasswordDto) {
    return this.auth.updatePassword(user.id, dto);
  }
}
