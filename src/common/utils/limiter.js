import { ipKeyGenerator, rateLimit } from 'express-rate-limit'
import geoip from 'geoip-lite'
import { successResponse } from './succuess.response.js'
import { client } from '../../DB/redis.connection.js'
import { NODE_ENV } from '../../config.js'

const localIPs = ['127.0.0.1', '::1', '::ffff:127.0.0.1']

function fromWhere(ip){
    try {
        return geoip.lookup(ip)
    } catch (error) {
    }
}

// ttl is in minutes
export const generateLimiter = ({
    ttl = 15,
    limit = 1000,
    message = "Too Many Requests!",
    status = 429,
    legacyHeaders = true,
    standardHeaders = 'draft-8',
    skipSuccessfulRequests,
    skipFailedRequests
}={})=>{
    return rateLimit({
        windowMs: ttl*60*1000,
        limit:function(req){
            // localhost has no country, so allow it while developing
            if(NODE_ENV == 'development' && localIPs.includes(req.ip)) return limit
            const data = fromWhere(req.ip)
            return data?.country == "EG"? limit : 0
        },
        legacyHeaders,
        standardHeaders,
        skipSuccessfulRequests,
        skipFailedRequests,
        handler:function(req, res, next){
            return successResponse({res, message, status})
        },
        keyGenerator:function(req){
            const ip = ipKeyGenerator(req.ip,52)
            return `${ip}::${req.path}`
        },
        store:{
            async incr(key, cb){
                // called with the key returned by keyGenerator
                try {
                    const count = await client.incr(key)
                    if(count === 1){
                        await client.expire(key, ttl*60)
                    }
                    const secondsLeft = await client.ttl(key)
                    cb(null, count, new Date(Date.now() + secondsLeft*1000))
                } catch (error) {
                    cb(error)
                }
            },
            async decrement(key){
                // called by skipSuccessfulRequests / skipFailedRequests
                if(await client.exists(key)){
                    await client.decr(key)
                }
            }
        }
    })
}
