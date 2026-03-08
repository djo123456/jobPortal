const JOBS_API_URL = "https://remotive.com/api/remote-jobs";
const JOBS_CACHE_KEY = "jobPortalJobsCache";

function stripHtml(value) {
  const parser = new DOMParser();
  const parsed = parser.parseFromString(String(value || ""), "text/html");
  return (parsed.body.textContent || "").trim();
}

function getSearchParams() {
  const params = new URLSearchParams(window.location.search);
  return {
    source: params.get("source") || "",
    id: params.get("id") || "",
  };
}

function getLocalJobs() {
  if (!window.AppData || typeof window.AppData.getPostedJobs !== "function") {
    return [];
  }
  return window.AppData.getPostedJobs();
}

function getCachedJobs() {
  try {
    const raw = localStorage.getItem(JOBS_CACHE_KEY) || "[]";
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function findJobInList(jobs, id) {
  return jobs.find((job) => String(job.id || "") === String(id || "")) || null;
}

async function findApiJobById(jobId) {
  const fromCache = findJobInList(getCachedJobs(), jobId);
  if (fromCache) {
    return fromCache;
  }

  const response = await fetch(JOBS_API_URL);
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  const data = await response.json();
  const apiJobs = Array.isArray(data.jobs) ? data.jobs : [];

  try {
    localStorage.setItem(JOBS_CACHE_KEY, JSON.stringify(apiJobs));
  } catch {
    // Ignore quota and serialization issues.
  }

  return findJobInList(apiJobs, jobId);
}

function setText(id, value) {
  const target = document.getElementById(id);
  if (!target) {
    return;
  }
  target.textContent = value;
}

function showError(message) {
  const errorElement = document.getElementById("job-details-error");
  if (!errorElement) {
    return;
  }

  errorElement.style.display = "block";
  errorElement.textContent = message;
}

function updatePage(job) {
  const title = job.title || "Untitled Job";
  const company = job.company_name || "Unknown Company";
  const location = job.candidate_required_location || "Remote";
  const jobType = job.job_type || "N/A";
  const salary = job.salary && String(job.salary).trim() ? String(job.salary).trim() : "Not specified";
  const description = stripHtml(job.description || "No description provided.");

  setText("job-details-title", title);
  setText("job-details-summary", `${company} • ${location}`);
  setText("job-position", title);
  setText("job-company", company);
  setText("job-location", location);
  setText("job-type", jobType);
  setText("job-salary", salary);
  setText("job-description", description);

  document.body.dataset.jobTitle = title;

  const hiddenTitleInput = document.getElementById("application-job-title");
  if (hiddenTitleInput) {
    hiddenTitleInput.value = title;
  }
}

async function setupJobDetailsPage() {
  if (!window.location.pathname.endsWith("jobDetails.html")) {
    return;
  }

  const { source, id } = getSearchParams();
  if (!id) {
    showError("No job was selected. Go back to the jobs page and open a role.");
    setText("job-details-summary", "Missing job id.");
    return;
  }

  try {
    let selectedJob = null;

    if (source === "local") {
      selectedJob = findJobInList(getLocalJobs(), id);
    } else {
      selectedJob = await findApiJobById(id);
    }

    if (!selectedJob) {
      showError("Selected job was not found. Please open the job again from the jobs page.");
      setText("job-details-summary", "Job not found.");
      return;
    }

    updatePage(selectedJob);
  } catch (error) {
    console.error("Unable to load job details:", error);
    showError("Unable to load job details right now. Please try again.");
    setText("job-details-summary", "Error loading job details.");
  }
}

document.addEventListener("DOMContentLoaded", setupJobDetailsPage);
