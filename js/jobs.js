const JOBS_API_URL = "https://remotive.com/api/remote-jobs";
const JOBS_CACHE_KEY = "jobPortalJobsCache";

function getLocalPostedJobs() {
  if (!window.AppData || typeof window.AppData.getPostedJobs !== "function") {
    return [];
  }
  return window.AppData.getPostedJobs();
}

function createJobCard(job) {
  const card = document.createElement("article");
  card.className = "job-card";

  const salary = job.salary && job.salary.trim() ? job.salary : "Not specified";
  const source = job.isLocal ? "local" : "api";
  const jobId = encodeURIComponent(String(job.id || ""));
  const detailsUrl = `jobDetails.html?source=${source}&id=${jobId}`;

  card.innerHTML = `
		<h2 class="job-title">${job.title || "Untitled Job"}</h2>
		<p class="job-company">${job.company_name || "Unknown Company"}</p>
		<p><strong>Location:</strong> ${job.candidate_required_location || "Remote"}</p>
		<p><strong>Type:</strong> ${job.job_type || "N/A"}</p>
		<p><strong>Salary:</strong> ${salary}</p>
		<a class="job-link" href="${detailsUrl}">View Details</a>
	`;

  return card;
}

function cacheJobs(jobs) {
  try {
    localStorage.setItem(JOBS_CACHE_KEY, JSON.stringify(jobs));
  } catch {
    // Ignore quota and serialization issues.
  }
}

async function loadJobs() {
  const jobsContainer = document.getElementById("jobs-container");

  if (!jobsContainer) {
    return;
  }

  try {
    const postedJobs = getLocalPostedJobs();

    const response = await fetch(JOBS_API_URL);
    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();
    const apiJobs = Array.isArray(data.jobs) ? data.jobs : [];
    const jobs = [...postedJobs, ...apiJobs];

    cacheJobs(jobs);

    jobsContainer.innerHTML = "";

    if (jobs.length === 0) {
      return;
    }

    jobs.forEach((job) => {
      jobsContainer.appendChild(createJobCard(job));
    });
  } catch (error) {
    console.error("Unable to fetch jobs:", error);

    const postedJobs = getLocalPostedJobs();

    jobsContainer.innerHTML = "";

    if (postedJobs.length > 0) {
      cacheJobs(postedJobs);
      postedJobs.forEach((job) => {
        jobsContainer.appendChild(createJobCard(job));
      });
      return;
    }
  }
}

document.addEventListener("DOMContentLoaded", loadJobs);

