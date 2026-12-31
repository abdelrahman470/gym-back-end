import { EventEmitter } from "node:events";


export const eventEmitter = new EventEmitter()


eventEmitter.on("forgotPassword",async(fn)=>{
    await fn()
})