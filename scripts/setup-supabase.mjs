import fs from 'node:fs';
import pg from 'pg';
const ref=new URL(process.env.SUPABASE_URL).hostname.split('.')[0];
const client=new pg.Client({host:'db.'+ref+'.supabase.co',port:5432,user:'postgres',password:process.env.SUPABASE_DB_PASSWORD,database:'postgres',ssl:{rejectUnauthorized:true,ca:fs.readFileSync('supabase/prod-ca-2021.crt','utf8')},connectionTimeoutMillis:12000});
try{await client.connect();await client.query(fs.readFileSync('supabase/migrations/001_storage.sql','utf8'));console.log('Supabase tables created and secured.')}catch(e){console.log('Database setup failed: '+e.code);process.exitCode=1}finally{await client.end()}

