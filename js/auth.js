function showFeedback(feedbackId, message, type) {
  const feedback = document.getElementById(feedbackId);
  if (!feedback) {
    return;
  }

  feedback.textContent = message;
  feedback.classList.remove("is-success", "is-error");
  feedback.classList.add(type === "success" ? "is-success" : "is-error");
}

function setupSignupForm() {
  const signupEmail = document.getElementById("signup-email");
  const form = signupEmail?.closest("form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!window.UsersDB || typeof window.UsersDB.addUser !== "function") {
      showFeedback(
        "signup-feedback",
        "Signup service is unavailable.",
        "error",
      );
      return;
    }

    const fullName = String(form.name?.value || "").trim();
    const email = String(form.email?.value || "")
      .trim()
      .toLowerCase();
    const password = String(form.password?.value || "").trim();

    if (!fullName || !email || !password) {
      showFeedback("signup-feedback", "Please fill in all fields.", "error");
      return;
    }

    const createdUser = window.UsersDB.addUser({
      fullName,
      email,
      password,
      role: "candidate",
      phone: "",
      location: "",
    });

    if (!createdUser) {
      showFeedback(
        "signup-feedback",
        "This email is already registered.",
        "error",
      );
      return;
    }

    form.reset();
    showFeedback("signup-feedback", "Account created successfully.", "success");
  });
}

function setupLoginForm() {
  const loginEmail = document.getElementById("login-email");
  const form = loginEmail?.closest("form");
  if (!form) {
    return;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!window.UsersDB || typeof window.UsersDB.getUsersList !== "function") {
      showFeedback("login-feedback", "Login service is unavailable.", "error");
      return;
    }

    const email = String(form.email?.value || "")
      .trim()
      .toLowerCase();
    const password = String(form.password?.value || "").trim();

    if (!email || !password) {
      showFeedback(
        "login-feedback",
        "Please enter email and password.",
        "error",
      );
      return;
    }

    const users = window.UsersDB.getUsersList();
    const matchedUser = users.find(
      (user) => user.email === email && user.password === password,
    );

    if (!matchedUser) {
      showFeedback("login-feedback", "Invalid email or password.", "error");
      return;
    }

    localStorage.setItem(
      "jobPortalCurrentUser",
      JSON.stringify({
        id: matchedUser.id,
        fullName: matchedUser.fullName,
        email: matchedUser.email,
        role: matchedUser.role,
      }),
    );

    showFeedback(
      "login-feedback",
      "Login successful. Redirecting...",
      "success",
    );
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 700);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupSignupForm();
  setupLoginForm();
});

