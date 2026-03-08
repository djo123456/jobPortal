window.AppData = {
  storageKeys: {
    users: "jobPortalUsers",
    currentUser: "jobPortalCurrentUser",
    postedJobs: "jobPortalPostedJobs",
  },
  getPostedJobs() {
    try {
      const raw = localStorage.getItem(this.storageKeys.postedJobs) || "[]";
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },
  addPostedJob(jobData) {
    const jobs = this.getPostedJobs();
    jobs.unshift(jobData);
    localStorage.setItem(this.storageKeys.postedJobs, JSON.stringify(jobs));
    return jobData;
  },
};

