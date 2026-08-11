import React, { useState, useEffect } from "react";
import { useTheme, Card, Badge, btnP, btnO } from "./components";
import * as Icons from "./icons";

function HomePage({ setPage }) {
  const { t, dark } = useTheme();
  const kpis = [
    {label:"Total Medicines",   value:"2,431+", sub:"SKUs tracked",          Icon:Icons.Pill,        color:"#2563EB"},
    {label:"Forecast Accuracy", value:"98.4%",  sub:"Prophet + LSTM models", Icon:Icons.Activity,    color:"#059669"},
    {label:"Stockout Reduction",value:"40%",    sub:"Average improvement",   Icon:Icons.TrendingUp,  color:"#7C3AED"},
    {label:"Pharmacies Served", value:"500+",   sub:"Across India",          Icon:Icons.Users,       color:"#D97706"},
    {label:"Inventory Value",   value:"₹12.4L", sub:"Avg per store managed", Icon:Icons.DollarSign,  color:"#059669"},
    {label:"Alerts Processed",  value:"24/7",   sub:"Real-time monitoring",  Icon:Icons.Bell,        color:"#DC2626"},
  ];

  const features = [
    {Icon:Icons.Package,     color:"#2563EB",title:"Medicine Management",   desc:"2,431+ SKUs with batch tracking, expiry dates, CRUD operations, search, filter, and pagination."},
    {Icon:Icons.Activity,    color:"#7C3AED",title:"AI Demand Prediction",  desc:"Prophet & LSTM neural networks forecast demand 30–90 days ahead with 98.4% accuracy."},
    {Icon:Icons.Bell,        color:"#DC2626",title:"Smart Alert System",    desc:"Real-time low stock, expiry, and supplier disruption alerts with AI recommendations."},
    {Icon:Icons.BarChart2,   color:"#059669",title:"Sales Analytics",       desc:"Revenue trends, top sellers, fast/slow mover analysis and category distribution charts."},
    {Icon:Icons.Truck,       color:"#D97706",title:"Supplier Management",   desc:"Reliability scoring, lead time tracking and AI-based purchase order recommendations."},
    {Icon:Icons.FileText,    color:"#06B6D4",title:"Reports & Exports",     desc:"Inventory, sales, expiry reports — export to PDF, Excel, or CSV in one click."},
  ];

  const testimonials = [
    {name:"Dr. Priya Sharma",  role:"Chief Pharmacist, Apollo Mumbai",   avatar:"PS",rating:5,text:"PharmaPredict cut our stockouts by 60% in the first month. The expiry alerts alone saved us ₹2L."},
    {name:"Rahul Mehta",       role:"Inventory Manager, MedPlus Pune",   avatar:"RM",rating:5,text:"Supplier reliability scoring helped us switch to better vendors. Incredible time saver for our team."},
    {name:"Dr. Anita Krishnan",role:"Lead Pharmacist, Fortis Bangalore", avatar:"AK",rating:5,text:"Beautiful dashboard, spot-on AI alerts. Best pharmacy inventory software we've ever used."},
  ];

  const months=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const salesD=[320,410,370,490,530,480,600,570,650,700,680,750];
  const foreD =salesD.map((v,i)=>Math.round(v*1.08-i*2));
  const W=460,H=90;

  const max=Math.max(...salesD,...foreD),min=Math.min(...salesD,...foreD);
  const px=i=>(i/(salesD.length-1))*W;
  const py=v=>H-((v-min)/(max-min))*(H-8)+4;
  const apts=salesD.map((v,i)=>`${px(i)},${py(v)}`).join(" ");
  const fpts=foreD.map((v,i)=>`${px(i)},${py(v)}`).join(" ");

  return (
    <div>
      <div style={{background:`linear-gradient(135deg,${dark?"#1D4ED8":"#2563EB"},${dark?"#6D28D9":"#7C3AED"})`,borderRadius:14,padding:"40px 40px 32px",marginBottom:20,position:"relative",overflow:"hidden"}}>
        <div style={{position:"absolute",top:-60,right:-60,width:220,height:220,borderRadius:"50%",background:"rgba(255,255,255,.06)",pointerEvents:"none"}}/>
        <div style={{position:"absolute",bottom:-40,right:80,width:140,height:140,borderRadius:"50%",background:"rgba(255,255,255,.04)",pointerEvents:"none"}}/>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16}}>
          <span style={{fontSize:10,background:"rgba(255,255,255,.2)",color:"#fff",padding:"3px 10px",borderRadius:20,fontWeight:700,letterSpacing:.8}}>AI-POWERED · PROPHET + LSTM + XGBOOST</span>
        </div>
        <h1 style={{fontSize:34,fontWeight:900,color:"#fff",margin:"0 0 12px",lineHeight:1.1,letterSpacing:-.8,maxWidth:520}}>
          Smarter Pharmacy Inventory.<br/>
          <span style={{color:"#BAE6FD"}}>Zero Shortages.</span>
        </h1>
        <p style={{fontSize:14,color:"rgba(255,255,255,.8)",maxWidth:480,lineHeight:1.75,marginBottom:24}}>
          PharmaPredict uses machine learning to forecast medicine demand, prevent stockouts, track expiry dates, and automate reorder decisions — built for modern medical stores.
        </p>
        <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <button onClick={()=>setPage("login")} style={{background:"#fff",color:"#2563EB",border:"none",borderRadius:8,padding:"10px 22px",fontWeight:800,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",gap:6}}>
            Get Started Free <Icons.ArrowRight size={14}/>
          </button>
          <button onClick={()=>setPage("features")} style={{background:"rgba(255,255,255,.15)",color:"#fff",border:"1px solid rgba(255,255,255,.3)",borderRadius:8,padding:"10px 20px",fontWeight:600,fontSize:13,cursor:"pointer"}}>
            Explore Features
          </button>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        {kpis.map((k,i)=>(
          <Card key={i} style={{padding:18,display:"flex",gap:14,alignItems:"flex-start"}}>
            <div style={{width:42,height:42,borderRadius:10,background:`${k.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <k.Icon size={19} color={k.color}/>
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:11,color:t.textSub,marginBottom:4}}>{k.label}</div>
              <div style={{fontSize:22,fontWeight:900,color:t.text,lineHeight:1}}>{k.value}</div>
              <div style={{fontSize:11,color:t.textMuted,marginTop:3}}>{k.sub}</div>
            </div>
          </Card>
        ))}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,marginBottom:20}}>
        <Card style={{padding:20}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
            <div>
              <div style={{fontWeight:700,fontSize:14,color:t.text}}>Platform Sales Analytics Preview</div>
              <div style={{fontSize:12,color:t.textSub,marginTop:2}}>Monthly revenue trend · AI demand forecast overlay</div>
            </div>
            <div style={{display:"flex",gap:14,fontSize:11}}>
              <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:16,height:3,background:"#2563EB",borderRadius:2,display:"inline-block"}}/><span style={{color:t.textSub}}>Actual</span></span>
              <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:16,height:0,borderTop:"2px dashed #94A3B8",display:"inline-block"}}/><span style={{color:t.textSub}}>AI Forecast</span></span>
            </div>
          </div>
          <svg viewBox={`0 0 ${W} ${H+20}`} style={{width:"100%",height:H+20}} preserveAspectRatio="none">
            {[0,.25,.5,.75,1].map(p=>(
              <line key={p} x1="0" y1={py(min+(max-min)*p)} x2={W} y2={py(min+(max-min)*p)} stroke={t.chartGrid} strokeWidth=".6"/>
            ))}
            <polyline points={fpts} fill="none" stroke={t.textMuted} strokeWidth="1.5" strokeDasharray="5,4"/>
            <polyline points={apts} fill="none" stroke={t.chart} strokeWidth="2.5"/>
            {salesD.map((v,i)=><circle key={i} cx={px(i)} cy={py(v)} r="3" fill={t.chart}/>)}
            {months.map((m,i)=><text key={i} x={px(i)} y={H+16} textAnchor="middle" fontSize="8" fill={t.textMuted}>{m}</text>)}
          </svg>
        </Card>
        <Card style={{padding:20}}>
          <div style={{fontWeight:700,fontSize:14,color:t.text,marginBottom:14}}>Inventory Status Overview</div>
          {[
            {label:"Optimal Stock",value:"1,284",color:"#059669",pct:72},
            {label:"Low Supply",   value:"42",   color:"#D97706",pct:18},
            {label:"Critical/Out", value:"12",   color:"#DC2626",pct:6},
            {label:"Near Expiry",  value:"8",    color:"#2563EB",pct:4},
          ].map((s,i)=>(
            <div key={i} style={{marginBottom:14}}>
              <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:12,color:t.textSub}}>{s.label}</span>
                <span style={{fontSize:12,fontWeight:800,color:s.color}}>{s.value}</span>
              </div>
              <div style={{height:6,background:t.rowBorder,borderRadius:3}}>
                <div style={{width:`${s.pct}%`,height:"100%",background:s.color,borderRadius:3}}/>
              </div>
            </div>
          ))}
          <button onClick={()=>setPage("features")} style={{...btnP(),width:"100%",justifyContent:"center",marginTop:6,fontSize:12}}>
            View All Features →
          </button>
        </Card>
      </div>

      <Card style={{marginBottom:20}}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${t.rowBorder}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontWeight:700,fontSize:15,color:t.text}}>Key Features</div>
            <div style={{fontSize:12,color:t.textSub,marginTop:2}}>Eight powerful modules for complete pharmacy management</div>
          </div>
          <button onClick={()=>setPage("features")} style={{background:"none",border:"none",color:"#2563EB",fontSize:12,fontWeight:700,cursor:"pointer"}}>View All →</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:0}}>
          {features.map((f,i)=>(
            <div key={i} style={{padding:20,borderRight:i%3!==2?`1px solid ${t.rowBorder}`:"none",borderBottom:i<3?`1px solid ${t.rowBorder}`:"none"}}
              onMouseEnter={e=>e.currentTarget.style.background=t.cardHover}
              onMouseLeave={e=>e.currentTarget.style.background=""}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                <div style={{width:36,height:36,borderRadius:9,background:`${f.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <f.Icon size={17} color={f.color}/>
                </div>
                <div style={{fontWeight:700,fontSize:13,color:t.text}}>{f.title}</div>
              </div>
              <div style={{fontSize:12,color:t.textSub,lineHeight:1.65}}>{f.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{marginBottom:20,padding:24}}>
        <div style={{fontWeight:700,fontSize:15,color:t.text,marginBottom:4}}>How It Works</div>
        <div style={{fontSize:12,color:t.textSub,marginBottom:20}}>From raw data to actionable AI decisions in 3 steps</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:16}}>
          {[
            {num:"01",title:"Add Your Inventory",   desc:"Import medicines, batches, expiry dates and supplier details through the intuitive dashboard.",color:"#2563EB"},
            {num:"02",title:"AI Analyses Patterns", desc:"Prophet, LSTM, Random Forest and XGBoost models detect demand trends and shortage risks in real time.",color:"#7C3AED"},
            {num:"03",title:"Act on Smart Outputs", desc:"Receive reorder alerts, expiry warnings and supplier recommendations — approve with one click.",color:"#059669"},
          ].map((s,i)=>(
            <div key={i} style={{background:t.bg,borderRadius:10,padding:18,border:`1px solid ${t.cardBorder}`}}>
              <div style={{fontSize:28,fontWeight:900,color:`${s.color}40`,marginBottom:10}}>{s.num}</div>
              <div style={{fontWeight:700,fontSize:13,color:t.text,marginBottom:6}}>{s.title}</div>
              <div style={{fontSize:12,color:t.textSub,lineHeight:1.65}}>{s.desc}</div>
            </div>
          ))}
        </div>
      </Card>

      <Card style={{marginBottom:20}}>
        <div style={{padding:"16px 20px",borderBottom:`1px solid ${t.rowBorder}`}}>
          <div style={{fontWeight:700,fontSize:15,color:t.text}}>What Pharmacists Say</div>
          <div style={{fontSize:12,color:t.textSub,marginTop:2}}>Trusted by 500+ pharmacies across India</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:0}}>
          {testimonials.map((tm,i)=>(
            <div key={i} style={{padding:20,borderRight:i<2?`1px solid ${t.rowBorder}`:"none"}}>
              <div style={{color:"#F59E0B",fontSize:14,letterSpacing:2,marginBottom:10}}>{"★".repeat(tm.rating)}</div>
              <p style={{fontSize:13,color:t.textSub,lineHeight:1.7,marginBottom:16}}>"{tm.text}"</p>
              <div style={{display:"flex",alignItems:"center",gap:10}}>
                <div style={{width:36,height:36,borderRadius:8,background:"linear-gradient(135deg,#2563EB,#7C3AED)",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,color:"#fff",fontSize:11,flexShrink:0}}>{tm.avatar}</div>
                <div>
                  <div style={{fontWeight:700,fontSize:12,color:t.text}}>{tm.name}</div>
                  <div style={{fontSize:10,color:t.textMuted,marginTop:2}}>{tm.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div style={{background:`linear-gradient(135deg,#1D4ED8,#7C3AED)`,borderRadius:14,padding:"32px 36px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:20}}>
        <div>
          <div style={{fontWeight:900,fontSize:22,color:"#fff",marginBottom:6}}>Ready to Eliminate Inventory Guesswork?</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,.8)"}}>Join 500+ pharmacies using PharmaPredict to cut wastage and prevent shortages.</div>
        </div>
        <div style={{display:"flex",gap:12,flexWrap:"wrap"}}>
          <button onClick={()=>setPage("login")} style={{background:"#fff",color:"#2563EB",border:"none",borderRadius:8,padding:"11px 24px",fontWeight:800,fontSize:13,cursor:"pointer"}}>Start Free Demo →</button>
          <button onClick={()=>setPage("contact")} style={{background:"rgba(255,255,255,.15)",color:"#fff",border:"1px solid rgba(255,255,255,.3)",borderRadius:8,padding:"11px 20px",fontWeight:600,fontSize:13,cursor:"pointer"}}>Contact Us</button>
        </div>
      </div>
    </div>
  );
}

function AboutPage({ setPage }) {
  const { t } = useTheme();
  const techStack=[
    {layer:"Frontend",  color:"#2563EB",items:["React.js","Bootstrap 5","Chart.js","Axios","React Router"]},
    {layer:"Backend",   color:"#059669",items:["Node.js","Express.js","REST APIs","JWT Auth"]},
    {layer:"Database",  color:"#D97706",items:["MongoDB","PostgreSQL","Mongoose","Redis"]},
    {layer:"AI / ML",   color:"#7C3AED",items:["Python","Pandas","Prophet","Random Forest","XGBoost"]},
  ];
  const objectives=[
    "Predict future medicine demand using AI/ML models",
    "Reduce stock shortages and prevent clinical disruptions",
    "Minimise expired medicines and associated losses",
    "Generate automated reorder alerts before stockouts occur",
    "Optimise inventory costs through intelligent purchasing",
    "Provide supplier reliability scoring and recommendations",
    "Enable multi-store management for pharmacy chains",
    "Support seamless Python REST API integration for AI",
  ];
  return (
    <div>
      <Card style={{padding:28,marginBottom:20,background:`linear-gradient(135deg,${t.card},${t.navActive})`}}>
        <div style={{fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"#2563EB",marginBottom:10}}>About PharmaPredict</div>
        <h1 style={{fontSize:26,fontWeight:900,color:t.text,margin:"0 0 10px",letterSpacing:-.5}}>Built to Solve a Real Problem</h1>
        <p style={{fontSize:14,color:t.textSub,lineHeight:1.75,maxWidth:680,margin:0}}>Medical stores face daily challenges — shortages, excess stock, expired medicines, and time-consuming manual tracking. PharmaPredict eliminates all of that with AI-driven intelligence built for Indian pharmacies.</p>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          <Card style={{padding:22}}>
            <div style={{fontWeight:700,fontSize:14,color:t.text,marginBottom:12}}>Problem Statement</div>
            <p style={{fontSize:13,color:t.textSub,lineHeight:1.8,margin:0}}>Medical stores often face challenges such as medicine shortages, excess stock, and expired medicines. Manual inventory management is time-consuming and leads to financial losses. An AI-powered solution can forecast medicine demand and automate inventory decisions — turning reactive management into proactive intelligence.</p>
          </Card>
          <Card style={{padding:22}}>
            <div style={{fontWeight:700,fontSize:14,color:t.text,marginBottom:14}}>Objectives</div>
            <div style={{display:"flex",flexDirection:"column",gap:9}}>
              {objectives.map((o,i)=>(
                <div key={i} style={{display:"flex",gap:10,alignItems:"flex-start"}}>
                  <div style={{width:20,height:20,borderRadius:5,background:"#DCFCE7",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>
                    <Icons.CheckCircle size={12} color="#059669"/>
                  </div>
                  <span style={{fontSize:12,color:t.textSub,lineHeight:1.6}}>{o}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {[
            {color:"#2563EB",bg:"#DBEAFE",Icon:Icons.TrendingUp,title:"Our Mission",text:"To empower every pharmacy — from single stores to multi-chain networks — with AI-driven inventory intelligence that prevents medicine shortages, reduces waste, and improves patient care outcomes."},
            {color:"#7C3AED",bg:"#EDE9FE",Icon:Icons.Activity,title:"Our Vision",text:"A future where no patient is turned away due to stock shortages, and no pharmacy loses revenue to expired inventory — powered by real-time AI across every medical store in India."},
          ].map((card,i)=>(
            <Card key={i} style={{padding:22}}>
              <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
                <div style={{width:36,height:36,borderRadius:9,background:card.bg,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                  <card.Icon size={17} color={card.color}/>
                </div>
                <div style={{fontWeight:700,fontSize:14,color:t.text}}>{card.title}</div>
              </div>
              <p style={{fontSize:13,color:t.textSub,lineHeight:1.75,margin:0}}>{card.text}</p>
            </Card>
          ))}
          <Card style={{padding:22,border:`1px solid rgba(37,99,235,.3)`,background:`linear-gradient(135deg,${t.navActive},${t.card})`}}>
            <div style={{fontWeight:700,fontSize:14,color:t.text,marginBottom:8}}>Future AI Integration</div>
            <p style={{fontSize:13,color:t.textSub,lineHeight:1.75,margin:"0 0 12px"}}>Prophet for medicine demand forecasting and Random Forest for inventory optimisation will be added in v2.0 via Python REST APIs — no frontend changes needed.</p>
            <Badge color="yellow">AI Models · Planned v2.0</Badge>
          </Card>
          <Card style={{padding:22}}>
            <div style={{fontWeight:700,fontSize:14,color:t.text,marginBottom:14}}>Real Impact</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {[{v:"60%",l:"Stockout Reduction",c:"#2563EB"},{v:"₹2L+",l:"Monthly Savings",c:"#059669"},{v:"70%",l:"Less Manual Time",c:"#7C3AED"},{v:"3x",l:"Faster Reorders",c:"#D97706"}].map((b,i)=>(
                <div key={i} style={{background:t.bg,borderRadius:8,padding:"12px 14px",border:`1px solid ${t.cardBorder}`,textAlign:"center"}}>
                  <div style={{fontSize:22,fontWeight:900,color:b.c}}>{b.v}</div>
                  <div style={{fontSize:11,color:t.textSub,marginTop:3}}>{b.l}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      <Card style={{padding:20,marginBottom:20}}>
        <div style={{fontWeight:700,fontSize:15,color:t.text,marginBottom:4}}>Technology Stack</div>
        <div style={{fontSize:12,color:t.textSub,marginBottom:16}}>Built on proven, modern technology — MERN Stack + Python AI</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:14}}>
          {techStack.map((layer,i)=>(
            <div key={i} style={{background:t.bg,borderRadius:10,padding:16,border:`1px solid ${t.cardBorder}`,borderTop:`3px solid ${layer.color}`}}>
              <div style={{fontWeight:700,fontSize:12,color:layer.color,marginBottom:12}}>{layer.layer}</div>
              <div style={{display:"flex",flexDirection:"column",gap:6}}>
                {layer.items.map(item=>(
                  <div key={item} style={{background:t.card,border:`1px solid ${t.cardBorder}`,borderRadius:5,padding:"5px 10px",fontSize:11,fontWeight:600,color:t.textBody}}>{item}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function FeaturesPage({ setPage }) {
  const { t } = useTheme();
  const modules=[
    {Icon:Icons.LayoutDashboard,color:"#2563EB",title:"Dashboard",          tag:"Core",        desc:"Real-time KPI cards with sparklines, monthly sales line chart, category distribution donut chart, critical alerts table, inventory bar chart, and recent activity feed."},
    {Icon:Icons.Pill,           color:"#059669",title:"Medicine Management",tag:"Core",        desc:"Full CRUD — add, edit, delete, and view any of 2,431 SKUs. Search, filter by category, sort, paginate, and detailed view modal with all medicine details."},
    {Icon:Icons.Package,        color:"#D97706",title:"Inventory",          tag:"Core",        desc:"Stock level progress bars, multi-status filter (In Stock / Low / Critical / Out of Stock), summary cards, reorder point alerts and CSV export."},
    {Icon:Icons.Truck,          color:"#7C3AED",title:"Supplier Management",tag:"Core",        desc:"Supplier CRUD with reliability score bars, star ratings, lead time analysis, order pipeline tracking and AI-based reorder recommendations."},
    {Icon:Icons.ShoppingCart,   color:"#DC2626",title:"Sales Analytics",    tag:"Core",        desc:"Transaction history, weekly bar chart, top-5 sellers leaderboard with revenue — export to PDF, Excel, or CSV in one click."},
    {Icon:Icons.Bell,           color:"#F59E0B",title:"Alert Management",   tag:"Core",        desc:"Smart alert cards with type badges, AI recommendations, dismiss actions, donut distribution chart, and recent resolutions audit log."},
    {Icon:Icons.FileText,       color:"#06B6D4",title:"Reports",            tag:"Core",        desc:"Six report types: Inventory, Sales, Supplier, Medicine, Expiry, and Purchase. One-click export in PDF, Excel, or CSV format."},
    {Icon:Icons.Activity,       color:"#94A3B8",title:"AI Prediction",      tag:"Coming Soon", desc:"Prophet for medicine demand forecasting + Random Forest for inventory optimisation. Integrates via Python REST APIs in v2.0 without any frontend changes."},
    {Icon:Icons.Shield,         color:"#475569",title:"Settings & Admin",   tag:"Core",        desc:"Store info, owner profile with live sidebar sync, role management, theme toggle (Light/Dark), language, logo upload and password change."},
  ];
  return (
    <div>
      <Card style={{padding:28,marginBottom:20,background:`linear-gradient(135deg,${t.card},${t.navActive})`}}>
        <div style={{fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"#2563EB",marginBottom:10}}>Features</div>
        <h1 style={{fontSize:26,fontWeight:900,color:t.text,margin:"0 0 10px",letterSpacing:-.5}}>Everything in One Platform</h1>
        <p style={{fontSize:14,color:t.textSub,lineHeight:1.75,maxWidth:620,margin:0}}>Nine integrated modules covering every aspect of pharmacy inventory management — designed with enterprise SaaS level of polish and built on MERN stack.</p>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14,marginBottom:20}}>
        {modules.map((m,i)=>(
          <Card key={i} style={{padding:22,opacity:m.tag==="Coming Soon"?.85:1,transition:"transform .15s,box-shadow .15s"}}
            onMouseEnter={e=>{e.currentTarget.style.transform="translateY(-3px)";e.currentTarget.style.boxShadow="0 12px 32px rgba(0,0,0,.09)";}}
            onMouseLeave={e=>{e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=""}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:14}}>
              <div style={{width:42,height:42,borderRadius:11,background:`${m.color}18`,display:"flex",alignItems:"center",justifyContent:"center"}}>
                <m.Icon size={19} color={m.color}/>
              </div>
              <Badge color={m.tag==="Coming Soon"?"yellow":"green"}>{m.tag}</Badge>
            </div>
            <div style={{fontWeight:700,fontSize:14,color:t.text,marginBottom:8}}>{m.title}</div>
            <div style={{fontSize:12,color:t.textSub,lineHeight:1.7}}>{m.desc}</div>
          </Card>
        ))}
      </div>

      <Card>
        <div style={{padding:"14px 20px",borderBottom:`1px solid ${t.rowBorder}`,fontWeight:700,fontSize:14,color:t.text}}>Feature Comparison</div>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead><tr style={{background:t.thead}}>
            {["Feature","Module","Status","Export"].map(h=>(
              <th key={h} style={{padding:"10px 16px",textAlign:"left",fontSize:11,color:t.textMuted,fontWeight:700,letterSpacing:.5}}>{h}</th>
            ))}
          </tr></thead>
          <tbody>
            {[
              {f:"CRUD Operations",   m:"Medicines",   s:"Core",        e:"CSV"},
              {f:"Stock Level Bars",  m:"Inventory",   s:"Core",        e:"CSV"},
              {f:"Reliability Score", m:"Suppliers",   s:"Core",        e:"PDF"},
              {f:"Revenue Charts",    m:"Sales",       s:"Core",        e:"PDF/Excel"},
              {f:"AI Alerts",         m:"Alerts",      s:"Core",        e:"PDF"},
              {f:"Demand Forecasting",m:"Prediction",  s:"Coming Soon", e:"Coming Soon"},
            ].map((row,i)=>(
              <tr key={i} style={{borderTop:`1px solid ${t.rowBorder}`}}
                onMouseEnter={e=>e.currentTarget.style.background=t.cardHover}
                onMouseLeave={e=>e.currentTarget.style.background=""}>
                <td style={{padding:"12px 16px",fontWeight:600,fontSize:13,color:t.text}}>{row.f}</td>
                <td style={{padding:"12px 16px",fontSize:13,color:t.textSub}}>{row.m}</td>
                <td style={{padding:"12px 16px"}}><Badge color={row.s==="Core"?"green":"yellow"}>{row.s}</Badge></td>
                <td style={{padding:"12px 16px",fontSize:12,color:t.textSub}}>{row.e}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{padding:"14px 20px",borderTop:`1px solid ${t.rowBorder}`,display:"flex",gap:10}}>
          <button onClick={()=>setPage("login")} style={btnP()}>Try the Platform →</button>
          <button onClick={()=>setPage("contact")} style={btnO(t)}>Contact Sales</button>
        </div>
      </Card>
    </div>
  );
}

function ContactPage({ showToast }) {
  const { t } = useTheme();
  const [name,setName]=useState(""); const [email,setEmail]=useState("");
  const [phone,setPhone]=useState(""); const [subject,setSubject]=useState("");
  const [message,setMessage]=useState("");

  const submit=()=>{
    if(!name||!email||!message){showToast("Please fill required fields","error");return;}
    setName("");setEmail("");setPhone("");setSubject("");setMessage("");
    showToast("Message sent! We'll respond within 24 hours.");
  };

  const inputStyle={width:"100%",background:t.input,color:t.text,border:`1px solid ${t.inputBorder}`,borderRadius:8,padding:"9px 12px",fontSize:13,outline:"none",boxSizing:"border-box"};
  const label=(text,required)=><div style={{fontSize:12,fontWeight:600,color:t.textSub,marginBottom:5}}>{text}{required&&<span style={{color:"#DC2626"}}> *</span>}</div>;

  const info=[
    {Icon:Icons.MapPin,color:"#2563EB",title:"Office",    lines:["123 Medical Hub, BKC","Mumbai, Maharashtra 400051"]},
    {Icon:Icons.Phone, color:"#059669",title:"Phone",     lines:["+91 98765 43210","+91 22 4567 8901"]},
    {Icon:Icons.Mail,  color:"#7C3AED",title:"Email",     lines:["hello@pharmapredict.in","support@pharmapredict.in"]},
    {Icon:Icons.Clock, color:"#D97706",title:"Hours",     lines:["Mon–Sat: 9:00 AM – 6:00 PM","Sunday: Closed"]},
  ];

  return (
    <div>
      <Card style={{padding:28,marginBottom:20,background:`linear-gradient(135deg,${t.card},${t.navActive})`}}>
        <div style={{fontSize:11,fontWeight:700,letterSpacing:2,textTransform:"uppercase",color:"#2563EB",marginBottom:10}}>Contact Us</div>
        <h1 style={{fontSize:26,fontWeight:900,color:t.text,margin:"0 0 10px",letterSpacing:-.5}}>Get in Touch</h1>
        <p style={{fontSize:14,color:t.textSub,lineHeight:1.75,margin:0}}>Want a demo, have a question, or need support? We're here to help — reach us any time.</p>
      </Card>

      <div style={{display:"grid",gridTemplateColumns:"1.2fr 1fr",gap:16}}>
        <Card style={{padding:24}}>
          <div style={{fontWeight:700,fontSize:15,color:t.text,marginBottom:20}}>Send Us a Message</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"0 14px"}}>
            <div style={{marginBottom:14}}>{label("Full Name",true)}<input value={name} onChange={e=>setName(e.target.value)} placeholder="Dr. Your Name" style={inputStyle}/></div>
            <div style={{marginBottom:14}}>{label("Email",true)}<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com" style={inputStyle}/></div>
          </div>
          <div style={{marginBottom:14}}>{label("Phone")}<input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="+91 98765 43210" style={inputStyle}/></div>
          <div style={{marginBottom:14}}>{label("Subject")}<input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="How can we help?" style={inputStyle}/></div>
          <div style={{marginBottom:20}}>
            {label("Message",true)}
            <textarea value={message} onChange={e=>setMessage(e.target.value)} rows={5} placeholder="Tell us about your pharmacy needs..."
              style={{...inputStyle,resize:"vertical",fontFamily:"inherit"}}/>
          </div>
          <button onClick={submit} style={{...btnP(),width:"100%",justifyContent:"center",padding:"11px"}}>
            Send Message <Icons.ArrowRight size={14}/>
          </button>
        </Card>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          {info.map((row,i)=>(
            <Card key={i} style={{padding:18,display:"flex",gap:14,alignItems:"flex-start"}}>
              <div style={{width:38,height:38,borderRadius:9,background:`${row.color}18`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                <row.Icon size={17} color={row.color}/>
              </div>
              <div>
                <div style={{fontWeight:700,fontSize:13,color:t.text,marginBottom:4}}>{row.title}</div>
                {row.lines.map((l,j)=><div key={j} style={{fontSize:12,color:t.textSub}}>{l}</div>)}
              </div>
            </Card>
          ))}
          <Card style={{flex:1,padding:20,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:100}}>
            <Icons.MapPin size={28} color="#2563EB" style={{marginBottom:8}}/>
            <div style={{fontSize:13,fontWeight:600,color:t.textSub}}>Google Maps Integration</div>
            <div style={{fontSize:11,color:t.textMuted,marginTop:4}}>Mumbai, Maharashtra, India</div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function LoginPage({ showToast, setPage }) {
  const { t } = useTheme();
  const [email,setEmail]=useState(""); const [pwd,setPwd]=useState("");
  const [name,setName]=useState(""); const [role,setRole]=useState("Lead Pharmacist");
  const [isNew,setIsNew]=useState(false); const [loading,setLoading]=useState(false);

  const DEMO=[
    {email:"admin@pharmapredict.in", password:"admin123", name:"Dr. Aris Thorne", role:"Chief Pharmacist"},
    {email:"doctor@pharmapredict.in",password:"doctor123",name:"Dr. Sarah Chen",  role:"Senior Pharmacist"},
  ];

  const inputStyle={width:"100%",background:t.input,color:t.text,border:`1px solid ${t.inputBorder}`,borderRadius:8,padding:"10px 12px",fontSize:13,outline:"none",boxSizing:"border-box"};

  const submit=()=>{
    if(!email||!pwd){showToast("Please fill all fields","error");return;}
    setLoading(true);
    setTimeout(()=>{
      setLoading(false);
      if(isNew){
        if(!name){showToast("Name is required","error");return;}
        if(pwd.length<6){showToast("Password must be at least 6 characters","error");return;}
        showToast(`Account created! Welcome, ${name}. Please sign in.`);
        setIsNew(false);setEmail("");setPwd("");setName("");
      } else {
        const found=DEMO.find(a=>a.email.toLowerCase()===email.toLowerCase()&&a.password===pwd);
        if(!found){showToast("Invalid email or password","error");return;}
        showToast(`Welcome back, ${found.name}! 🎉`);
        setEmail("");setPwd("");
        setTimeout(()=>setPage("home"),1000);
      }
    },700);
  };

  return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",minHeight:"calc(100vh - 62px)",padding:24}}>
      <div style={{width:"100%",maxWidth:420}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{width:54,height:54,borderRadius:16,background:"linear-gradient(135deg,#2563EB,#7C3AED)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 14px",boxShadow:"0 8px 28px rgba(37,99,235,.3)"}}>
            <Icons.Pill size={26} color="#fff"/>
          </div>
          <div style={{fontSize:20,fontWeight:900,color:"#2563EB",letterSpacing:-.4}}>PharmaPredict</div>
          <div style={{fontSize:11,color:t.textMuted,marginTop:3}}>Precision Inventory Management</div>
        </div>

        <Card style={{padding:28}}>
          <h2 style={{fontSize:18,fontWeight:800,color:t.text,margin:"0 0 4px"}}>{isNew?"Create Account":"Welcome Back"}</h2>
          <p style={{fontSize:13,color:t.textSub,margin:"0 0 22px"}}>{isNew?"Register your pharmacist account":"Sign in to your PharmaPredict account"}</p>

          {isNew&&(
            <>
              <div style={{marginBottom:14}}>
                <div style={{fontSize:12,fontWeight:600,color:t.textSub,marginBottom:5}}>Full Name <span style={{color:"#DC2626"}}>*</span></div>
                <input value={name} onChange={e=>setName(e.target.value)} placeholder="Dr. Your Name" style={inputStyle}/>
              </div>
              <div style={{marginBottom:14}}>
                <div style={{fontSize:12,fontWeight:600,color:t.textSub,marginBottom:5}}>Role</div>
                <select value={role} onChange={e=>setRole(e.target.value)} style={{...inputStyle}}>
                  <option>Lead Pharmacist</option><option>Chief Pharmacist</option>
                  <option>Senior Pharmacist</option><option>Inventory Manager</option><option>Data Analyst</option>
                </select>
              </div>
            </>
          )}

          <div style={{marginBottom:14}}>
            <div style={{fontSize:12,fontWeight:600,color:t.textSub,marginBottom:5}}>Email Address <span style={{color:"#DC2626"}}>*</span></div>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@email.com" onKeyDown={e=>e.key==="Enter"&&submit()} style={inputStyle}/>
          </div>
          <div style={{marginBottom:22}}>
            <div style={{fontSize:12,fontWeight:600,color:t.textSub,marginBottom:5}}>Password <span style={{color:"#DC2626"}}>*</span></div>
            <input type="password" value={pwd} onChange={e=>setPwd(e.target.value)} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&submit()} style={inputStyle}/>
          </div>

          <button onClick={submit} disabled={loading} style={{...btnP(),width:"100%",justifyContent:"center",padding:"12px",fontSize:14,borderRadius:9,opacity:loading?.7:1}}>
            {loading?"Please wait...":(isNew?"Create Account →":"Sign In →")}
          </button>

          <div style={{textAlign:"center",marginTop:16,fontSize:13,color:t.textSub}}>
            {isNew?"Already registered? ":"New here? "}
            <button onClick={()=>{setIsNew(n=>!n);setEmail("");setPwd("");setName("");}} style={{background:"none",border:"none",color:"#2563EB",fontWeight:700,cursor:"pointer",fontSize:13}}>
              {isNew?"Sign In":"Create Account"}
            </button>
          </div>

          {!isNew&&(
            <div style={{marginTop:18,padding:14,background:t.bg,borderRadius:9,border:`1px solid ${t.cardBorder}`}}>
              <div style={{fontSize:11,fontWeight:700,color:t.textSub,marginBottom:8}}>Demo Credentials</div>
              {DEMO.map((d,i)=>(
                <div key={i} style={{cursor:"pointer",padding:"6px 10px",borderRadius:6,background:t.card,border:`1px solid ${t.cardBorder}`,marginBottom:i===0?8:0}}
                  onClick={()=>{setEmail(d.email);setPwd(d.password);}}>
                  <div style={{fontSize:11,fontWeight:700,color:t.text}}>{d.name} — {d.role}</div>
                  <div style={{fontSize:10,color:t.textMuted,marginTop:2}}>📧 {d.email} &nbsp;·&nbsp; 🔑 {d.password}</div>
                </div>
              ))}
              <div style={{fontSize:10,color:t.textMuted,marginTop:8}}>Click a card to auto-fill credentials</div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function NotFoundPage({ setPage }) {
  const { t } = useTheme();
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"70vh",textAlign:"center",padding:40}}>
      <div style={{fontSize:100,fontWeight:900,lineHeight:1,marginBottom:16,background:"linear-gradient(135deg,#2563EB,#7C3AED)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",backgroundClip:"text"}}>404</div>
      <h1 style={{fontSize:26,fontWeight:800,color:t.text,marginBottom:10}}>Page Not Found</h1>
      <p style={{fontSize:14,color:t.textSub,maxWidth:360,lineHeight:1.75,marginBottom:28}}>The page you're looking for doesn't exist or has been moved.</p>
      <div style={{display:"flex",gap:10,flexWrap:"wrap",justifyContent:"center"}}>
        <button onClick={()=>setPage("home")} style={btnP()}>← Go Home</button>
        <button onClick={()=>setPage("contact")} style={btnO(t)}>Contact Us</button>
      </div>
    </div>
  );
}

export { HomePage, AboutPage, FeaturesPage, ContactPage, LoginPage, NotFoundPage };
