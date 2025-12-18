import { Controller, Post, Body, UseGuards, Request, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: 'Waiter login with username and password' })
  async login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }

  @Post('qr-token')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate QR token for current waiter' })
  async generateQRToken(@Request() req) {
    return this.authService.generateQRToken(req.user.id);
  }

  @Post('qr-validate')
  @ApiOperation({ summary: 'Validate QR token for access' })
  async validateQRToken(@Query('token') token: string) {
    return this.authService.validateQRToken(token);
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Logout waiter' })
  async logout(@Request() req) {
    return this.authService.logout(req.user.id);
  }
}