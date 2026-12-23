(function () {
  const API_BASE = window.GoldenPlateApiBase || "http://localhost:4000/api";
  const TOKEN_KEY = "goldenPlateCustomerToken";
  const PROFILE_KEY = "goldenPlateCustomerProfile";
  const ADMIN_TOKEN_KEY = "goldenPlateAdminToken";
  const form = document.querySelector("[data-auth-form]");
  const message = document.querySelector("[data-auth-message]");
  const registerLink = document.querySelector("[data-register-link]");
  const loginLink = document.querySelector("[data-login-link]");

  if (!form) return;

  const params = new URLSearchParams(window.location.search);
  const fallbackRedirect = "../Checkout/Checkout.html";
  const redirectTarget = params.get("redirect") || sessionStorage.getItem("goldenPlateCheckoutRedirect") || fallbackRedirect;

  function withRedirect(path) {
    return `${path}?redirect=${encodeURIComponent(redirectTarget)}`;
  }

  if (registerLink) registerLink.href = withRedirect("Register.html");
  if (loginLink) loginLink.href = withRedirect("Login.html");

  function showMessage(text) {
    message.textContent = text;
    message.hidden = false;
  }

  async function submitAuth(path, body) {
    const response = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Authentication failed");
    }

    return data;
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    message.hidden = true;
    const submitButton = form.querySelector("button[type='submit']");
    const defaultButtonText = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.classList.add("is-loading");
    submitButton.textContent = form.dataset.authForm === "register" ? "Creating account..." : "Logging in...";

    const formData = new FormData(form);
    const mode = form.dataset.authForm;
    const payload = Object.fromEntries(formData.entries());

    try {
      const data = await submitAuth(mode === "register" ? "/auth/register" : "/auth/customer-login", payload);
      if (data.role === "admin" || data.admin) {
        sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(PROFILE_KEY);
        sessionStorage.removeItem("goldenPlateCheckoutRedirect");
        window.location.href = "../Admin/Admin.html";
        return;
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      localStorage.setItem(PROFILE_KEY, JSON.stringify(data.user));
      sessionStorage.removeItem("goldenPlateCheckoutRedirect");
      window.location.href = redirectTarget;
    } catch (error) {
      showMessage(error.message);
      submitButton.disabled = false;
      submitButton.classList.remove("is-loading");
      submitButton.textContent = defaultButtonText;
    }
  });
})();
