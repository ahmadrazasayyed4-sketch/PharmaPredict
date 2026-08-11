import React, { useState, useEffect } from "react";
import { ThemeCtx, useTheme, LIGHT, DARK, Toast, Sidebar, Topbar } from "./components";
import { HomePage, AboutPage, FeaturesPage, ContactPage, LoginPage, NotFoundPage } from "./pages";

export default function AppMain(){
  const [page,      setPage]      = useState("home");
  const [dark,      setDark]      = useState(()=>{try{return localStorage.getItem("pp_dark")==="1";}catch{return false;}});
  const [collapsed, setCollapsed] = useState(false);
  const [toast,     setToast]     = useState(null);

  useEffect(()=>{try{localStorage.setItem("pp_dark",dark?"1":"0");}catch{}}, [dark]);

  const showToast=(msg,type="success")=>setToast({msg,type,key:Date.now()});
  const t=dark?DARK:LIGHT;

  const VALID=["home","about","features","contact","login"];
  const pageMap={
    home:     <HomePage    setPage={setPage}/> ,
    about:    <AboutPage   setPage={setPage}/> ,
    features: <FeaturesPage setPage={setPage}/> ,
    contact:  <ContactPage  showToast={showToast}/> ,
    login:    <LoginPage    showToast={showToast} setPage={setPage}/> ,
  };

  return (
    <ThemeCtx.Provider value={{dark,t}}>
      <div style={{display:"flex",height:"100vh",overflow:"hidden",fontFamily:"'Inter',-apple-system,BlinkMacSystemFont,sans-serif",background:t.bg,color:t.text,transition:"background .3s,color .3s"}}>
        <Sidebar page={page} setPage={setPage} collapsed={collapsed} setCollapsed={setCollapsed}/>
        <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden",minWidth:0}}>
          <Topbar dark={dark} setDark={setDark} page={page} setPage={setPage}/>
          <div style={{flex:1,overflow:"auto",padding:"22px 26px"}}>
            {VALID.includes(page)?pageMap[page]:<NotFoundPage setPage={setPage}/>}
          </div>
        </div>
        {toast&&<Toast key={toast.key} msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}      
      </div>
    </ThemeCtx.Provider>
  );
}
