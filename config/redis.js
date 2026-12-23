import { createClient } from "redis";


const url = process.env.REDIS_URL;

if (!url){
    throw new Error("Redis URL not found");
}


const redisClient = createClient({
    url
});


redisClient.on("connect",()=>{
    console.log(`Redis connected `)
});


redisClient.on("error", (error) => {
    console.log(`Redis connection error ${error}`);
});

redisClient.connect().catch((error) => {
    console.log(`Redis connection error ${error}`);
});

export default redisClient;

