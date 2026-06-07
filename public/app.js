console.log("app.js loaded");
const button = document.querySelector("#short");

button.addEventListener("click", shortenUrl);

async function shortenUrl() {
  const longUrl = document.querySelector("#longUrl").value.trim();
  const result = document.querySelector("#result");

  try {
    const response = await fetch("/shorten", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ longUrl })
    });

    console.log("Status:", response.status);

    const data = await response.json();

    console.log("Response:", data);

    if (!response.ok) {
      result.textContent = data.msg;
      return;
    }

    result.innerHTML = `
      Short URL:
      <a href="${data.shortUrl}" target="_blank">
        ${data.shortUrl}
      </a>
    `;
  } catch (error) {
    console.error(error);
    result.textContent = "Server Error";
  }
}