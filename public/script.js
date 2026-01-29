function register() {
  console.log(" Register function called");
  
  const username = document.getElementById("username").value.trim();
  const email = document.getElementById("email").value.trim();
  const contact = document.getElementById("contact").value.trim();
  const password = document.getElementById("password").value.trim();
  const confirm = document.getElementById("confirm").value.trim();
  const msg = document.getElementById("msg");

  console.log("Form Values:", { username, email, contact });

  if (password !== confirm) {
    console.warn(" Passwords do not match");
    msg.innerText = "Passwords do not match ";
    return;
  }

  console.log("Passwords match, sending to server...");

  fetch("http://localhost:3000/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, contact, password })
  })
    .then(res => {
      console.log(" Response received:", res.status);
      return res.json();
    })
    .then(data => {
      console.log(" Server response:", data);
      msg.innerText = data.message;
    })
    .catch(error => {
      console.error(" Error during registration:", error);
      msg.innerText = "Server error during registration";
    });
}

function goToLogin() {
  window.location.href = "login.html";
}