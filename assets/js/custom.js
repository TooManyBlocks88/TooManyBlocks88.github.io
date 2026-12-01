document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("contact-form");
    const resultContainer = document.getElementById("form-result");
    const submitBtn = document.getElementById("submit-btn");
    const resetBtn = document.getElementById("reset-btn");
  
    if (!form) return;
  
    const firstNameInput = document.getElementById("firstName");
    const lastNameInput = document.getElementById("lastName");
    const emailInput = document.getElementById("email");
    const phoneInput = document.getElementById("phone");
    const addressInput = document.getElementById("address");
    const ratingInputs = [
      document.getElementById("rating1"),
      document.getElementById("rating2"),
      document.getElementById("rating3")
    ];
  
    const allInputs = [
      firstNameInput,
      lastNameInput,
      emailInput,
      phoneInput,
      addressInput,
      ...ratingInputs
    ];
  
    // Sukurt klaidos pranesimo vieta po kiekvienu laukeliu
    allInputs.forEach(function (input) {
      const errorEl = document.createElement("small");
      errorEl.className = "field-error text-danger d-block mt-1";
      input.insertAdjacentElement("afterend", errorEl);
    });
  
    // Saugome, kuriuos laukus vartotojas jau paliete (kad klaidos nerodytu iskart uzkrovus puslapi)
    const touchedFields = new Set();
  
    function setError(input, message, showError) {
      const errorEl = input.nextElementSibling;
      if (message) {
        if (showError) {
          input.classList.add("is-invalid");
          errorEl.textContent = message;
        }
        return false;
      } else {
        input.classList.remove("is-invalid");
        errorEl.textContent = "";
        return true;
      }
    }
  
    // 2. Telefono numerio formatavimas realiu laiku (+370 6xx xxxxx)
    function formatPhoneNumber(value) {
      let digits = value.replace(/\D/g, "");
  
      if (digits.length === 0) return "";
  
      if (digits.startsWith("86") || digits.startsWith("06")) {
        digits = "370" + digits.slice(1);
      } else if (digits.startsWith("6")) {
        digits = "370" + digits;
      } else if (digits !== "3" && digits !== "37" && !digits.startsWith("370")) {
        digits = "370" + digits;
      }
  
      digits = digits.slice(0, 11);
  
      if (digits.length <= 3) {
        return "+" + digits;
      }
      if (digits.length <= 6) {
        return "+" + digits.slice(0, 3) + " " + digits.slice(3);
      }
      return "+" + digits.slice(0, 3) + " " + digits.slice(3, 6) + " " + digits.slice(6);
    }
  
    // 1. Vieno lauko validacija
    function validateField(input) {
      const value = input.value.trim();
      const showError = touchedFields.has(input.id);
      let errorMessage = "";
  
      if (input.validity && input.validity.badInput) {
        errorMessage = "Įveskite teisingą skaičių.";
      } else if (value === "") {
        errorMessage = "Šis laukas yra privalomas.";
      } else if (input === firstNameInput || input === lastNameInput) {
        const lettersOnlyRegex = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž\s-]+$/;
        if (!lettersOnlyRegex.test(value)) {
          errorMessage = "Lauką gali sudaryti tik raidės.";
        }
      } else if (input === emailInput) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) {
          errorMessage = "Įveskite teisingą el. pašto adresą.";
        }
      } else if (input === phoneInput) {
        const phoneRegex = /^\+370 6\d{2} \d{5}$/;
        if (!phoneRegex.test(value)) {
          errorMessage = "Įveskite numerį formatu +370 6xx xxxxx.";
        }
      } else if (ratingInputs.includes(input)) {
        const num = Number(value);
        if (isNaN(num) || num < 1 || num > 10) {
          errorMessage = "Vertinimas turi būti nuo 1 iki 10.";
        }
      }
  
      return setError(input, errorMessage, showError);
    }
  
    // Patikriname visą formą ir valdome mygtuką „Siųsti“
    function validateForm() {
      let isFormValid = true;
  
      allInputs.forEach(function (input) {
        if (!validateField(input)) {
          isFormValid = false;
        }
      });
  
      submitBtn.disabled = !isFormValid;
    }
  
    // Realaus laiko klausytojai kiekvienam laukui
    allInputs.forEach(function (input) {
      input.addEventListener("input", function () {
        if (input === phoneInput) {
          input.value = formatPhoneNumber(input.value);
        }
        touchedFields.add(input.id);
        validateForm();
      });
  
      input.addEventListener("blur", function () {
        touchedFields.add(input.id);
        validateForm();
      });
    });
  
    // Pradine patikra uzkrovus puslapi
    validateForm();
  
    // Formos pateikimas
    form.addEventListener("submit", function (event) {
      event.preventDefault();
  
      const formData = {
        firstName: firstNameInput.value.trim(),
        lastName: lastNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        address: addressInput.value.trim(),
        rating1: Number(ratingInputs[0].value),
        rating2: Number(ratingInputs[1].value),
        rating3: Number(ratingInputs[2].value)
      };
  
      console.log("Formos duomenys:", formData);
  
      const average = Number(
        ((formData.rating1 + formData.rating2 + formData.rating3) / 3).toFixed(2)
      );
  
      resultContainer.innerHTML = `
        <div class="p-3 border rounded bg-light">
          <p class="mb-1"><strong>Vardas:</strong> ${formData.firstName}</p>
          <p class="mb-1"><strong>Pavardė:</strong> ${formData.lastName}</p>
          <p class="mb-1"><strong>El. paštas:</strong> ${formData.email}</p>
          <p class="mb-2"><strong>Tel. Numeris:</strong> ${formData.phone}</p>
          <hr class="my-2">
          <p class="mb-0"><strong>${formData.firstName} ${formData.lastName}:</strong> ${average}</p>
        </div>
      `;
    });
    
    // 3. Formos, rezultatų ir validacijos klaidų išvalymas
    resetBtn.addEventListener("click", function () {
      form.reset();
      touchedFields.clear();
  
      allInputs.forEach(function (input) {
        input.classList.remove("is-invalid");
        if (input.nextElementSibling) {
          input.nextElementSibling.textContent = "";
        }
      });
  
      resultContainer.innerHTML = "";
      validateForm();
    });
  });