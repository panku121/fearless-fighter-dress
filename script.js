const scriptURL = "https://script.google.com/macros/s/AKfycbxIAGWahzFETAK2FzcG3qHlwQ1WkJ5zMMZDPNs-zPSNIUelEUbASch2LHw8OWNEiaXv/exec";

const form = document.getElementById("cricketForm");
const loader = document.getElementById("loader");
const submitButton = form.querySelector('button[type="submit"]');
const mobileNumberInput = document.getElementById("mobileNumber");
const numberOnTShirtInput = document.getElementById("numberOnTShirt");
const wantLowerSelect = document.getElementById("wantLower");
const lowerSizeGroup = document.getElementById("lowerSizeGroup");
const lowerSizeSelect = document.getElementById("lowerSize");

mobileNumberInput.addEventListener("input", () => {
  const digitsOnly = mobileNumberInput.value.replace(/\D/g, "");
  mobileNumberInput.value = digitsOnly.slice(0, 10);
});

numberOnTShirtInput.addEventListener("input", () => {
  const digitsOnly = numberOnTShirtInput.value.replace(/\D/g, "");
  numberOnTShirtInput.value = digitsOnly.slice(0, 3);
});

function syncLowerSize() {
  const wantsLower = wantLowerSelect.value === "Yes";
  lowerSizeGroup.hidden = !wantsLower;
  lowerSizeSelect.disabled = !wantsLower;
  lowerSizeSelect.required = wantsLower;
  if (!wantsLower) {
    lowerSizeSelect.value = "";
  }
}

wantLowerSelect.addEventListener("change", syncLowerSize);
syncLowerSize();

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const indianMobileRegex = /^[6-9][0-9]{9}$/;
  if (!indianMobileRegex.test(mobileNumberInput.value)) {
    alert("सही 10 अंकों का मोबाइल नंबर डालें।");
    mobileNumberInput.focus();
    return;
  }

  if (wantLowerSelect.value === "Yes" && !lowerSizeSelect.value) {
    alert("लोअर साइज चुनें।");
    lowerSizeSelect.focus();
    return;
  }

  if (!scriptURL || scriptURL.indexOf("https://script.google.com/") !== 0) {
    alert("Sheet abhi connect nahi hai. Code.gs ko Google Sheet par deploy karke script.js mein web app URL paste karo.");
    return;
  }

  loader.style.display = "block";
  submitButton.disabled = true;

  fetch(scriptURL, { method: "POST", body: new FormData(form) })
    .then((response) => response.json())
    .then((data) => {
      if (!data.ok) {
        throw new Error(data.error || "Submission failed");
      }
      alert(
        "शुक्रिया, " +
          document.getElementById("playerName").value +
          "!\nआपकी टी-शर्ट रिक्वेस्ट मिल गई है।\nFearless Fighter टीम जल्द प्रोसेस शुरू करेगी।"
      );
      window.location.reload();
    })
    .catch((error) => {
      console.error("Error!", error.message);
      alert("Form submit failed: " + error.message);
    })
    .finally(() => {
      loader.style.display = "none";
      submitButton.disabled = false;
    });
});
