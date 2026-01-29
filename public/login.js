document.addEventListener("DOMContentLoaded", () => {
  const user = localStorage.getItem("loggedInUser");

  // Redirect ONLY after page loads
  if (user) {
    window.location.href = "dashboard.html";
  }

  document.getElementById("loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    login();
  });
});

function login() {
  const username = document.getElementById("username").value.trim();
  const password = document.getElementById("password").value.trim();
  const messageEl = document.getElementById("message");

  messageEl.innerText = "Checking credentials...";
  messageEl.style.color = "#333";

  fetch("http://localhost:3000/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password })
  })
    .then(res => res.json())
    .then(data => {
      if (data.success) {
        messageEl.innerText = "Login successful";
        messageEl.style.color = "green";

        localStorage.setItem("loggedInUser", JSON.stringify(data.user));

        setTimeout(() => {
          window.location.href = "dashboard.html";
        }, 1000);
      } else {
        messageEl.innerText = data.message || "Invalid credentials";
        messageEl.style.color = "red";
      }
    })
    .catch(() => {
      messageEl.innerText = "Server error";
      messageEl.style.color = "red";
    });
}

function goToRegister() {
  // IMPORTANT: clear any bad session
  localStorage.removeItem("loggedInUser");
  window.location.href = "home.html"; // register page
}