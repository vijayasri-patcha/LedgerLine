import express from 'express';import helmet from 'helmet';import cors from 'cors';import cookieParser from 'cookie-parser';import rateLimit from 'express-rate-limit';import {config} from './config.js';import {correlation,fail} from './middleware.js';import {authRouter} from './auth.js';import {accountRouter} from './accounts.js';import {financialRouter} from './financial.js';import {adminRouter} from './admin.js';import {prisma} from './db.js';
const app=express();app.use(helmet());app.use(cors({origin:config.cors,credentials:true}));app.use(express.json({limit:'32kb'}));app.use(cookieParser());app.use(correlation);app.use('/api/v1/auth',rateLimit({windowMs:15*60*1000,limit:30,standardHeaders:true,legacyHeaders:false}),authRouter);app.use('/api/v1/accounts',accountRouter);app.use('/api/v1',financialRouter);app.use('/api/v1/admin',adminRouter);app.get('/health',async(_req,res)=>{await prisma.$queryRaw`SELECT 1`;res.json({status:'ok'});});app.use((err:any,req:any,res:any,_next:any)=>{console.error({message:err?.message,correlationId:req.correlationId});return fail(res,'INTERNAL_ERROR','An unexpected error occurred',500,req.correlationId);});
app.get("/api/version", (req, res) => {
    res.json({
        version: "1.0.0"
    });
});
app.listen(config.port,()=>console.log(`LedgerLine API listening on http://localhost:${config.port}`));
