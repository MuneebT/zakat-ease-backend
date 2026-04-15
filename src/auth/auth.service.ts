/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-misused-promises */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { Model } from 'mongoose';
import { User, UserDocument } from './schema/user.schema';
import { InjectModel } from '@nestjs/mongoose';
import * as bcrypt from 'bcrypt'
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
    constructor(@InjectModel(User.name) private userModel: Model<UserDocument>, private readonly jwtservice:JwtService) {
        // Initialize Firebase Admin only once
        if (!admin.apps.length) {
            const serviceAccount = {
                type: process.env.FIREBASE_TYPE,
                project_id: process.env.FIREBASE_PROJECT_ID,
                private_key_id: process.env.FIREBASE_PRIVATE_KEY_ID,
                private_key: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
                client_email: process.env.FIREBASE_CLIENT_EMAIL,
                client_id: process.env.FIREBASE_CLIENT_ID,
                auth_uri: process.env.FIREBASE_AUTH_URI,
                token_uri: process.env.FIREBASE_TOKEN_URI,
                auth_provider_x509_cert_url: process.env.FIREBASE_AUTH_PROVIDER_X509_CERT_URL,
                client_x509_cert_url: process.env.FIREBASE_CLIENT_X509_CERT_URL,
                universe_domain: process.env.FIREBASE_UNIVERSE_DOMAIN,
            };
            admin.initializeApp({
                credential: admin.credential.cert(serviceAccount as admin.ServiceAccount),
            });
        }
    }

    async findbyemail(user:Partial<User>) {
        const {email,password}=user;
       const olduser=await this.userModel.findOne({email}).exec();
       if(!olduser){
        throw new UnauthorizedException("No Such User Exists")
       }
       const exists=await bcrypt.compare(password,olduser.password);

       if(!exists){
        throw new UnauthorizedException("Password Not Correct")
       }
       const payload={name:olduser.name,id:olduser._id};
       const token=this.jwtservice.sign(payload);
       return token;
    }

    async create(data: Partial<User>): Promise<User> {
        const {name,email,password}=data;
        
        const user=await this.userModel.findOne({email});
        if(user){
            throw new ForbiddenException("User Already Exists");
        }
        const hashedpassword=await bcrypt.hash(password,10);
        const newuser=new this.userModel({
            name:name,
            email:email,
            password:hashedpassword,
        })
        const saveduser=await this.userModel.create(newuser);
       return  saveduser
    }

    async signinwithgoogle(token: string): Promise<{ user: User; jwtToken: string }> {
        const decoded = await admin.auth().verifyIdToken(token); // now works
        const { email, uid, name, picture } = decoded;

        if (!email) {
            throw new Error('Email not found in Google token');
        }

        let user = await this.userModel.findOne({ email }).exec();

        if (!user) {
            user = await this.userModel.create({
                email,
                uid,
                name: name || 'Unknown',
                picture: picture || '',
                provider: 'google',
            });
        }

        // Generate JWT token for consistency
        const payload = { name: user.name, id: user._id, email: user.email };
        const jwtToken = this.jwtservice.sign(payload);

        return { user, jwtToken };
    }
}