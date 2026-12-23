const API_BASE = window.GoldenPlateApiBase || "http://localhost:4000/api";
const TOKEN_KEY = "goldenPlateAdminToken";
const loginForm = document.querySelector("[data-admin-login]");
const errorNode = document.querySelector("[data-login-error]");
const passwordHelpButton = document.querySelector("[data-password-help]");
const passwordHelpText = document.querySelector("[data-password-help-text]");

passwordHelpButton?.addEventListener("click", () => {
  passwordHelpText.hidden = !passwordHelpText.hidden;
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorNode.hidden = true;
  passwordHelpText.hidden = true;

  const formData = new FormData(loginForm);

  try {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("identifier"),
        username: formData.get("identifier"),
        password: formData.get("password")
      })
    });

    if (!response.ok) {
      throw new Error("Invalid credentials");
    }

    const data = await response.json();
    sessionStorage.setItem(TOKEN_KEY, data.token);
    window.location.href = "Admin.html";
  } catch (error) {
    errorNode.hidden = false;
  }
});
