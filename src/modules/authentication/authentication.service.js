import { BadRequestException, ConflictException, NotFoundException } from "../../common/exceptions/error.exception.js";
import { findOne,create } from "../../common/repository/index.js";
import { decryption, encryption } from "../../common/security/encryption.security.js";
import { compare, hash } from "../../common/security/hash.security.js";
import { createLoginCredintials, createRevokeToken, userRevokeBaseTokenKey } from "../../common/security/token.security.js";
import { WEB_CLIENT_IDS } from "../../config.js";
import {OAuth2Client} from 'google-auth-library'
import { UserModel } from "../../DB/model/user.model.js";
import { ProviderEnum } from "../../common/enum/user.enum.js";
import { LogoutEnum } from "../../common/enum/security.enum.js";
import { del, keys } from "../../common/services/index.js";
import { emailEvent } from "../../common/utils/email/event.email.js";
import { EmailSubjectEnum } from "../../common/enum/email.enum.js";


// payload: {
//     iss: 'https://accounts.google.com',
//     azp: '29885760095-mgfsdogjh0utl97k5er9sm18fnkh7775.apps.googleusercontent.com',
//     aud: '29885760095-mgfsdogjh0utl97k5er9sm18fnkh7775.apps.googleusercontent.com',
//     sub: '102679272234294371207',
//     email: 'mohamedhagras14@gmail.com',
//     email_verified: true,
//     nonce: 'not_provided',
//     nbf: 1793319757,
//     name: 'Mohamed Hagras',
//     picture: 'https://lh3.googleusercontent.com/a/ACg8ocL-oET0iCtB72EVjL_mAOOkxJeUWCM7omtai-IdfGhC9XYDZ759Sg=s96-c',
//     given_name: 'Mohamed',
//     family_name: 'Hagras',
//     iat: 1793320057,
//     exp: 1793323657,
//     jti: '3e7e7df8da17e3e041f73db35a0ce0110b933f38'
//   }

const client = new OAuth2Client();
async function verifyGoogleAccount(idToken) {
  const ticket = await client.verifyIdToken({
      idToken,
      audience: WEB_CLIENT_IDS,  
  });
  const payload = ticket.getPayload();
  if(!payload.email_verified)
    throw BadRequestException({message:"Email not verified!"})

  return payload
}

export const loginWithGmail = async (account,issuer) => {
    return await createLoginCredintials({user:account,issuer});
};
export const signupWithGmail = async ({ idToken } ,issuer) => {
    console.log({idToken});
    const {name, email, picture} = await verifyGoogleAccount(idToken)
    console.log({name, email, picture});
    const existAccount = await findOne({
        model:UserModel,
        filter:{ email }
    })
    if(existAccount){
        if(existAccount.provider != ProviderEnum.GOOGLE){
            throw ConflictException({message:"Invalid Provider!"})}
        
        return {status:200, data:await loginWithGmail(existAccount, issuer)}
        
    }

    const user = await create({
        model:UserModel,
        data:{
            name,
            email,
            confirmEmail: new Date(),
            provider: ProviderEnum.GOOGLE,
            picture
        }
    })
    return {status:201, data:await createLoginCredintials({user, issuer})}

};
export const signup = async (payload = {}) => {
    const { name, email, password, phone } = payload;

    if (!name || !email || !password || !phone) {
        throw new Error("Missing required signup fields", { cause: { status: 400 } });
    }

    const duplicatedAccount = await findOne({
        filter: { email },
        options: { select: 'email' },
        model: UserModel
    });

    if (duplicatedAccount) throw new Error(`Email exists`, { cause: { status: 409 } });

    const user = await create({
        data: {
            name,
            email,
            password: await hash(password),
            phone: await encryption(phone)
        },
        model: UserModel
    });
    emailEvent.emit('sendEmail', {recipients: {to:email},
                                  subject:EmailSubjectEnum.CONFIRM_EMAIL,
                                  data:{name, code:856854}
    })

    return user;
};

export const login = async (payload = {},issuer) => {
    const { email, password } = payload;

    if (!email || !password) {
        throw new Error("Missing login credentials", { cause: { status: 400 } });
    }

    const account = await findOne({
        filter: { email, provider:ProviderEnum.SYSTEM },
        model: UserModel
    });

    if (!account) throw NotFoundException({message:"not exist"});

    const match = await compare(password, account.password);

    if (!match) throw NotFoundException({message:"not exist"});
    if (account.phone) {
        try {
            account.phone = await decryption(account.phone);
        } catch (err) {
            console.error("Failed to decrypt phone:", err.message);
        }
    }
    return await createLoginCredintials({user:account,issuer});
};

export const logout = async(payload,user, { action=LogoutEnum.DEVICE })=>{
    switch (action) {
        case LogoutEnum.ALL:
            user.changeCredentialsTime = new Date()
            await user.save()
            await del({key: await keys({prefix: userRevokeBaseTokenKey({userId:payload.sub})})})
            break;
    
        default:
            return await createRevokeToken({payload})
            break;
    }
    
}