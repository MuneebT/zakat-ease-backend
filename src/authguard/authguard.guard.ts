/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable prettier/prettier */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import * as jwt from 'jsonwebtoken'
import * as admin from 'firebase-admin';

@Injectable()
export class AuthguardGuard implements CanActivate {
  constructor() {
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

  async canActivate(
    context: ExecutionContext,
  ): Promise<boolean> {
    const request=context.switchToHttp().getRequest();
    const authHeader=request.headers['authorization']

    if(!authHeader){
      throw new UnauthorizedException("Authorization header not found")
    }
    const[bearer,token]=authHeader.split(' ');

    if(bearer!='Bearer' || !token){
        throw new UnauthorizedException("Invalid token format");
    }
    try{
      const decode=jwt.verify(token,process.env.SECRET_KEY!)
      request.user=decode;
      return true;
    }
    catch(jwtError){
      try{
        const decoded = await admin.auth().verifyIdToken(token);
        
        request.user = {
          id: decoded.uid,
          email: decoded.email,
          name: decoded.name,
          picture: decoded.picture,
          provider: 'google'
        };
        return true;
      }
      catch(firebaseError){
        throw new UnauthorizedException("Invalid token - neither JWT nor Firebase token");
      }
    }
  }
}
