
import { supabase } from "./Supabase.js";

// admin protectin stuff
export async function requireAdminAuth() {
  const { data } = await supabase.auth.getSession();

  if (!data.session) {
    
    window.location.href = "login.html";
  }
}

// login stuff
export async function handleLoginForm() {
  const form = document.getElementById("login-form");
  const msg = document.getElementById("login-message");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();

    msg.textContent = "Signing in...";

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      msg.textContent = " Login failed: " + error.message;
    } else {
      msg.textContent = " Logged in!";
      window.location.href = "admin.html";
    }
  });
}

// Logout
export async function handleLogout() {
  await supabase.auth.signOut();
  window.location.href = "login.html";
}
