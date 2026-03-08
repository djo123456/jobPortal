const USERS_STORAGE_KEY = "jobPortalUsers";

const seedUsers = [
  {
    id: 1,
    fullName: "John Cliverton",
    email: "john.cliverton@example.com",
    password: "123456",
    role: "candidate",
    phone: "+1 202 555 0128",
    location: "New York, USA",
  },
  {
    id: 2,
    fullName: "Sarah Johnson",
    email: "sarah.johnson@example.com",
    password: "123456",
    role: "recruiter",
    phone: "+1 202 555 0172",
    location: "Chicago, USA",
  },
  {
    id: 3,
    fullName: "Adam Brooks",
    email: "adam.brooks@example.com",
    password: "123456",
    role: "candidate",
    phone: "+1 202 555 0191",
    location: "Austin, USA",
  },
];

function loadUsers() {
  try {
    const savedUsers = JSON.parse(
      localStorage.getItem(USERS_STORAGE_KEY) || "null",
    );
    return Array.isArray(savedUsers) ? savedUsers : [...seedUsers];
  } catch {
    return [...seedUsers];
  }
}

const usersList = loadUsers();

function saveUsers() {
  localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(usersList));
}

saveUsers();

function getUsersList() {
  return [...usersList];
}

function addUser(userInfo) {
  const email = String(userInfo?.email || "")
    .trim()
    .toLowerCase();
  if (!email) {
    return null;
  }

  const emailExists = usersList.some((user) => user.email === email);
  if (emailExists) {
    return null;
  }

  const newUser = {
    id: usersList.length ? usersList[usersList.length - 1].id + 1 : 1,
    fullName: String(userInfo?.fullName || "").trim(),
    email,
    password: String(userInfo?.password || "").trim(),
    role: String(userInfo?.role || "candidate")
      .trim()
      .toLowerCase(),
    phone: String(userInfo?.phone || "").trim(),
    location: String(userInfo?.location || "").trim(),
  };

  usersList.push(newUser);
  saveUsers();
  return newUser;
}

window.UsersDB = {
  getUsersList,
  addUser,
};

