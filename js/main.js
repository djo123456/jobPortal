const CURRENT_USER_KEY = "jobPortalCurrentUser";
const CONTACT_RECEIVER_EMAIL = "josefdjo03@gmail.com";

function setPostJobFeedback(feedbackElement, message, type) {
  if (!feedbackElement) {
    return;
  }
  feedbackElement.textContent = message;
  feedbackElement.className = `form-msg ${type}`;
}

function getInputValue(id) {
  return String(document.getElementById(id)?.value || "").trim();
}

function openMailDraft(subject, lines) {
  const body = lines.join("\n");
  const mailtoUrl = `mailto:${CONTACT_RECEIVER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailtoUrl;
}

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");
  } catch {
    return null;
  }
}

function setupDashboardPage() {
  if (!window.location.pathname.endsWith("dashboard.html")) {
    return;
  }

  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  const nameTarget = document.getElementById("dashboard-name");
  const emailTarget = document.getElementById("dashboard-email");
  const roleTarget = document.getElementById("dashboard-role");
  const userName = document.getElementById("current-user-name");

  if (nameTarget) {
    nameTarget.textContent = user.fullName || "-";
  }
  if (emailTarget) {
    emailTarget.textContent = user.email || "-";
  }
  if (roleTarget) {
    roleTarget.textContent = user.role || "-";
  }
  if (userName) {
    userName.textContent = user.fullName || "User";
  }
}

function setupLogout() {
  const logoutButton = document.getElementById("logout-btn");
  if (!logoutButton) {
    return;
  }

  logoutButton.addEventListener("click", () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.href = "login.html";
  });
}

function setupPostJobForm() {
  const form = document.querySelector(".job-form");
  if (!form) {
    return;
  }

  const feedback = document.getElementById("post-job-feedback");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!window.AppData || typeof window.AppData.addPostedJob !== "function") {
      setPostJobFeedback(feedback, "Unable to publish job right now.", "error");
      return;
    }

    const title = getInputValue("job-title");
    const company = getInputValue("job-company");
    const location = getInputValue("job-location");
    const jobType = getInputValue("job-type");
    const salary = getInputValue("job-salary");
    const description = getInputValue("job-description");

    if (
      !title ||
      !company ||
      !location ||
      !jobType ||
      !salary ||
      !description
    ) {
      setPostJobFeedback(feedback, "Please complete all fields.", "error");
      return;
    }

    window.AppData.addPostedJob({
      id: `local_${Date.now()}`,
      title,
      company_name: company,
      candidate_required_location: location,
      job_type: jobType,
      description,
      salary,
      url: "jobDetails.html",
      isLocal: true,
    });

    form.reset();
    setPostJobFeedback(
      feedback,
      "Job published successfully. Redirecting to jobs...",
      "success",
    );

    setTimeout(() => {
      window.location.href = "jobs.html";
    }, 700);
  });
}

function setupApplicationForm() {
  const form = document.getElementById("application-form");
  if (!form) {
    return;
  }

  const feedback = document.getElementById("application-feedback");
  const currentUser = getCurrentUser();

  const nameInput = document.getElementById("application-name");
  const emailInput = document.getElementById("application-email");

  if (currentUser) {
    if (nameInput && !nameInput.value) {
      nameInput.value = currentUser.fullName || "";
    }
    if (emailInput && !emailInput.value) {
      emailInput.value = currentUser.email || "";
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fullName = getInputValue("application-name");
    const email = getInputValue("application-email");
    const phone = getInputValue("application-phone");
    const resume = getInputValue("application-resume");
    const message = getInputValue("application-message");
    const selectedJobTitle =
      getInputValue("application-job-title") ||
      document.body?.dataset?.jobTitle ||
      "Selected Job";

    if (!fullName || !email || !phone || !resume || !message) {
      setPostJobFeedback(feedback, "Please complete all fields.", "error");
      return;
    }

    const applicationsKey = "jobPortalApplications";
    const existingApplications = JSON.parse(
      localStorage.getItem(applicationsKey) || "[]",
    );
    const applications = Array.isArray(existingApplications)
      ? existingApplications
      : [];

    applications.unshift({
      id: `app_${Date.now()}`,
      jobTitle: selectedJobTitle,
      fullName,
      email,
      phone,
      resume,
      message,
      createdAt: new Date().toISOString(),
    });

    localStorage.setItem(applicationsKey, JSON.stringify(applications));

    openMailDraft(`New Job Application - ${selectedJobTitle}`, [
      "A new application has been submitted:",
      "",
      `Job Title: ${selectedJobTitle}`,
      `Name: ${fullName}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Resume: ${resume}`,
      "",
      "Cover Letter:",
      message,
    ]);

    form.reset();

    if (currentUser) {
      if (nameInput) {
        nameInput.value = currentUser.fullName || "";
      }
      if (emailInput) {
        emailInput.value = currentUser.email || "";
      }
    }

    setPostJobFeedback(
      feedback,
      "Application submitted successfully.",
      "success",
    );
  });
}

function setupContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) {
    return;
  }

  const feedback = document.getElementById("contact-feedback");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fullName = getInputValue("contact-name");
    const email = getInputValue("contact-email");
    const message = getInputValue("contact-message");

    if (!fullName || !email || !message) {
      setPostJobFeedback(feedback, "Please complete all fields.", "error");
      return;
    }

    openMailDraft("New Contact Message", [
      "A new contact message has been submitted:",
      "",
      `Name: ${fullName}`,
      `Email: ${email}`,
      "",
      "Message:",
      message,
    ]);

    setPostJobFeedback(feedback, "Mail draft opened successfully.", "success");
    form.reset();
  });
}

document.addEventListener("DOMContentLoaded", () => {
  setupDashboardPage();
  setupLogout();
  setupPostJobForm();
  setupApplicationForm();
  setupContactForm();
});

