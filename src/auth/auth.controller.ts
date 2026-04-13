/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable no-empty */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable prettier/prettier */
import { Body, Controller,  NotFoundException,  Post } from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from './schema/user.schema';
import { messaging } from 'firebase-admin';

@Controller('auth')
// eslint-disable-next-line prettier/prettier
export class AuthController {
    constructor(private readonly authservice:AuthService){}
    
    @Post('google')
   // eslint-disable-next-line prettier/prettier, @typescript-eslint/no-unused-vars
   async googleLogin(@Body('token') token:string){
    const result=await  this.authservice.signinwithgoogle(token);
    return {
      user:result.user,
      jwtToken:result.jwtToken,
      message:"Sign Up Succesful"
    }
    }

   @Post('login')
async loginuser(@Body() user:Partial<User>){
  
  const token=await this.authservice.findbyemail(user);
  return{message:"Login Succesful",token:token}
}

   @Post('signup')
   async signupuser(@Body() user:Partial<User>){
    const{name,email,password}=user;
    const newuser=await this.authservice.create(user)

    if(newuser){
      return {message:"User Created Succesfully"}
    }
    return {message:"Unable TO create Please try Again"}


   }
}
