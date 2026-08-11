import React, { useState, createContext, useContext, useEffect } from "react";
import * as Icons from "./icons";

// Theme context and palettes
const ThemeCtx = createContext();
const useTheme = () => useContext(ThemeCtx);

const LIGHT = {
  bg:"#F0F4F8", sidebar:"#FFFFFF", sidebarBorder:"#E2E8F0",
  card:"#FFFFFF", cardBorder:"#E2E8F0", cardHover:"#F8FAFC",
  thead:"#F8FAFC", rowBorder:"#F1F5F9",
  text:"#0F172A", textSub:"#64748B", textMuted:"#94A3B8", textBody:"#475569",
  input:"#FFFFFF", inputBorder:"#CBD5E1",
  navActive:"#EFF6FF", navActiveText:"#2563EB", navText:"#475569",
  sidebarDivider:"#F1F5F9", avatarBg:"#DBEAFE", avatarText:"#1D4ED8",
  chart:"#2563EB", chartGrid:"#E2E8F0",
  topbar:"#FFFFFF", topbarBorder:"#E2E8F0",
  badge:{ red:{bg:"#FEE2E2",text:"#DC2626",border:"#FECACA"}, yellow:{bg:"#FEF3C7",text:"#B45309",border:"#FDE68A"}, green:{bg:"#DCFCE7",text:"#15803D",border:"#BBF7D0"}, blue:{bg:"#DBEAFE",text:"#1D4ED8",border:"#BFDBFE"}, purple:{bg:"#EDE9FE",text:"#6D28D9",border:"#DDD6FE"} }
};
const DARK = {
  bg:"#0B1120", sidebar:"#111827", sidebarBorder:"#1F2937",
  card:"#1A2336", cardBorder:"#263045", cardHover:"#1F2D42",
  thead:"#111827", rowBorder:"#1F2937",
  text:"#F1F5F9", textSub:"#94A3B8", textMuted:"#64748B", textBody:"#CBD5E1",
  input:"#0F172A", inputBorder:"#263045",
  navActive:"#1E3A5F", navActiveText:"#60A5FA", navText:"#94A3B8",
  sidebarDivider:"#1F2937", avatarBg:"#1E3A5F", avatarText:"#60A5FA",
  chart:"#3B82F6", chartGrid:"#1F2937",
  topbar:"#111827", topbarBorder:"#1F2937",
  badge:{ red:{bg:"#450A0A",text:"#FCA5A5",border:"#7F1D1D"}, yellow:{bg:"#451A03",text:"#FCD34D",border:"#78350F"}, green:{bg:"#052E16",text:"#86EFAC",border:"#14532D"}, blue:{bg:"#0C1A3A",text:"#93C5FD",border:"#1E3A5F"}, purple:{bg:"#1E1B4B",text:"#C4B5FD",border:"#312E81"} }
};

// Helpers
const btnP = (bg="#2563EB",c="#fff") => ({
  background:bg,color:c,border:"none",borderRadius:8,
  padding:"9px 18px",fontWeight:600,fontSize:13,cursor:"pointer",
  display:"inline-flex",alignItems:"center",gap:6,
});
const btnO = (t) => ({
  background:"transparent",color:t.textBody,
  border:`1px solid ${t.cardBorder}`,borderRadius:8,
  padding:"8px 14px",fontWeight:500,fontSize:13,cursor:"pointer",
  display:"inline-flex",alignItems:"center",gap:6,
});

function Badge({ color="blue", children }) {
  const { t } = useTheme();
  const c = t.badge[color]||t.badge.blue;
  return <span style={{background:c.bg,color:c.text,border:`1px solid ${c.border}`,padding:"3px 9px",borderRadius:20,fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:.5,whiteSpace:"nowrap"}}>{children}</span>;
}

function Card({ children, style={} }) {
  const { t } = useTheme();
  return <div style={{background:t.card,border:`1px solid ${t.cardBorder}`,borderRadius:12,boxShadow:"0 1px 4px rgba(0,0,0,.06)",...style}}>{children}</div>;
}

function Toast({ msg, type="success", onClose }) {
  const col={success:"#059669",error:"#DC2626",info:"#2563EB"};
  useEffect(()=>{const id=setTimeout(onClose,3500);return()=>clearTimeout(id);},[]);
  return (
    <div style={{position:"fixed",bottom:24,right:24,zIndex:9999,background:col[type],color:"#fff",padding:"12px 20px",borderRadius:10,fontSize:13,fontWeight:600,boxShadow:"0 4px 24px rgba(0,0,0,.25)",display:"flex",alignItems:"center",gap:10}}>
      {type==="success"?<Icons.CheckCircle size={16}/>:<Icons.AlertTriangle size={16}/>}
      {msg}
      <button onClick={onClose} style={{background:"none",border:"none",color:"#fff",cursor:"pointer",display:"flex"}}><Icons.X size={14}/></button>
    </div>
  );
}

// Sidebar component
const NAV = [
  {id:"home",     label:"Home",     Icon:Icons.Home},
  {id:"about",    label:"About",    Icon:Icons.Info},
  {id:"features", label:"Features", Icon:Icons.Zap},
  {id:"contact",  label:"Contact",  Icon:Icons.Mail},
  {id:"login",    label:"Sign In",  Icon:Icons.LogIn},
];

function Sidebar({ page, setPage, collapsed, setCollapsed }) {
  const { t } = useTheme();
  const W = collapsed ? 62 : 220;
  return (
    <div style={{width:W,minWidth:W,background:t.sidebar,borderRight:`1px solid ${t.sidebarBorder}`,display:"flex",flexDirection:"column",transition:"width .22s",overflow:"hidden",flexShrink:0}}>
      <div style={{padding:"16px 14px",borderBottom:`1px solid ${t.sidebarDivider}`,display:"flex",alignItems:"center",justifyContent:collapsed?"center":"space-between",minHeight:62}}>
        {!collapsed && (
          <div style={{display:"flex",alignItems:"center",gap:9}}>
            <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#2563EB,#7C3AED)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <Icons.Pill size={15} color="#fff"/>
            </div>
            <div>
              <div style={{fontWeight:900,fontSize:14,color:"#2563EB",letterSpacing:-.3}}>PharmaPredict</div>
              <div style={{fontSize:9,color:t.textMuted,marginTop:1}}>Precision Inventory</div>
            </div>
          </div>
        )}
        <button onClick={()=>setCollapsed(c=>!c)} style={{background:"none",border:"none",cursor:"pointer",color:t.textMuted,display:"flex",padding:4,borderRadius:6,flexShrink:0}}>
          {collapsed?<Icons.ChevronRight size={15}/>:<Icons.ChevronLeft size={15}/>}        
        </button>
      </div>

      <nav style={{flex:1,padding:"10px 6px"}}>
        {NAV.map(({id,label,Icon})=>{
          const active=page===id;
          return (
            <button key={id} onClick={()=>setPage(id)} style={{
              display:"flex",alignItems:"center",gap:9,width:"100%",
              padding:collapsed?"10px 0":"10px 11px",
              justifyContent:collapsed?"center":"flex-start",
              borderRadius:8,border:"none",cursor:"pointer",fontSize:13,
              fontWeight:active?700:500,
              background:active?t.navActive:"transparent",
              color:active?t.navActiveText:t.navText,
              marginBottom:2,transition:"background .15s",
            }}>
              <Icon size={17} strokeWidth={active?2.2:1.8}/>
              {!collapsed&&<span>{label}</span>}
            </button>
          );
        })}
      </nav>

      {!collapsed && (
        <div style={{padding:"12px 14px",borderTop:`1px solid ${t.sidebarDivider}`}}>
          <div style={{background:t.navActive,borderRadius:10,padding:12,marginBottom:10}}>
            <div style={{fontSize:10,color:t.navActiveText,fontWeight:700,marginBottom:6}}>PLATFORM STATS</div>
            {[{l:"Pharmacies",v:"500+"},{l:"SKUs Managed",v:"2,431+"},{l:"Forecast Accuracy",v:"98.4%"}].map(({l,v})=>(
              <div key={l} style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:11,color:t.textSub}}>{l}</span>
                <span style={{fontSize:11,fontWeight:700,color:t.navActiveText}}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 0"}}>
            <div style={{width:30,height:30,borderRadius:8,background:t.avatarBg,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:800,color:t.avatarText,fontSize:11,flexShrink:0}}>PP</div>
            <div>
              <div style={{fontSize:11,fontWeight:700,color:t.text}}>PharmaPredict</div>
              <div style={{fontSize:9,color:t.textMuted}}>v1.0 · MERN Stack</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Topbar({ dark, setDark, page, setPage }) {
  const { t } = useTheme();
  const titles = {home:"Home",about:"About PharmaPredict",features:"Features",contact:"Contact Us",login:"Sign In"};
  const [q,setQ] = useState("");
  return (
    <div style={{background:t.topbar,borderBottom:`1px solid ${t.topbarBorder}`,padding:"11px 24px",display:"flex",alignItems:"center",gap:14,flexShrink:0}}>
      <div>
        <div style={{fontWeight:800,fontSize:16,color:t.text}}>{titles[page]||"PharmaPredict"}</div>
        <div style={{fontSize:11,color:t.textMuted,marginTop:1}}>AI-Powered Pharmacy Inventory Management System</div>
      </div>
      <div style={{position:"relative",flex:1,maxWidth:380,marginLeft:16}}>
        <Icons.Search size={13} style={{position:"absolute",left:10,top:"50%",transform:"translateY(-50%)",color:t.textMuted}}/>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search pages, features..."
          style={{width:"100%",background:t.input,color:t.text,border:`1px solid ${t.inputBorder}`,borderRadius:8,padding:"8px 12px 8px 32px",fontSize:12,outline:"none"}}/>
      </div>
      <div style={{display:"flex",alignItems:"center",gap:8,marginLeft:"auto"}}>
        <button style={{position:"relative",background:"none",border:"none",cursor:"pointer",color:t.textSub,display:"flex",padding:6,borderRadius:8}}>
          <Icons.Bell size={17}/>
          <span style={{position:"absolute",top:5,right:5,width:6,height:6,borderRadius:"50%",background:"#DC2626"}}/>
        </button>
        <button onClick={()=>setDark(d=>!d)} style={{background:dark?"#1F2937":"#F1F5F9",border:"none",borderRadius:8,width:34,height:34,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
          {dark?<Icons.Sun size={14} color="#FBBF24"/>:<Icons.Moon size={14} color="#475569"/>}
        </button>
        <button onClick={()=>setPage("login")} style={{...btnP(),padding:"7px 16px",fontSize:12}}>
          <Icons.LogIn size={13}/>Get Started
        </button>
      </div>
    </div>
  );
}

export { ThemeCtx, useTheme, LIGHT, DARK, btnP, btnO, Badge, Card, Toast, Sidebar, Topbar };
