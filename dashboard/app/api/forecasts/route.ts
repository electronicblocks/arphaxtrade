import { NextResponse } from "next/server";
import { hasSession } from "@/lib/session";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function GET() {
 if(!(await hasSession())) return NextResponse.json({error:"Unauthorized"},{status:401});
 const host=process.env.DATABRICKS_HOST?.replace(/\/$/,""); const path=process.env.DATABRICKS_HTTP_PATH; const token=process.env.DATABRICKS_TOKEN; const table=process.env.ARPHAX_FORECAST_TABLE;
 if(!host||!path||!token||!table) return NextResponse.json({configured:false,message:"Add the Databricks connection and forecast table environment variables in Vercel.",columns:[],rows:[]});
 if(!/^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+){1,2}$/.test(table)) return NextResponse.json({error:"ARPHAX_FORECAST_TABLE must be a fully qualified Unity Catalog table name."},{status:500});
 const warehouse=path.split("/").filter(Boolean).at(-1); if(!warehouse) return NextResponse.json({error:"DATABRICKS_HTTP_PATH is invalid."},{status:500});
 const headers={Authorization:"Bearer "+token,"Content-Type":"application/json"};
 const response=await fetch(host+"/api/2.0/sql/statements/",{method:"POST",headers,body:JSON.stringify({warehouse_id:warehouse,statement:"SELECT * FROM "+table+" LIMIT 200",wait_timeout:"30s",on_wait_timeout:"CONTINUE",disposition:"INLINE",format:"JSON_ARRAY"}),cache:"no-store"});
 let result=await response.json(); if(!response.ok) return NextResponse.json({error:result.message||"Databricks query failed."},{status:502});
 for(let i=0;i<5&&(result.status?.state==="PENDING"||result.status?.state==="RUNNING");i++){await new Promise(r=>setTimeout(r,900));const poll=await fetch(host+"/api/2.0/sql/statements/"+result.statement_id,{headers:{Authorization:"Bearer "+token},cache:"no-store"});result=await poll.json();}
 if(result.status?.state==="PENDING"||result.status?.state==="RUNNING") return NextResponse.json({error:"Forecast query is still running. Refresh in a moment."},{status:202});
 if(result.status?.state!=="SUCCEEDED") return NextResponse.json({error:result.status?.error?.message||"Databricks query did not succeed."},{status:502});
 return NextResponse.json({configured:true,table,columns:result.manifest?.schema?.columns?.map((c:{name:string,type_name?:string})=>({name:c.name,type:c.type_name||"unknown"}))||[],rows:result.result?.data_array||[],truncated:result.manifest?.truncated||false,fetchedAt:new Date().toISOString()});
}
