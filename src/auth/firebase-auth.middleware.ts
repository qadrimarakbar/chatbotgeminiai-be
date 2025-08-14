import { Injectable, NestMiddleware, UnauthorizedException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { admin } from '../firebase/firebase-admin';

@Injectable()
export class FirebaseAuthMiddleware implements NestMiddleware {
    async use(req: Request, res: Response, next: NextFunction) {
        const authHeader = req.headers.authorization;
        if (!authHeader?.startsWith('Bearer ')) {
            throw new UnauthorizedException('Missing or invalid token');
        }

        const idToken = authHeader.split('Bearer ')[1];
        try {
            const decodedToken = await admin.auth().verifyIdToken(idToken);
            // Simpan info user ke request
            (req as any).user = decodedToken;
            next();
        } catch (error) {
            throw new UnauthorizedException('Invalid token');
        }
    }
}
