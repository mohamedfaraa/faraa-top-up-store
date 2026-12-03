(() => {
 const c=window.FARAA_CONFIG||{},db=window.supabase?.createClient(c.SUPABASE_URL,c.SUPABASE_ANON_KEY);
 const login=document.getElementById("loginForm"),signup=document.getElementById("signupForm"),msg=document.getElementById("authMsg");
 const show=(form)=>{login.hidden=form!=="login";signup.hidden=form!=="signup";document.getElementById("showLogin").classList.toggle("active",form==="login");document.getElementById("showSignup").classList.toggle("active",form==="signup");msg.textContent="";};
 document.getElementById("showLogin").onclick=()=>show("login");document.getElementById("showSignup").onclick=()=>show("signup");
 if(!db){msg.textContent="Please configure Supabase in config.js.";return;}
 db.auth.getSession().then(({data})=>{if(data.session)location.href="dashboard.html";});
 login.onsubmit=async e=>{e.preventDefault();msg.textContent="Signing in…";const {error}=await db.auth.signInWithPassword({email:loginEmail.value.trim(),password:loginPassword.value});if(error){msg.textContent=error.message;return;}location.href="dashboard.html";};
 signup.onsubmit=async e=>{e.preventDefault();msg.textContent="Creating account…";const {data,error}=await db.auth.signUp({email:signupEmail.value.trim(),password:signupPassword.value});if(error){msg.textContent=error.message;return;}msg.textContent=data.session?"Account created.":"Check your email to confirm your account, then log in.";};
 document.getElementById("forgotBtn").onclick=async()=>{const email=loginEmail.value.trim();if(!email){msg.textContent="Enter your email first.";return;}const {error}=await db.auth.resetPasswordForEmail(email,{redirectTo:location.origin+location.pathname.replace("login.html","reset-password.html")});msg.textContent=error?error.message:"Password reset email sent. Check your inbox.";};
})();